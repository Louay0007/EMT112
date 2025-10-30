import { IsOptional, IsString, IsEmail, IsUrl, IsArray, IsNotEmpty } from 'class-validator';

export class UpdateSpeakerProfileDto {
  @IsString() @IsNotEmpty() name: string;
  @IsString() @IsNotEmpty() title: string;
  @IsString() @IsNotEmpty() organization: string;
  @IsString() @IsOptional() location?: string;
  @IsEmail() @IsNotEmpty() email: string;
  @IsUrl() @IsOptional() website?: string;
  @IsUrl() @IsOptional() photo?: string;
  @IsUrl() @IsOptional() avatar?: string;
  @IsString() @IsNotEmpty() bio: string;
  @IsArray() @IsNotEmpty() expertise: string[];
  @IsArray() @IsOptional() topics?: string[];
  @IsArray() @IsOptional() speakingTopics?: string[];
  @IsArray() @IsOptional() achievements?: string[];
  @IsArray() @IsOptional() awards?: string[];
}

export class SpeakerProfileResponseDto {
  id: number;
  userId: number;
  name: string;
  title: string;
  organization: string;
  location?: string;
  email: string;
  website?: string;
  photo?: string;
  avatar?: string;
  bio: string;
  expertise: string[];
  topics?: string[];
  speakingTopics?: string[];
  achievements?: string[];
  awards?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export class SpeakerEventDto {
  id: number;
  title: string;
  description?: string;
  date: Date;
  location?: string;
  status?: string;
  category?: string;
  type?: string;
  bannerUrl?: string;
  logoUrl?: string;
  registrationLink?: string;
  _count?: any;
}

export class SpeakerRequestResponseDto {
  id: number;
  eventId: number;
  speakerId: number;
  status: string;
  createdAt: Date;
  event: SpeakerEventDto;
}
