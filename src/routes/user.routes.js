import express from 'express';
import {auth} from '../middleware/auth.js'
import {registerUser,loginUser,editUser,deleteUser,getUser} from '../controllers/user.controller.js'
const router = express.Router();





router.post('/register', registerUser);
router.post('/login', loginUser);
router.put('/update/:id', auth,editUser);
router.delete('/delete/:id',auth,deleteUser)
router.get('/me',auth, getUser);


export default router;