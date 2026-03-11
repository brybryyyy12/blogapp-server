import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  blogId:{type:mongoose.Schema.Types.ObjectId,ref:'blogs'},
  userId:{type:mongoose.Schema.Types.ObjectId,ref:'users'},
  comment:{type:String,required:true},
},{timestamps:true});


export default mongoose.model('comments',commentSchema);