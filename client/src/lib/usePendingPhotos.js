'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MAX_PHOTOS, checkPhotoFile } from '@/lib/photo-rules';

export function usePendingPhotos() {
  const [photos, setPhotos] = useState([]);
  const [problems, setProblems] = useState([]);
  const latest = useRef([]);

  useEffect(() => {
    latest.current = photos;
  }, [photos]);

  useEffect(
    () => () => {
      latest.current.forEach((photo) => URL.revokeObjectURL(photo.url));
    },
    []
  );

  const add = useCallback((files) => {
    const messages = [];
    const accepted = [];

    for (const file of files) {
      const problem = checkPhotoFile(file);
      if (problem) {
        messages.push(problem);
      } else {
        accepted.push({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file) });
      }
    }

    const room = Math.max(0, MAX_PHOTOS - latest.current.length);
    const kept = accepted.slice(0, room);
    accepted.slice(room).forEach((photo) => URL.revokeObjectURL(photo.url));
    if (accepted.length > room) {
      messages.push(`You can add up to ${MAX_PHOTOS} photos.`);
    }

    setProblems(messages);
    setPhotos((current) => [...current, ...kept]);
  }, []);

  const remove = useCallback((id) => {
    const target = latest.current.find((photo) => photo.id === id);
    if (target) {
      URL.revokeObjectURL(target.url);
    }
    setPhotos((current) => current.filter((photo) => photo.id !== id));
    setProblems([]);
  }, []);

  return { photos, problems, add, remove };
}
