import express from 'express';
import { loginConroller, signupController } from '../controllers/auth.controller.js';

const router = express.Router();

router.post('/signup', signupController)
router.post('/login',loginConroller)
export default router;