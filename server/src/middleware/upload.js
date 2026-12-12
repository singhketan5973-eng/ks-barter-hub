import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1 },
  fileFilter(req, file, callback) {
    if (!ALLOWED_TYPES.has(file.mimetype)) {
      callback(new ApiError(400, 'Only JPEG, PNG or WebP photos are allowed'));
      return;
    }
    callback(null, true);
  },
});

export function uploadPhoto(req, res, next) {
  upload.single('photo')(req, res, (err) => {
    if (!err) {
      next();
      return;
    }
    if (err instanceof ApiError) {
      next(err);
    } else if (err.code === 'LIMIT_FILE_SIZE') {
      next(new ApiError(413, 'Photo must be 5 MB or smaller'));
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      next(new ApiError(400, 'Send one photo in the field "photo"'));
    } else {
      next(err);
    }
  });
}
