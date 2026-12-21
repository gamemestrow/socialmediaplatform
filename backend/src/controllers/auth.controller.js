import User from '../models/User.js';
import { uploadImageBuffer } from '../config/cloudinary.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { signToken } from '../middleware/auth.js';

/**
 * Register a new user account.
 * Explicitly checks case-insensitive email and username uniqueness so users receive
 * clear, friendly 409 messages before hitting MongoDB's unique index error.
 *
 * @route POST /api/auth/signup
 */
export const signup = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  const existingByEmail = await User.findOne({ email });
  if (existingByEmail) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const existingByUsername = await User.findOne({
    username: { $regex: new RegExp(`^${username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
  });
  if (existingByUsername) {
    throw new ApiError(409, 'This username is already taken.');
  }

  const user = await User.create({ username, email, password });
  const token = signToken(user._id);

  res.status(201).json({
    token,
    user: user.toSafeJSON(),
  });
});

/**
 * Authenticate an existing user using email and password.
 * Returns a generic error for both unknown email and wrong password to prevent
 * account enumeration.
 *
 * @route POST /api/auth/login
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signToken(user._id);

  res.status(200).json({
    token,
    user: user.toSafeJSON(),
  });
});

/**
 * Return the profile of the currently authenticated user.
 *
 * @route GET /api/auth/me
 */
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    user: req.user.toSafeJSON(),
  });
});

/**
 * Update the authenticated user's password after verifying the current one.
 *
 * @route PATCH /api/auth/password
 */
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (currentPassword === newPassword) {
    throw new ApiError(400, 'New password must be different from your current password.');
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new ApiError(404, 'User account not found.');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(401, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    message: 'Password updated successfully.',
  });
});

/**
 * Upload or replace the authenticated user's profile image via Cloudinary.
 *
 * @route PATCH /api/auth/avatar
 */
export const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select an image file to upload.');
  }

  const uploadResult = await uploadImageBuffer(req.file.buffer);
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatarUrl: uploadResult.secureUrl },
    { new: true }
  );

  if (!user) {
    throw new ApiError(404, 'User account not found.');
  }

  res.status(200).json({
    user: user.toSafeJSON(),
  });
});
