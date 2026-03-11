import mongoose from 'mongoose';

const favoriteSchema = new mongoose.Schema({
  blogId:{type:mongoose.Schema.Types.ObjectId,ref:'blogs'},
  userId:{type:mongoose.Schema.Types.ObjectId,ref:'users'}
},{timestamps:true});


export default mongoose.model('favorites',favoriteSchema);