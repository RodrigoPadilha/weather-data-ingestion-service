import { diskStorage } from 'multer';
import { extname } from 'path';
import { randomUUID } from 'crypto';
import { existsSync, mkdirSync } from 'fs';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './temp/uploads';

if (!existsSync(UPLOAD_DIR)) {
  mkdirSync(UPLOAD_DIR, { recursive: true });
}

const MAX_FILE_SIZE = parseInt(
  process.env.UPLOAD_MAX_SIZE || String(10 * 1024 * 1024),
  10,
);

export const multerConfig = {
  storage: diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => {
      cb(null, `${randomUUID()}${extname(file.originalname) || ''}`);
    },
  }),
  limits: { fileSize: MAX_FILE_SIZE },
};
