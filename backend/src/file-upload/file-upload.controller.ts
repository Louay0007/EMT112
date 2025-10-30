import { Controller, Post, Delete, UploadedFile, UseInterceptors, Body, Param, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { FileUploadService } from './file-upload.service';
import { DeleteFileDto } from './dto/file-upload.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('file-upload')
export class FileUploadController {
  constructor(private readonly fileService: FileUploadService) {}

  // Event Images
  @Post('event-banner')
  @UseInterceptors(FileInterceptor('file', {
    storage: new FileUploadService().getStorageConfig('event-images/banners'),
    fileFilter: new FileUploadService().getFileFilter(['image/jpeg', 'image/png', 'image/webp']),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB for banners
  }))
  uploadEventBanner(@UploadedFile() file: Express.Multer.File) {
    return { url: `/uploads/event-images/banners/${file.filename}` };
  }

  @Post('event-logo')
  @UseInterceptors(FileInterceptor('file', {
    storage: new FileUploadService().getStorageConfig('event-images/logos'),
    fileFilter: new FileUploadService().getFileFilter(['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
    limits: { fileSize: 5 * 1024 * 1024 },
  }))
  uploadEventLogo(@UploadedFile() file: Express.Multer.File) {
    return { url: `/uploads/event-images/logos/${file.filename}` };
  }

  @Post('event-program')
  @UseInterceptors(FileInterceptor('file', {
    storage: new FileUploadService().getStorageConfig('event-images/programs'),
    fileFilter: new FileUploadService().getFileFilter(['image/jpeg', 'image/png', 'image/webp']),
    limits: { fileSize: 10 * 1024 * 1024 },
  }))
  uploadEventProgram(@UploadedFile() file: Express.Multer.File) {
    return { url: `/uploads/event-images/programs/${file.filename}` };
  }

  // User Images
  @Post('user-profile')
  @UseInterceptors(FileInterceptor('file', {
    storage: new FileUploadService().getStorageConfig('user-images/profiles'),
    fileFilter: new FileUploadService().getFileFilter(['image/jpeg', 'image/png', 'image/webp']),
    limits: { fileSize: 5 * 1024 * 1024 },
  }))
  uploadUserProfile(@UploadedFile() file: Express.Multer.File) {
    return { url: `/uploads/user-images/profiles/${file.filename}` };
  }

  @Post('user-cover')
  @UseInterceptors(FileInterceptor('file', {
    storage: new FileUploadService().getStorageConfig('user-images/covers'),
    fileFilter: new FileUploadService().getFileFilter(['image/jpeg', 'image/png', 'image/webp']),
    limits: { fileSize: 8 * 1024 * 1024 },
  }))
  uploadUserCover(@UploadedFile() file: Express.Multer.File) {
    return { url: `/uploads/user-images/covers/${file.filename}` };
  }

  // Organizer Images
  @Post('organizer-logo')
  @UseInterceptors(FileInterceptor('file', {
    storage: new FileUploadService().getStorageConfig('organizer-images/logos'),
    fileFilter: new FileUploadService().getFileFilter(['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
    limits: { fileSize: 5 * 1024 * 1024 },
  }))
  uploadOrganizerLogo(@UploadedFile() file: Express.Multer.File) {
    return { url: `/uploads/organizer-images/logos/${file.filename}` };
  }

  @Post('organizer-banner')
  @UseInterceptors(FileInterceptor('file', {
    storage: new FileUploadService().getStorageConfig('organizer-images/banners'),
    fileFilter: new FileUploadService().getFileFilter(['image/jpeg', 'image/png', 'image/webp']),
    limits: { fileSize: 10 * 1024 * 1024 },
  }))
  uploadOrganizerBanner(@UploadedFile() file: Express.Multer.File) {
    return { url: `/uploads/organizer-images/banners/${file.filename}` };
  }

  // Speaker Images
  @Post('speaker-photo')
  @UseInterceptors(FileInterceptor('file', {
    storage: new FileUploadService().getStorageConfig('speaker-images'),
    fileFilter: new FileUploadService().getFileFilter(['image/jpeg', 'image/png', 'image/webp']),
    limits: { fileSize: 5 * 1024 * 1024 },
  }))
  uploadSpeakerPhoto(@UploadedFile() file: Express.Multer.File) {
    return { url: `/uploads/speaker-images/${file.filename}` };
  }

  // Sponsor Logos
  @Post('sponsor-logo')
  @UseInterceptors(FileInterceptor('file', {
    storage: new FileUploadService().getStorageConfig('sponsor-logos'),
    fileFilter: new FileUploadService().getFileFilter(['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
    limits: { fileSize: 3 * 1024 * 1024 },
  }))
  uploadSponsorLogo(@UploadedFile() file: Express.Multer.File) {
    return { url: `/uploads/sponsor-logos/${file.filename}` };
  }

  // Event Post Images
  @Post('post-image')
  @UseInterceptors(FileInterceptor('file', {
    storage: new FileUploadService().getStorageConfig('post-images'),
    fileFilter: new FileUploadService().getFileFilter(['image/jpeg', 'image/png', 'image/webp']),
    limits: { fileSize: 5 * 1024 * 1024 },
  }))
  uploadPostImage(@UploadedFile() file: Express.Multer.File) {
    return { url: `/uploads/post-images/${file.filename}` };
  }

  // Documents
  @Post('document')
  @UseInterceptors(FileInterceptor('file', {
    storage: new FileUploadService().getStorageConfig('documents'),
    fileFilter: new FileUploadService().getFileFilter(['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
    limits: { fileSize: 10 * 1024 * 1024 },
  }))
  uploadDocument(@UploadedFile() file: Express.Multer.File) {
    return { url: `/uploads/documents/${file.filename}` };
  }

  @Delete(':filename')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteFile(@Param('filename') filename: string) {
    // Try all possible folders
    const folders = [
      'event-images/banners', 'event-images/logos', 'event-images/programs',
      'user-images/profiles', 'user-images/covers',
      'organizer-images/logos', 'organizer-images/banners',
      'speaker-images', 'sponsor-logos', 'post-images', 'documents'
    ];
    for (const folder of folders) {
      try { 
        await this.fileService.deleteFile(filename, folder); 
        return; 
      } catch {}
    }
    throw new Error('File not found');
  }
}
