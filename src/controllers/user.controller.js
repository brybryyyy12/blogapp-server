import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import users from '../models/user.model.js';


//registering a user

export const registerUser = async(req,res)=>{
  const {firstName,lastName,email,password} = req.body;

  //check first if the user/email already exist
  const existingUser = await users.findOne({email:email});
  if(existingUser){
    return res.status(400).json({message:"User already exist"});
  }
  //hashing the password
  const hashedPassword = await bcrypt.hash(password,10);

  //store the user
  const user = await users.create({firstName,lastName,email,password:hashedPassword});


  res.status(201).json({message:"user created successfully"});
}


//login a user

export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  const user = await users.findOne({ email: email });
  if (!user) return res.status(400).json({ message: "User does not exist" });

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) return res.status(400).json({ message: "Invalid password" });

  // Create JWT token
  const payload = { id: user._id, email: user.email };
  const token = jwt.sign(payload, process.env.JWT_SECRET_KEY, { expiresIn: "1h" });

  // Send token **and user info** (without password)
  res.status(200).json({
    message: "User logged in successfully",
    token,
    user: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    },
  });
};

//editing user information
export const editUser = async(req,res)=>{
  const {firstName,lastName,email} = req.body;
  const user = await users.findByIdAndUpdate(req.user.id,{firstName,lastName,email},{new:true});
  res.status(200).json({message:"user updated successfully"})

}


//deleting users
export const deleteUser  = async(req,res)=>{
  const user = await users.findByIdAndDelete(req.user.id);
  res.status(200).json({message:"user deleted successfully"});
}


//GETTING USER
export const getUser = async(req,res)=>{
  const user = await users.findById(req.user.id);
  res.status(200).json({message:"user fetched successfull",user})
}