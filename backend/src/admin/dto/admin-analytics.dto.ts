import { IsOptional, IsDate, IsEnum, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { EventCategory, EventType } from '../../common/enums/event.enum';

export class AnalyticsDateRangeDto {
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  startDate?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  endDate?: Date;
}

export class AnalyticsEventFilterDto extends AnalyticsDateRangeDto {
  @IsOptional()
  @IsEnum(EventCategory)
  category?: EventCategory;

  @IsOptional()
  @IsEnum(EventType)
  type?: EventType;

  @IsOptional()
  @IsInt()
  @Min(1)
  organizerId?: number;
}
