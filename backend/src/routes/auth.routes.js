import { Router } from 'express';
import {
  signup,
  login,
  getMe,
  changePassword,
} from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import validate from '../middleware/validate.js';
import {
  signupSchema,
  loginSchema,
  changePasswordSchema,
} from '../utils/validators.js';

const router = Router();

router.post('/signup', authRateLimiter, validate(signupSchema), signup);
router.post('/login', authRateLimiter, validate(loginSchema), login);
router.get('/me', protect, getMe);
router.patch('/password', protect, validate(changePasswordSchema), changePassword);

export default router;
