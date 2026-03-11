import blogs from '../models/blog.model.js'
import likes from '../models/likes.model.js'
import comments from '../models/comments.model.js'
import users from '../models/user.model.js'
import favorites from '../models/favorites.model.js'


export const getBlogs = async (req, res) => {
  try {
    const userId = req.user?.id; // current logged-in user

    // Fetch all blogs and author names
    const blogsList = await blogs.find().populate("authorID", "firstName lastName");

    // For each blog, fetch likes count, comment count, and if current user liked it
    const blogsWithCounts = await Promise.all(
      blogsList.map(async (blog) => {
        const likesCount = await likes.countDocuments({ blogId: blog._id });
        const commentCount = await comments.countDocuments({ blogId: blog._id });
        const likedByUser = await likes.exists({ blogId: blog._id, userId }); // true/false

        return {
          _id: blog._id,
          title: blog.title,
          content: blog.content,
          createdAt: blog.createdAt,
          authorID: blog.authorID._id,
          authorName: blog.authorID
            ? `${blog.authorID.firstName} ${blog.authorID.lastName}`
            : "Unknown",
          likesCount,
          commentCount,
          likedByUser: !!likedByUser, // convert to boolean
        };
      })
    );

    res.status(200).json(blogsWithCounts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};


// get my blogs
export const getMyBlog = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: "Not authorized" });

    const blogsList = await blogs.find({ authorID: userId });

    // Get likes for this user for all these blogs
    const blogIds = blogsList.map((b) => b._id);
    const userLikes = await likes.find({ blogId: { $in: blogIds }, userId });

    const likedBlogIds = userLikes.map((l) => l.blogId.toString());

    const blogsWithLikes = blogsList.map((blog) => ({
      _id: blog._id,
      title: blog.title,
      content: blog.content,
      createdAt: blog.createdAt,
      likesCount: blog.likesCount,
      commentCount: blog.commentCount,
      likedByUser: likedBlogIds.includes(blog._id.toString()), // mark if user liked
    }));

    res.status(200).json(blogsWithLikes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

//creating a blog
export const createBlog = async(req,res)=>{
  try{
    const {title,content} = req.body;

    const authorID = req.user?.id;
    if(!authorID) return res.status(401).json({message:"User not authorized"});

    if(!title || !content) return res.status(400).json({message:"Please fill all the fields"});

    const newBlog = await blogs.create({authorID,title,content});

    res.status(201).json({message:"Blog created successfully",blog:newBlog});

    
  }catch(err){
    console.log(err);
    res.status(500).json({message:"server error"})

  }
};


//editing the blog
export const updateBlog = async(req,res)=>{
  try{
    const {title,content} = req.body;

    const blog =  await blogs.findByIdAndUpdate(req.params.id,{title,content},{new:true});
    return res.status(200).json({message:"blog updated successfully",blog})


  }catch(err){
    console.log(err);
    res.status(500).json({message:"server error"})
  }
};

//deleting blog
export const deleteBlog = async(req,res)=>{
  try{
    const blog = await blogs.findByIdAndDelete(req.params.id);
    return res.status(200).json({message:"blog deleted successfully",blog});
  }catch(err){
    console.log(err);
    res.status(500).json({message:"server error"});
  }
}

// Toggle like: if liked -> unlike, else like
export const likeBlog = async (req, res) => {
  try {
    const userId = req.user?.id;
    const blogId = req.params.id;

    if (!userId) return res.status(401).json({ message: "User not authorized" });

    const blog = await blogs.findById(blogId);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    // Check if user already liked
    const existingLike = await likes.findOne({ blogId, userId });

    let likedByUser;

    if (existingLike) {
      // Unlike
      await likes.findByIdAndDelete(existingLike._id);
      blog.likesCount = Math.max(0, blog.likesCount - 1); // prevent negative
      likedByUser = false;
    } else {
      // Like
      await likes.create({ blogId, userId });
      blog.likesCount += 1;
      likedByUser = true;
    }

    await blog.save();

    // Return likesCount AND likedByUser
    return res.status(200).json({
      message: likedByUser ? "Blog liked" : "Blog unliked",
      likesCount: blog.likesCount,
      likedByUser,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};



// Add a comment
export const addComment = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { blogId, comment } = req.body;

    if (!userId) return res.status(401).json({ message: "User not authorized" });
    if (!comment || !blogId) return res.status(400).json({ message: "Missing data" });

    // create comment
    const newComment = await comments.create({ blogId, userId, comment });

    // increment blog's commentCount
    await blogs.findByIdAndUpdate(blogId, { $inc: { commentCount: 1 } });

    // populate userName
    const populatedComment = await comments.findById(newComment._id)
      .populate("userId", "firstName lastName");

    res.status(200).json({
      message: "Comment added",
      comment: {
        _id: populatedComment._id,
        userId: populatedComment.userId._id,
        userName: `${populatedComment.userId.firstName} ${populatedComment.userId.lastName}`,
        comment: populatedComment.comment,
        createdAt: populatedComment.createdAt,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


// Get all comments for a blog
export const getCommentsByBlog = async (req, res) => {
  try {
    const blogId = req.params.blogId;

    const commentsList = await comments.find({ blogId })
      .sort({ createdAt: -1 }) // latest first
      .populate("userId", "firstName lastName"); // get user names

    const formatted = commentsList.map((c) => ({
      _id: c._id,
      userId: c.userId._id,
      userName: `${c.userId.firstName} ${c.userId.lastName}`,
      comment: c.comment,
      createdAt: c.createdAt,
    }));

    res.status(200).json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const userId = req.user.id; // string from JWT
    const { commentId } = req.params;


    // Find comment
    const comment = await comments.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    // Author check (ObjectId-safe)
    if (comment.userId.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // DELETE (this WILL remove it)
    const deleted = await comments.findOneAndDelete({ _id: commentId });
    if (!deleted) {
      return res.status(500).json({ message: "Delete failed" });
    }

    // Decrement blog comment count
    await blogs.findByIdAndUpdate(
      comment.blogId,
      { $inc: { commentCount: -1 } },
      { new: true }
    );

    res.status(200).json({ message: "Comment deleted successfully" });
  } catch (err) {
    console.error("DELETE COMMENT ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};



//favoriting/saving blog


export const toggleFavorite = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { blogId } = req.body;

    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    if (!blogId) return res.status(400).json({ message: "Blog ID required" });

    const existingFavorite = await favorites.findOne({
      userId,
      blogId,
    });

    // UNSAVE
    if (existingFavorite) {
      await favorites.findByIdAndDelete(existingFavorite._id);
      return res.status(200).json({
        message: "Post unsaved",
        saved: false,
      });
    }

    // SAVE
    await favorites.create({
      userId,
      blogId,
    });

    return res.status(201).json({
      message: "Post saved",
      saved: true,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


//get saved post
// get all saved posts of current user
export const getMySavedPosts = async (req, res) => {
  try {
    const userId = req.user.id;

    const savedPosts = await favorites
      .find({ userId })
      .populate({
        path: "blogId",
        select: "title authorID createdAt",
        populate: {
          path: "authorID",
          select: "firstName lastName",
        },
      })
      .sort({ createdAt: -1 });

    res.status(200).json(savedPosts);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};


