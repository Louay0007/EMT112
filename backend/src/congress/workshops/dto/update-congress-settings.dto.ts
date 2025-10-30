import { IsOptional, IsNumber, Min } from 'class-validator';

export class UpdateCongressSettingsDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxWorkshopsPerUser?: number;
}
