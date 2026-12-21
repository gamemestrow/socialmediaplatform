import mongoose from 'mongoose';
import ApiError from './ApiError.js';

/**
 * Encode a post boundary into an opaque base64url cursor for stable pagination.
 * Including `createdAt` and `_id` as tie-breakers guarantees no posts are skipped
 * or duplicated even when multiple posts share the same like/comment count or timestamp.
 *
 * @param {Object} post - Last post document in the current page
 * @param {'latest'|'liked'|'commented'} sort
 * @returns {string} base64url-encoded cursor token
 */
export const encodeCursor = (post, sort) => {
  const payload = {
    id: String(post._id),
    createdAt: new Date(post.createdAt).toISOString(),
  };

  if (sort === 'liked') {
    payload.count = post.likesCount;
  } else if (sort === 'commented') {
    payload.count = post.commentsCount;
  }

  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
};

/**
 * Decode and validate a cursor token against the active sort mode.
 * Throws a 400 ApiError if a client sends a malformed cursor.
 *
 * @param {string} rawCursor
 * @param {'latest'|'liked'|'commented'} sort
 * @returns {{ id: mongoose.Types.ObjectId, createdAt: Date, count?: number }}
 */
export const decodeCursor = (rawCursor, sort) => {
  try {
    const json = Buffer.from(rawCursor, 'base64url').toString('utf8');
    const parsed = JSON.parse(json);

    if (!parsed || !parsed.id || !parsed.createdAt) {
      throw new Error('Missing cursor fields');
    }
    if (!mongoose.Types.ObjectId.isValid(parsed.id)) {
      throw new Error('Invalid cursor id');
    }

    const createdAt = new Date(parsed.createdAt);
    if (Number.isNaN(createdAt.getTime())) {
      throw new Error('Invalid cursor date');
    }

    const decoded = {
      id: new mongoose.Types.ObjectId(parsed.id),
      createdAt,
    };

    if (sort === 'liked' || sort === 'commented') {
      if (typeof parsed.count !== 'number' || !Number.isFinite(parsed.count)) {
        throw new Error('Invalid cursor count');
      }
      decoded.count = parsed.count;
    }

    return decoded;
  } catch {
    throw new ApiError(400, 'Invalid pagination cursor.');
  }
};

/**
 * Build the MongoDB filter condition and sort specification for cursor pagination.
 *
 * @param {'latest'|'liked'|'commented'} sort
 * @param {Object|null} cursor - Decoded cursor object
 * @returns {{ filter: Object, sortSpec: Object }}
 */
export const buildPaginationQuery = (sort, cursor) => {
  if (sort === 'liked' || sort === 'commented') {
    const countField = sort === 'liked' ? 'likesCount' : 'commentsCount';
    const sortSpec = { [countField]: -1, createdAt: -1, _id: -1 };

    if (!cursor) {
      return { filter: {}, sortSpec };
    }

    const filter = {
      $or: [
        { [countField]: { $lt: cursor.count } },
        { [countField]: cursor.count, createdAt: { $lt: cursor.createdAt } },
        { [countField]: cursor.count, createdAt: cursor.createdAt, _id: { $lt: cursor.id } },
      ],
    };

    return { filter, sortSpec };
  }

  // Default: 'latest'
  const sortSpec = { createdAt: -1, _id: -1 };
  if (!cursor) {
    return { filter: {}, sortSpec };
  }

  const filter = {
    $or: [
      { createdAt: { $lt: cursor.createdAt } },
      { createdAt: cursor.createdAt, _id: { $lt: cursor.id } },
    ],
  };

  return { filter, sortSpec };
};
