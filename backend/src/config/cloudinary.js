import { v2 as cloudinary } from 'cloudinary';
import { env, isCloudinaryConfigured } from './env.js';
import ApiError from '../utils/ApiError.js';

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

/**
 * Upload an in-memory image buffer directly to Cloudinary via streaming.
 * Using streams avoids writing temporary files to disk (important on ephemeral
 * hosts like Render).
 *
 * @param {Buffer} buffer - Raw image bytes from multer memoryStorage
 * @returns {Promise<{ secureUrl: string, publicId: string }>}
 */
export const uploadImageBuffer = (buffer) => {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(
      503,
      'Image uploads are not configured on the server. Please set Cloudinary environment variables.'
    );
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: env.cloudinary.folder,
        resource_type: 'image',
        transformation: [
          { width: 1400, height: 1400, crop: 'limit' },
          { quality: 'auto:good', fetch_format: 'auto' },
        ],
      },
      (error, result) => {
        if (error) {
          console.log(error)
          return reject(new ApiError(502, 'Failed to upload image to cloud storage.'));
        }
        return resolve({
          secureUrl: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    uploadStream.end(buffer);
  });
};

export default cloudinary;
