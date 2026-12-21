import mongoose from 'mongoose';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Toggle follow/unfollow for the authenticated user on a target user.
 * Keeps both `target.followers` and `currentUser.following` in sync
 * within the existing `users` collection.
 *
 * @route POST /api/users/:userId/follow
 */
export const toggleFollow = asyncHandler(async (req, res) => {
  const { userId: targetUserId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
    throw new ApiError(400, 'Invalid user ID.');
  }

  const currentUserId = req.user._id;
  if (String(currentUserId) === String(targetUserId)) {
    throw new ApiError(400, 'You cannot follow yourself.');
  }

  const targetObjectId = new mongoose.Types.ObjectId(targetUserId);

  // Atomically add follower if not already following.
  let updatedTarget = await User.findOneAndUpdate(
    { _id: targetObjectId, followers: { $ne: currentUserId } },
    { $addToSet: { followers: currentUserId } },
    { new: true, select: 'followers following' }
  ).lean();

  let following = true;
  let updatedCurrent;

  if (updatedTarget) {
    updatedCurrent = await User.findByIdAndUpdate(
      currentUserId,
      { $addToSet: { following: targetObjectId } },
      { new: true, select: 'following' }
    ).lean();
  } else {
    // Either already following (unfollow) or user doesn't exist.
    updatedTarget = await User.findOneAndUpdate(
      { _id: targetObjectId, followers: currentUserId },
      { $pull: { followers: currentUserId } },
      { new: true, select: 'followers following' }
    ).lean();
    following = false;

    if (!updatedTarget) {
      throw new ApiError(404, 'User not found.');
    }

    updatedCurrent = await User.findByIdAndUpdate(
      currentUserId,
      { $pull: { following: targetObjectId } },
      { new: true, select: 'following' }
    ).lean();
  }

  res.status(200).json({
    following,
    followersCount: updatedTarget.followers?.length || 0,
    followingCount: updatedTarget.following?.length || 0,
    myFollowingCount: updatedCurrent?.following?.length || 0,
  });
});

/**
 * List a user's followers with avatar and whether the viewer follows each one.
 *
 * @route GET /api/users/:userId/followers
 */
export const getFollowers = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, 'Invalid user ID.');
  }

  const user = await User.findById(userId)
    .select('followers')
    .populate({ path: 'followers', select: 'username avatarUrl' })
    .lean();

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const myFollowingSet = new Set(
    (req.user?.following || []).map((id) => String(id))
  );

  const followers = (user.followers || []).map((f) => ({
    id: String(f._id),
    username: f.username,
    avatarUrl: f.avatarUrl || null,
    isFollowing: myFollowingSet.has(String(f._id)),
  }));

  res.status(200).json({
    followers,
    count: followers.length,
  });
});

/**
 * List accounts a user is following with avatar and whether the viewer follows each one.
 *
 * @route GET /api/users/:userId/following
 */
export const getFollowing = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, 'Invalid user ID.');
  }

  const user = await User.findById(userId)
    .select('following')
    .populate({ path: 'following', select: 'username avatarUrl' })
    .lean();

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const myFollowingSet = new Set(
    (req.user?.following || []).map((id) => String(id))
  );

  const following = (user.following || []).map((f) => ({
    id: String(f._id),
    username: f.username,
    avatarUrl: f.avatarUrl || null,
    isFollowing: myFollowingSet.has(String(f._id)),
  }));

  res.status(200).json({
    following,
    count: following.length,
  });
});
