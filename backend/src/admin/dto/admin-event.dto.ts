import { IsString, IsNotEmpty, IsDate, IsEnum, IsNumber, IsOptional, Min, MaxLength, IsBoolean, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { EventStatus, EventCategory, EventType } from '../../common/enums/event.enum';

class SponsorDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  tier: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  logoUrl?: string;
}

class SpeakerDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  photo?: string;

  @IsString()
  @IsOptional()
  @MaxLength(200)
  title?: string;

  @IsString()
  @IsOptional()
  @MaxLength(1000)
  bio?: string;
}

export class AdminCreateEventDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  description: string;

  @Type(() => Date)
  @IsDate()
  @IsNotEmpty()
  date: Date;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  location: string;

  @IsNumber()
  @IsOptional()
  @Min(1)
  capacity?: number;

  @IsEnum(EventStatus)
  @IsOptional()
  status?: EventStatus = EventStatus.DRAFT;

  @IsEnum(EventCategory)
  @IsNotEmpty()
  category: EventCategory;

  @IsEnum(EventType)
  @IsNotEmpty()
  type: EventType;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  eventTag?: string;

  @IsArray()
  @IsNumber({}, { each: true })
  @IsOptional()
  speakerIds?: number[];

  @IsString()
  @IsOptional()
  @MaxLength(500)
  registrationLink?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  facebookLink?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  websiteLink?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  bannerUrl?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  logoUrl?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  programImageUrl?: string;

  // Pricing & rating
  @IsNumber()
  @IsOptional()
  @Min(0)
  priceAmount?: number;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  priceCurrency?: string;

  @IsBoolean()
  @IsOptional()
  isFree?: boolean;

  @IsNumber()
  @IsOptional()
  @Min(0)
  rating?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  reviews?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SponsorDto)
  @IsOptional()
  sponsors?: SponsorDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpeakerDto)
  @IsOptional()
  speakers?: SpeakerDto[];

  // Organizer IDs
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  organizerIds?: string[];

  // Agenda as JSON (array of items)
  @IsArray()
  @IsOptional()
  agenda?: any[];
}

export class AdminUpdateEventDto {
  @IsString()
  @IsOptional()
  @MaxLength(200)
  title?: string;

  @IsString()
  @IsOptional()
  @MaxLength(2000)
  description?: string;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  date?: Date;

  @IsString()
  @IsOptional()
  @MaxLength(200)
  location?: string;

  @IsNumber()
  @IsOptional()
  @Min(1)
  capacity?: number;

  @IsEnum(EventStatus)
  @IsOptional()
  status?: EventStatus;

  @IsEnum(EventCategory)
  @IsOptional()
  category?: EventCategory;

  @IsEnum(EventType)
  @IsOptional()
  type?: EventType;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  eventTag?: string;

  @IsArray()
  @IsNumber({}, { each: true })
  @IsOptional()
  speakerIds?: number[];

  @IsString()
  @IsOptional()
  @MaxLength(500)
  registrationLink?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  facebookLink?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  websiteLink?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  bannerUrl?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  logoUrl?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  programImageUrl?: string;

  // Pricing & rating
  @IsNumber()
  @IsOptional()
  @Min(0)
  priceAmount?: number;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  priceCurrency?: string;

  @IsBoolean()
  @IsOptional()
  isFree?: boolean;

  @IsNumber()
  @IsOptional()
  @Min(0)
  rating?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  reviews?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SponsorDto)
  @IsOptional()
  sponsors?: SponsorDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpeakerDto)
  @IsOptional()
  speakers?: SpeakerDto[];

  // Organizer IDs
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  organizerIds?: string[];

  @IsArray()
  @IsOptional()
  agenda?: any[];
}
