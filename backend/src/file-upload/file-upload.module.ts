import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { FileUploadController } from './file-upload.controller';
import { FileUploadService } from './file-upload.service';

@Module({
  imports: [AuthModule], // Import AuthModule to provide JwtService
  controllers: [FileUploadController],
  providers: [FileUploadService],
  exports: [FileUploadService],
})
export class FileUploadModule {}
