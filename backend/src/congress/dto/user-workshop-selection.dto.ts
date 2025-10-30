import { IsOptional, IsString, IsEnum, IsDateString, IsNumber, Min, Max } from 'class-validator';

export enum WorkshopSelectionStatus {
  PENDING_PRIORITY = 'PENDING_PRIORITY',
  SELECTED = 'SELECTED',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED'
}

export class CreateWorkshopSelectionDto {
  @IsOptional()
  @IsNumber({}, { message: 'Priority must be a number' })
  @Min(1, { message: 'Priority must be at least 1' })
  @Max(10, { message: 'Priority must be at most 10' })
  priority?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateWorkshopSelectionDto {
  @IsOptional()
  @IsEnum(WorkshopSelectionStatus)
  status?: WorkshopSelectionStatus;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsDateString()
  confirmedAt?: string;

  @IsOptional()
  @IsDateString()
  cancelledAt?: string;
}

export class WorkshopSelectionResponseDto {
  _id: string;
  eventId: string;
  userId: string;
  workshopId: string;
  status: WorkshopSelectionStatus;
  selectedAt: Date;
  confirmedAt?: Date;
  cancelledAt?: Date;
  notes?: string;
  priority?: number;
  workshop?: {
    _id: string;
    title: string;
    description: string;
    capacity: number;
    location: string;
    startAt: Date;
    endAt: Date;
    tags: string[];
    speakers: string[];
    facilitators: string[];
  };
}
