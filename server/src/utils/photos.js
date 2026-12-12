import { storage } from '../storage/index.js';

export const fullKey = (photo) => `${photo.key}-full.webp`;
export const thumbKey = (photo) => `${photo.key}-thumb.webp`;

export function toPhoto(photo) {
  return {
    id: photo.id,
    url: storage.urlFor(fullKey(photo)),
    thumbUrl: storage.urlFor(thumbKey(photo)),
    width: photo.width,
    height: photo.height,
  };
}
