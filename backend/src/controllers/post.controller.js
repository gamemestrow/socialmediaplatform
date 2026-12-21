import mongoose from 'mongoose';
import Post from '../models/Post.js';
import User from '../models/User.js';
import { uploadImageBuffer } from '../config/cloudinary.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildPaginationQuery, decodeCursor, encodeCursor } from '../utils/cursor.js';

/**
 * Serialize a Post document into the public API response shape.
 * Attaches `likedByMe` based on the authenticated user (if any) and returns
 * comments sorted newest-first for consistent display across endpoints.
 */
const serializePost = (
  post,
  currentUserId = null,
  avatarMap = null,
  followingSet = null
) => {
  const currentIdStr = currentUserId ? String(currentUserId) : null;
  const authorIdStr = String(post.author.userId);
  const likes = (post.likes || []).map((like) => ({
    userId: String(like.userId),
    username: like.username,
    createdAt: like.createdAt,
  }));

  const likedByMe = currentIdStr
    ? likes.some((like) => like.userId === currentIdStr)
    : false;

  const comments = [...(post.comments || [])]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((comment) => ({
      _id: String(comment._id),
      userId: String(comment.userId),
      username: comment.username,
      text: comment.text,
      createdAt: comment.createdAt,
    }));

  return {
    _id: String(post._id),
    author: {
      userId: authorIdStr,
      username: post.author.username,
      avatarUrl: avatarMap ? avatarMap.get(authorIdStr) || null : null,
      isFollowing: followingSet ? followingSet.has(authorIdStr) : false,
    },
    text: post.text || '',
    imageUrl: post.imageUrl || null,
    likes,
    comments,
    likesCount: post.likesCount ?? likes.length,
    commentsCount: post.commentsCount ?? comments.length,
    likedByMe,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
};

/**
 * Create a new post containing text, an image, or both.
 * Image files are streamed from multer's memory buffer directly to Cloudinary.
 *
 * @route POST /api/posts
 */
export const createPost = asyncHandler(async (req, res) => {
  const rawText = typeof req.body.text === 'string' ? req.body.text.trim() : '';
  const hasFile = Boolean(req.file);

  if (!rawText && !hasFile) {
    throw new ApiError(400, 'Please add some text or attach an image to create a post.');
  }

  if (rawText.length > 2000) {
    throw new ApiError(400, 'Post text must be at most 2000 characters.');
  }

  let imageUrl = null;
  if (hasFile) {
    const uploadResult = await uploadImageBuffer(req.file.buffer);
    imageUrl = uploadResult.secureUrl;
  }

  const post = await Post.create({
    author: {
      userId: req.user._id,
      username: req.user.username,
    },
    text: rawText,
    imageUrl,
  });

  const avatarMap = new Map([[String(req.user._id), req.user.avatarUrl || null]]);

  res.status(201).json({
    post: serializePost(post, req.user._id, avatarMap),
  });
});

/**
 * Fetch the public feed using stable cursor-based pagination.
 * Supports `sort=latest|liked|commented` and optional `author=<userId>` filtering
 * for the Profile screen. Fetches `limit + 1` rows to accurately determine `hasMore`
 * without issuing a second count query.
 *
 * @route GET /api/posts
 */
export const getFeed = asyncHandler(async (req, res) => {
  const { cursor: rawCursor, limit, sort, author } = req.query;

  const decodedCursor = rawCursor ? decodeCursor(rawCursor, sort) : null;
  const { filter: paginationFilter, sortSpec } = buildPaginationQuery(sort, decodedCursor);

  const queryFilter = { ...paginationFilter };
  if (author) {
    if (!mongoose.Types.ObjectId.isValid(author)) {
      throw new ApiError(400, 'Invalid author ID.');
    }
    queryFilter['author.userId'] = new mongoose.Types.ObjectId(author);
  }

  const docs = await Post.find(queryFilter)
    .sort(sortSpec)
    .limit(limit + 1)
    .lean();

  const hasMore = docs.length > limit;
  const pageDocs = hasMore ? docs.slice(0, limit) : docs;
  const nextCursor =
    hasMore && pageDocs.length > 0
      ? encodeCursor(pageDocs[pageDocs.length - 1], sort)
      : null;

  const currentUserId = req.user ? req.user._id : null;
  const authorIds = [...new Set(pageDocs.map((doc) => String(doc.author.userId)))];
  const authors = authorIds.length
    ? await User.find({ _id: { $in: authorIds } }).select('avatarUrl').lean()
    : [];
  const avatarMap = new Map(authors.map((a) => [String(a._id), a.avatarUrl || null]));
  const followingSet = new Set(
    (req.user?.following || []).map((id) => String(id))
  );

  const posts = pageDocs.map((doc) =>
    serializePost(doc, currentUserId, avatarMap, followingSet)
  );

  res.status(200).json({
    posts,
    nextCursor,
    hasMore,
  });
});

/**
 * Return basic public profile info and post count for a user ID.
 * Keeps the Profile page simple while avoiding an extra collection.
 *
 * @route GET /api/posts/author/:userId/stats
 */
export const getAuthorStats = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, 'Invalid user ID.');
  }

  const [user, postsCount] = await Promise.all([
    User.findById(userId)
      .select('username email avatarUrl followers following createdAt')
      .lean(),
    Post.countDocuments({ 'author.userId': userId }),
  ]);

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const isSelf = req.user && String(req.user._id) === String(user._id);
  const viewerIdStr = req.user ? String(req.user._id) : null;
  const followers = user.followers || [];
  const isFollowing = viewerIdStr
    ? followers.some((id) => String(id) === viewerIdStr)
    : false;

  res.status(200).json({
    user: {
      id: String(user._id),
      username: user.username,
      avatarUrl: user.avatarUrl || null,
      ...(isSelf ? { email: user.email } : {}),
      followersCount: followers.length,
      followingCount: (user.following || []).length,
      isFollowing,
      createdAt: user.createdAt,
    },
    postsCount,
  });
});

/**
 * Toggle like/unlike for the authenticated user on a post.
 * Uses conditional atomic updates so concurrent double-clicks can never
 * insert duplicate likes or drift `likesCount` out of sync.
 *
 * @route POST /api/posts/:id/like
 */
export const toggleLike = asyncHandler(async (req, res) => {
  const postId = req.params.id;
  const userId = req.user._id;
  const username = req.user.username;

  // Attempt to add the like only if this user has NOT already liked the post.
  let updated = await Post.findOneAndUpdate(
    { _id: postId, 'likes.userId': { $ne: userId } },
    {
      $push: { likes: { userId, username, createdAt: new Date() } },
      $inc: { likesCount: 1 },
    },
    { new: true, select: 'likes likesCount' }
  ).lean();

  let liked = true;

  if (!updated) {
    // Either the user already liked this post (unlike it) or the post doesn't exist.
    updated = await Post.findOneAndUpdate(
      { _id: postId, 'likes.userId': userId },
      {
        $pull: { likes: { userId } },
        $inc: { likesCount: -1 },
      },
      { new: true, select: 'likes likesCount' }
    ).lean();
    liked = false;
  }

  if (!updated) {
    throw new ApiError(404, 'Post not found.');
  }

  // Defensive clamp in case of legacy/manual database edits.
  const likesCount = Math.max(0, updated.likesCount ?? updated.likes.length);

  res.status(200).json({
    likesCount,
    liked,
    likes: (updated.likes || []).map((like) => ({
      userId: String(like.userId),
      username: like.username,
      createdAt: like.createdAt,
    })),
  });
});

/**
 * Append a new comment to a post and increment `commentsCount` atomically.
 *
 * @route POST /api/posts/:id/comments
 */
export const addComment = asyncHandler(async (req, res) => {
  const postId = req.params.id;
  const { text } = req.body;

  const newComment = {
    _id: new mongoose.Types.ObjectId(),
    userId: req.user._id,
    username: req.user.username,
    text,
    createdAt: new Date(),
  };

  const updated = await Post.findByIdAndUpdate(
    postId,
    {
      $push: { comments: newComment },
      $inc: { commentsCount: 1 },
    },
    { new: true, select: 'commentsCount' }
  ).lean();

  if (!updated) {
    throw new ApiError(404, 'Post not found.');
  }

  res.status(201).json({
    comment: {
      _id: String(newComment._id),
      userId: String(newComment.userId),
      username: newComment.username,
      text: newComment.text,
      createdAt: newComment.createdAt,
    },
    commentsCount: updated.commentsCount,
  });
});

/**
 * Fetch comments for a specific post sorted newest-first.
 *
 * @route GET /api/posts/:id/comments
 */
export const getComments = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id).select('comments commentsCount').lean();

  if (!post) {
    throw new ApiError(404, 'Post not found.');
  }

  const comments = [...(post.comments || [])]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((comment) => ({
      _id: String(comment._id),
      userId: String(comment.userId),
      username: comment.username,
      text: comment.text,
      createdAt: comment.createdAt,
    }));

  res.status(200).json({
    comments,
    commentsCount: post.commentsCount ?? comments.length,
  });
});
