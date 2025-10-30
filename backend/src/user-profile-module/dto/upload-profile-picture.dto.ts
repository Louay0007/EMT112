import { IsString, IsOptional } from 'class-validator';

export class UploadProfilePictureDto {
  @IsString()
  @IsOptional()
  type?: 'profile' | 'cover';
}
