

export const validatePost = (req,res,next)=>{
  const {title,content} = req.body;
  if(!title || !content){
    res.status(400).json({message:"please enter a title and content"});
  }
  next();
}