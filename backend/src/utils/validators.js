import { z } from 'zod';

export const signupSchema = z.object({
  username: z
    .string({ required_error: 'Username is required.' })
    .trim()
    .min(3, 'Username must be at least 3 characters.')
    .max(20, 'Username must be at most 20 characters.')
    .regex(
      /^[a-zA-Z0-9_]+$/,
      'Username may only contain letters, numbers, and underscores.'
    ),
  email: z
    .string({ required_error: 'Email is required.' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address.'),
  password: z
    .string({ required_error: 'Password is required.' })
    .min(6, 'Password must be at least 6 characters.')
    .max(128, 'Password must be at most 128 characters.'),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required.' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address.'),
  password: z
    .string({ required_error: 'Password is required.' })
    .min(1, 'Password is required.'),
});

export const changePasswordSchema = z.object({
  currentPassword: z
    .string({ required_error: 'Current password is required.' })
    .min(1, 'Current password is required.'),
  newPassword: z
    .string({ required_error: 'New password is required.' })
    .min(6, 'New password must be at least 6 characters.')
    .max(128, 'New password must be at most 128 characters.'),
});

export const feedQuerySchema = z.object({
  cursor: z.string().trim().optional().default(''),
  limit: z.coerce.number().int().min(1).max(30).optional().default(10),
  sort: z.enum(['latest', 'liked', 'commented']).optional().default('latest'),
  author: z.string().trim().optional().default(''),
});

export const createCommentSchema = z.object({
  text: z
    .string({ required_error: 'Comment text is required.' })
    .trim()
    .min(1, 'Comment cannot be empty.')
    .max(500, 'Comment must be at most 500 characters.'),
});

export const postIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid post ID.'),
});
