import { IsString, IsOptional, IsEnum, IsDateString, IsObject } from 'class-validator';

export enum RoomAssignmentStatus {
  ASSIGNED = 'ASSIGNED',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED'
}

export class CreateRoomAssignmentDto {
  @IsString()
  roomId: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsObject()
  preferences?: {
    roomType?: string;
    specialNeeds?: string;
    roommatePreferences?: string;
  };
}

export class UpdateRoomAssignmentDto {
  @IsOptional()
  @IsEnum(RoomAssignmentStatus)
  status?: RoomAssignmentStatus;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsDateString()
  confirmedAt?: string;

  @IsOptional()
  @IsDateString()
  cancelledAt?: string;

  @IsOptional()
  @IsDateString()
  checkInTime?: string;

  @IsOptional()
  @IsDateString()
  checkOutTime?: string;

  @IsOptional()
  @IsObject()
  preferences?: {
    roomType?: string;
    specialNeeds?: string;
    roommatePreferences?: string;
  };
}

export class RoomAssignmentResponseDto {
  _id: string;
  eventId: string;
  userId: string;
  roomId: string;
  status: RoomAssignmentStatus;
  assignedAt: Date;
  confirmedAt?: Date;
  cancelledAt?: Date;
  checkInTime?: Date;
  checkOutTime?: Date;
  notes?: string;
  preferences?: {
    roomType?: string;
    specialNeeds?: string;
    roommatePreferences?: string;
  };
  room?: {
    _id: string;
    name: string;
    capacity: number;
    gender: string;
    currentOccupancy: number;
  };
  roommates?: Array<{
    _id: string;
    name: string;
    email: string;
    photo?: string;
  }>;
}
