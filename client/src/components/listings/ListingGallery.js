'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

export function ListingGallery({ photos, title }) {
  const [index, setIndex] = useState(0);

  if (!photos || photos.length === 0) {
    return null;
  }

  const current = photos[Math.min(index, photos.length - 1)];

  return (
    <section aria-label="Photos" className="mb-8">
      <div className="rounded-card border-line bg-surface-sunken overflow-hidden border">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.url}
          alt={`${title}, photo ${index + 1} of ${photos.length}`}
          width={current.width}
          height={current.height}
          className="mx-auto h-auto max-h-[28rem] w-auto max-w-full object-contain"
        />
      </div>

      {photos.length > 1 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {photos.map((photo, i) => (
            <li key={photo.id}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1} of ${photos.length}`}
                aria-pressed={i === index}
                className={cn(
                  'rounded-control block overflow-hidden border-2',
                  i === index ? 'border-primary' : 'hover:border-line-strong border-transparent'
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.thumbUrl} alt="" className="size-16 object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
