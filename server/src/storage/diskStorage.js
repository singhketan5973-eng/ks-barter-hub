import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';

export const UPLOAD_ROOT = path.resolve(process.cwd(), 'uploads');

function resolveSafe(key) {
  const target = path.resolve(UPLOAD_ROOT, key);
  if (!target.startsWith(UPLOAD_ROOT + path.sep)) {
    throw new Error('Invalid storage key');
  }
  return target;
}

export const diskStorage = {
  async save(key, buffer) {
    const target = resolveSafe(key);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, buffer);
  },

  async remove(key) {
    await rm(resolveSafe(key), { force: true });
  },

  urlFor(key) {
    return `${env.PUBLIC_API_ORIGIN.replace(/\/$/, '')}/uploads/${key}`;
  },
};
