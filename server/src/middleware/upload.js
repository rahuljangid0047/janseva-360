import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import fsPromises from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { isSupabaseStorageActive, uploadImageToSupabase } from '../config/supabase.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const uploadsDir = path.resolve(__dirname, '../../uploads');

fs.mkdirSync(uploadsDir, { recursive: true });

function fileFilter(_req, file, cb) {
  if (file.mimetype && file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (JPG, PNG, WEBP, SVG) are allowed.'));
  }
}

export const uploadComplaintImage = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

export async function persistComplaintImage(file) {
  if (!file) return '';

  if (isSupabaseStorageActive()) {
    try {
      const publicUrl = await uploadImageToSupabase(file);
      if (publicUrl) return publicUrl;
    } catch (err) {
      console.warn('[JanSeva 360 Storage] Supabase upload failed, falling back to local disk:', err.message);
    }
  }

  await fsPromises.mkdir(uploadsDir, { recursive: true });
  const ext = path.extname(file.originalname || '.png').toLowerCase();
  const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'].includes(ext)
    ? ext
    : '.png';
  const filename = `complaint-${Date.now()}-${Math.round(Math.random() * 1e6)}${safeExt}`;
  await fsPromises.writeFile(path.join(uploadsDir, filename), file.buffer);
  return `/uploads/${filename}`;
}
