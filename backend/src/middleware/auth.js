import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Extract a Bearer token from the Authorization header, if present.
 */
const extractBearerToken = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return token || null;
};

/**
 * Sign a JWT containing the minimal subject claim needed to identify the user.
 */
export const signToken = (userId) =>
  jwt.sign({ sub: String(userId) }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

/**
 * Require a valid Bearer JWT and attach the authenticated user to `req.user`.
 * Rejects missing, expired, malformed, or orphaned tokens with 401.
 */
export const protect = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    throw new ApiError(401, 'Authentication required. Please log in.');
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch (err) {
    const message =
      err.name === 'TokenExpiredError'
        ? 'Your session has expired. Please log in again.'
        : 'Invalid authentication token. Please log in again.';
    throw new ApiError(401, message);
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw new ApiError(401, 'User account no longer exists. Please log in again.');
  }

  req.user = user;
  next();
});

/**
 * Optional authentication middleware used on public endpoints like GET /api/posts.
 * Populates `req.user` when a valid token is sent, and silently continues as a guest
 * when no token or an expired/invalid token is present.
 */
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(payload.sub).select(
      'username email avatarUrl following createdAt'
    );
    req.user = user || null;
  } catch {
    req.user = null;
  }

  return next();
});
