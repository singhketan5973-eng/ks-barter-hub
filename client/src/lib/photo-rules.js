export const MAX_PHOTOS = 6;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const PHOTO_ACCEPT = PHOTO_TYPES.join(',');

export function checkPhotoFile(file) {
  if (!PHOTO_TYPES.includes(file.type)) {
    return `${file.name}: only JPEG, PNG or WebP photos are allowed`;
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return `${file.name}: photos must be 5 MB or smaller`;
  }
  return null;
}
