import multer from 'multer';
import ApiError from '../utils/ApiError.js';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

/**
 * Configure multer with in-memory storage so uploaded images can be streamed
 * directly to Cloudinary without touching the local filesystem.
 */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new ApiError(400, 'Only image files (JPEG, PNG, WebP, GIF) are allowed.')
      );
    }
    return cb(null, true);
  },
});

export const uploadSingleImage = upload.single('image');
