import express from 'express';
import dotenv from 'dotenv';
import dbConnection from './src/connection/db.connection.js';
import morgan from 'morgan';
import userRoutes from './src/routes/user.routes.js';
import blogRoutes from './src/routes/blog.routes.js';
import {errorHandler} from './src/middleware/errorHandler.js'
import cors from 'cors';

dotenv.config();


const app = express();
dbConnection();

// Allow requests from your frontend
app.use(cors({
  origin: 'http://localhost:5173', 
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true 
}));

app.use(express.json());

//middleware
app.use(morgan('dev'));

//routes
app.use('/api/user', userRoutes);
app.use('/api/blog',blogRoutes);

//error handling middleware
app.use(errorHandler);
app.listen(process.env.PORT,()=>{
  console.log(`server is running on port ${process.env.PORT}`);
});