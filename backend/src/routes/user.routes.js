import { Router } from 'express';
import {
  toggleFollow,
  getFollowers,
  getFollowing,
} from '../controllers/user.controller.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = Router();

router.post('/:userId/follow', protect, toggleFollow);
router.get('/:userId/followers', optionalAuth, getFollowers);
router.get('/:userId/following', optionalAuth, getFollowing);

export default router;
