import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import Listing, { LISTING_STATUSES, MAX_LISTING_PHOTOS } from '../models/Listing.js';
import { storage } from '../storage/index.js';
import { ApiError } from '../utils/ApiError.js';
import { fullKey, thumbKey, toPhoto } from '../utils/photos.js';
import { requireActiveUser } from './listing.service.js';

const MAX_PIXELS = 40_000_000;
const FULL_SIZE = 1600;
const THUMB_SIZE = 480;
const ALLOWED_FORMATS = new Set(['jpeg', 'png', 'webp']);

const open = (buffer) => sharp(buffer, { limitInputPixels: MAX_PIXELS });

async function checkIsPhoto(buffer) {
  try {
    const { format } = await open(buffer).metadata();
    if (!ALLOWED_FORMATS.has(format)) {
      throw new Error('format');
    }
  } catch {
    throw new ApiError(400, 'That file is not a valid JPEG, PNG or WebP photo');
  }
}

async function makeVersions(buffer) {
  try {
    const resize = (size) => ({
      width: size,
      height: size,
      fit: 'inside',
      withoutEnlargement: true,
    });
    const full = await open(buffer)
      .rotate()
      .resize(resize(FULL_SIZE))
      .webp({ quality: 80 })
      .toBuffer({ resolveWithObject: true });
    const thumb = await open(buffer)
      .rotate()
      .resize(resize(THUMB_SIZE))
      .webp({ quality: 75 })
      .toBuffer();
    return { full, thumb };
  } catch {
    throw new ApiError(400, 'That photo could not be processed');
  }
}

export async function addPhoto(userId, listingId, file) {
  if (!file) {
    throw new ApiError(400, 'Send one photo in the field "photo"');
  }

  await requireActiveUser(userId);

  const listing = await Listing.findOne({ _id: listingId, owner: userId }).select('status photos');
  if (!listing) {
    throw new ApiError(404, 'Listing not found');
  }
  if (listing.status !== LISTING_STATUSES.ACTIVE) {
    throw new ApiError(409, 'Only active listings can be changed');
  }
  if (listing.photos.length >= MAX_LISTING_PHOTOS) {
    throw new ApiError(409, `A listing can have at most ${MAX_LISTING_PHOTOS} photos`);
  }

  await checkIsPhoto(file.buffer);
  const { full, thumb } = await makeVersions(file.buffer);

  const key = `listings/${listingId}/${randomUUID()}`;
  const stored = { key, width: full.info.width, height: full.info.height };

  await storage.save(fullKey(stored), full.data);
  await storage.save(thumbKey(stored), thumb);

  const updated = await Listing.findOneAndUpdate(
    {
      _id: listingId,
      owner: userId,
      $expr: { $lt: [{ $size: '$photos' }, MAX_LISTING_PHOTOS] },
    },
    { $push: { photos: stored } },
    { returnDocument: 'after' }
  );

  if (!updated) {
    await Promise.all([storage.remove(fullKey(stored)), storage.remove(thumbKey(stored))]);
    throw new ApiError(409, `A listing can have at most ${MAX_LISTING_PHOTOS} photos`);
  }

  return updated.photos.map(toPhoto);
}

export async function removePhoto(userId, listingId, photoId) {
  const before = await Listing.findOneAndUpdate(
    { _id: listingId, owner: userId, 'photos._id': photoId },
    { $pull: { photos: { _id: photoId } } },
    { returnDocument: 'before' }
  );

  const photo = before?.photos.find((item) => item.id === photoId);
  if (!photo) {
    throw new ApiError(404, 'Photo not found');
  }

  await Promise.all([storage.remove(fullKey(photo)), storage.remove(thumbKey(photo))]);
}
