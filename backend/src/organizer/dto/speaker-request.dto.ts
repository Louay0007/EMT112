import { IsString, IsOptional, IsDateString, MinLength, IsNumber, Min } from 'class-validator';

export class CreateSpeakerRequestDto {
  @IsString()
  speakerId: string;

  @IsString()
  @MinLength(5)
  topic: string;

  @IsOptional()
  @IsString()
  workshopDescription?: string;

  @IsOptional()
  @IsString()
  message?: string;

  @IsOptional()
  @IsDateString()
  proposedDate?: string;

  @IsOptional()
  @IsString()
  panelTitle?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  expectedAudience?: number;
}

export class SpeakerRequestResponseDto {
  id: string;
  eventId: string;
  speakerId: string;
  workshopId?: string;
  panelTitle?: string;
  status: string;
  createdAt: Date;
  speaker: {
    id: string;
    name: string;
    email: string;
    photo?: string;
  };
  event: {
    id: string;
    title: string;
    date: Date;
  };
}
