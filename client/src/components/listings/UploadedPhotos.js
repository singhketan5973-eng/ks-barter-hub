'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { deleteListingPhoto, uploadListingPhoto } from '@/lib/listing-api';
import { MAX_PHOTOS, PHOTO_ACCEPT, checkPhotoFile } from '@/lib/photo-rules';

export function UploadedPhotos({ listingId, initialPhotos }) {
  const [photos, setPhotos] = useState(initialPhotos);
  const [uploading, setUploading] = useState(false);
  const [removingId, setRemovingId] = useState(null);
  const [problems, setProblems] = useState([]);
  const inputRef = useRef(null);
  const full = photos.length >= MAX_PHOTOS;

  async function handleFiles(event) {
    const files = Array.from(event.target.files);
    event.target.value = '';
    if (files.length === 0) return;

    const messages = [];
    let count = photos.length;
    setUploading(true);

    for (const file of files) {
      if (count >= MAX_PHOTOS) {
        messages.push(`You can have up to ${MAX_PHOTOS} photos.`);
        break;
      }
      const problem = checkPhotoFile(file);
      if (problem) {
        messages.push(problem);
        continue;
      }
      try {
        const { photos: next } = await uploadListingPhoto(listingId, file);
        setPhotos(next);
        count = next.length;
      } catch (err) {
        messages.push(`${file.name}: ${err.message}`);
      }
    }

    setProblems(messages);
    setUploading(false);
  }

  async function handleRemove(photo) {
    setRemovingId(photo.id);
    setProblems([]);
    try {
      await deleteListingPhoto(listingId, photo.id);
      setPhotos((current) => current.filter((item) => item.id !== photo.id));
    } catch (err) {
      setProblems([err.message]);
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <section aria-labelledby="photos-heading" className="border-line mt-8 border-b pb-8">
      <h2 id="photos-heading" className="text-xl font-semibold">
        Photos
      </h2>
      <p className="text-foreground-muted mt-1 text-sm">
        {photos.length} of {MAX_PHOTOS} photos. The first one is the cover. Changes here are saved
        straight away, and removing a photo deletes it.
      </p>

      {photos.length > 0 && (
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((photo, index) => (
            <li key={photo.id} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.thumbUrl}
                alt={`Photo ${index + 1} of ${photos.length}`}
                width={photo.width}
                height={photo.height}
                className="rounded-control border-line aspect-[4/3] w-full border object-cover"
              />
              {index === 0 && (
                <span className="rounded-control bg-surface absolute top-2 left-2 px-2 py-0.5 text-xs font-medium">
                  Cover
                </span>
              )}
              <button
                type="button"
                disabled={removingId === photo.id}
                onClick={() => handleRemove(photo)}
                aria-label={`Remove photo ${index + 1}`}
                className="rounded-control bg-surface hover:bg-surface-sunken absolute top-2 right-2 inline-flex size-11 items-center justify-center text-xl font-medium shadow-sm disabled:opacity-60"
              >
                {'\u00D7'}
              </button>
            </li>
          ))}
        </ul>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={PHOTO_ACCEPT}
        multiple
        className="hidden"
        onChange={handleFiles}
      />
      <Button
        type="button"
        variant="secondary"
        className="mt-3"
        loading={uploading}
        disabled={full}
        onClick={() => inputRef.current?.click()}
      >
        {photos.length === 0 ? 'Add photos' : 'Add more photos'}
      </Button>

      {problems.length > 0 && (
        <ul role="alert" className="text-danger mt-2 space-y-1 text-sm">
          {problems.map((problem, index) => (
            <li key={index}>{problem}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
