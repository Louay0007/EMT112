import { Injectable, BadRequestException } from '@nestjs/common';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import * as fs from 'fs/promises';
import * as fsSync from 'fs';

@Injectable()
export class FileUploadService {
  getStorageConfig(folder: string) {
    return diskStorage({
      destination: (req, file, cb) => {
        const uploadPath = join(process.cwd(), 'uploads', folder);
        // Create directory if it doesn't exist
        if (!fsSync.existsSync(uploadPath)) {
          fsSync.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
      },
      filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, `${file.fieldname}-${unique}${extname(file.originalname)}`);
      },
    });
  }
  getFileFilter(allowed: string[]) {
    return (req, file, cb) => {
      if (allowed.includes(file.mimetype)) cb(null, true);
      else cb(new BadRequestException('Invalid file type'), false);
    };
  }
  async deleteFile(filename: string, folder: string) {
    const path = join(process.cwd(), 'uploads', folder, filename);
    await fs.unlink(path);
    return;
  }
}
