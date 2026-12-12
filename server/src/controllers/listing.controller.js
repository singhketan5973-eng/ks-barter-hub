import * as listingService from '../services/listing.service.js';
import * as photoService from '../services/photo.service.js';

export async function create(req, res) {
  const listing = await listingService.createListing(req.auth.userId, req.validated.body);
  res.status(201).json({ listing });
}

export async function getOne(req, res) {
  const listing = await listingService.getListing(req.validated.params.id, req.auth?.userId);
  res.json({ listing });
}

export async function update(req, res) {
  const listing = await listingService.updateListing(
    req.auth.userId,
    req.validated.params.id,
    req.validated.body
  );
  res.json({ listing });
}

export async function archive(req, res) {
  await listingService.archiveListing(req.auth.userId, req.validated.params.id);
  res.status(204).end();
}

export async function browse(req, res) {
  const result = await listingService.browseListings(req.validated.query);
  res.json(result);
}

export async function mine(req, res) {
  const result = await listingService.getMyListings(req.auth.userId, req.validated.query);
  res.json(result);
}

export async function addPhoto(req, res) {
  const photos = await photoService.addPhoto(req.auth.userId, req.validated.params.id, req.file);
  res.status(201).json({ photos });
}

export async function removePhoto(req, res) {
  await photoService.removePhoto(
    req.auth.userId,
    req.validated.params.id,
    req.validated.params.photoId
  );
  res.status(204).end();
}
