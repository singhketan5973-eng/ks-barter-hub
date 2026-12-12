'use client';

import { useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { MAX_PHOTOS, PHOTO_ACCEPT } from '@/lib/photo-rules';

export function PendingPhotos({ photos, problems, onAdd, onRemove }) {
  const inputRef = useRef(null);
  const full = photos.length >= MAX_PHOTOS;

  return (
    <fieldset>
      <legend className="text-sm font-medium">Photos</legend>
      <p className="text-foreground-muted mt-1 text-sm">
        Optional. Up to {MAX_PHOTOS} photos, JPEG, PNG or WebP, 5 MB each. The first photo is the
        cover. Location data inside your photos is removed automatically. Photos in the iPhone HEIC
        format are not supported yet.
      </p>

      {photos.length > 0 && (
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((photo, index) => (
            <li key={photo.id} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.url}
                alt={`Selected photo ${index + 1}`}
                className="rounded-control border-line aspect-[4/3] w-full border object-cover"
              />
              {index === 0 && (
                <span className="rounded-control bg-surface absolute top-2 left-2 px-2 py-0.5 text-xs font-medium">
                  Cover
                </span>
              )}
              <button
                type="button"
                onClick={() => onRemove(photo.id)}
                aria-label={`Remove photo ${index + 1}`}
                className="rounded-control bg-surface hover:bg-surface-sunken absolute top-2 right-2 inline-flex size-11 items-center justify-center text-xl font-medium shadow-sm"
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
        onChange={(event) => {
          onAdd(Array.from(event.target.files));
          event.target.value = '';
        }}
      />
      <Button
        type="button"
        variant="secondary"
        className="mt-3"
        disabled={full}
        onClick={() => inputRef.current?.click()}
      >
        {photos.length === 0 ? 'Add photos' : 'Add more photos'}
      </Button>

      {full && (
        <p className="text-foreground-muted mt-2 text-sm">
          You have added the maximum of {MAX_PHOTOS} photos.
        </p>
      )}

      {problems.length > 0 && (
        <ul role="alert" className="text-danger mt-2 space-y-1 text-sm">
          {problems.map((problem, index) => (
            <li key={index}>{problem}</li>
          ))}
        </ul>
      )}
    </fieldset>
  );
}
