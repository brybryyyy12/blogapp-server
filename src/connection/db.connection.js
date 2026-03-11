import mongoose from 'mongoose';

const dbConnection = async ()=>{
  try{
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`database connected ${conn.connection.host}`);
    
  }catch(err){
    console.log("connection error",err);
  }
}


export default dbConnection;