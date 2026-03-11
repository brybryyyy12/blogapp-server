import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema({
  authorID:{type:mongoose.Schema.Types.ObjectId,ref:'users'},
  title:{type:String,required:true},
  content:{type:String,required:true},
  likesCount:{type:Number,default:0},
  commentCount:{type:Number,default:0}
},{timestamps:true});

export default mongoose.model('blogs',blogSchema);