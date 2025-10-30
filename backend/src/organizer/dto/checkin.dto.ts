import { IsString, IsArray, IsNotEmpty } from 'class-validator';

export class OrganizerCheckInDto {
  @IsString()
  @IsNotEmpty()
  userId: string;
}

export class OrganizerBulkCheckInDto {
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty()
  userIds: string[];
}
