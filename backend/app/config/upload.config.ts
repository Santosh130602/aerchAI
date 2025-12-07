


import { v4 as uuidv4 } from 'uuid';
import fs from 'fs/promises';
import path from 'path';

const APP_BASE_URL = process.env.APP_BASE_URL || 'http://localhost:4000';

const UPLOAD_ROOT = process.env.LOCAL_UPLOAD_DIR || path.join(process.cwd(), 'uploads');

export async function uploadPublicBufferToSpaces(
  buffer: Buffer,
  filename: string,
  contentType?: string
) {
  const key = `inbound/${uuidv4()}__${filename.replace(/\s+/g, '_')}`;

  const fullPath = path.join(UPLOAD_ROOT, key);

  const dir = path.dirname(fullPath);
  await fs.mkdir(dir, { recursive: true });

  await fs.writeFile(fullPath, buffer);

  const url = `${APP_BASE_URL.replace(/\/$/, '')}/uploads/${key}`;

  console.log('File saved locally at:', fullPath);
  console.log('Accessible via URL:', url);

  return { key, url };
}

export default uploadPublicBufferToSpaces;
