import { Router } from 'express';
import {
  createPost,
  getFeed,
  getAuthorStats,
  toggleLike,
  addComment,
  getComments,
} from '../controllers/post.controller.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { uploadSingleImage } from '../middleware/upload.js';
import validate from '../middleware/validate.js';
import {
  feedQuerySchema,
  createCommentSchema,
  postIdParamSchema,
} from '../utils/validators.js';

const router = Router();

router.get('/', optionalAuth, validate(feedQuerySchema, 'query'), getFeed);
router.get('/author/:userId/stats', optionalAuth, getAuthorStats);
router.post('/', protect, uploadSingleImage, createPost);
router.post('/:id/like', protect, validate(postIdParamSchema, 'params'), toggleLike);
router.post(
  '/:id/comments',
  protect,
  validate(postIdParamSchema, 'params'),
  validate(createCommentSchema),
  addComment
);
router.get('/:id/comments', validate(postIdParamSchema, 'params'), getComments);

export default router;
