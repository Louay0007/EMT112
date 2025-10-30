import { IsString, IsNotEmpty, IsOptional, IsArray, IsUrl } from 'class-validator';

export class OrganizerRegistrationDto {
  // Basic Information
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsString()
  @IsNotEmpty()
  location: string;

  @IsString()
  @IsNotEmpty()
  mobilePhone: string;

  @IsString()
  @IsOptional()
  bio?: string;

  // Media Links
  @IsUrl()
  @IsOptional()
  logoUrl?: string;

  @IsUrl()
  @IsOptional()
  bannerUrl?: string;

  // Achievements
  @IsArray()
  @IsOptional()
  achievements?: string[];

  // Social Media Links
  @IsUrl()
  @IsOptional()
  facebookLink?: string;

  @IsUrl()
  @IsOptional()
  instagramLink?: string;

  @IsUrl()
  @IsOptional()
  websiteLink?: string;
}

export class SpeakerRegistrationDto {
  // Basic Information
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @IsString()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  organization: string;

  @IsString()
  @IsOptional()
  location?: string;

  @IsString()
  @IsOptional()
  website?: string;

  @IsString()
  @IsOptional()
  photo?: string;

  @IsString()
  @IsNotEmpty()
  bio: string;

  // Professional Information
  @IsArray()
  @IsNotEmpty()
  expertise: string[];

  @IsArray()
  @IsOptional()
  topics?: string[];

  @IsArray()
  @IsOptional()
  achievements?: string[];

  @IsArray()
  @IsOptional()
  awards?: string[];

  // Legacy fields
  @IsString()
  @IsOptional()
  profession?: string;

  @IsString()
  @IsOptional()
  trainingCertificationsLink?: string;
}
