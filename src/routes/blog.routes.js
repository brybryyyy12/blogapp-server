import express from 'express';
import {auth} from '../middleware/auth.js'
import {createBlog,updateBlog,deleteBlog,likeBlog,getBlogs,getMyBlog,addComment,getCommentsByBlog,deleteComment,toggleFavorite, getMySavedPosts} from '../controllers/blog.controller.js'
const router = express.Router();

router.use((req, res, next) => {
  console.log("BLOG ROUTE HIT:", req.method, req.originalUrl);
  next();
});

router.get('/getblogs',auth,getBlogs); //all
router.get('/getmyblogs', auth, getMyBlog); //my blog
router.post('/create/:id',auth,createBlog);
router.put('/update/:id',auth, updateBlog);
router.delete('/delete/:id',auth, deleteBlog);
router.put('/like/:id',auth,likeBlog)
router.post("/add", auth, addComment);
router.get("/getcomment/:blogId", auth, getCommentsByBlog);
router.delete("/deletecomment/:commentId", auth, deleteComment);
router.post("/toggle", auth, toggleFavorite);
router.get("/saved", auth, getMySavedPosts);
export default router;