import mongoose from 'mongoose';

const likeSchema = new mongoose.Schema({
  blogId:{type:mongoose.Schema.Types.ObjectId,ref:'blogs'},
  userId:{type:mongoose.Schema.Types.ObjectId,ref:'users'},
},{timestamps:true});

export default mongoose.model('likes',likeSchema);