import { IsOptional, IsDate, IsEnum, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { EventCategory, EventType } from '../../common/enums/event.enum';

export class OrganizerAnalyticsDateRangeDto {
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  startDate?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  endDate?: Date;
}

export class OrganizerAnalyticsEventFilterDto extends OrganizerAnalyticsDateRangeDto {
  @IsOptional()
  @IsEnum(EventCategory)
  category?: EventCategory;

  @IsOptional()
  @IsEnum(EventType)
  type?: EventType;

  @IsOptional()
  @IsInt()
  @Min(1)
  eventId?: number;
}

// Dashboard Analytics DTOs
export class DashboardStatsDto {
  totalEvents: number;
  totalEventsChange: number;
  speakerRequests: number;
  speakerRequestsChange: number;
  thisMonthEvents: number;
  thisMonthEventsChange: number;
  totalRegistrations: number;
  totalRegistrationsChange: number;
}

export class RecentEventDto {
  _id: string;
  title: string;
  date: string;
  status: string;
  location: string;
  registrationsCount: number;
  createdAt: string;
}

export class OrganizerDashboardDto {
  stats: DashboardStatsDto;
  recentEvents: RecentEventDto[];
}

// Comprehensive Analytics DTOs
export class AnalyticsKPIDto {
  totalEvents: number;
  totalEventsChange: number;
  totalAttendees: number;
  totalAttendeesChange: number;
  averageRating: number;
  averageRatingChange: number;
  checkInRate: number;
  checkInRateChange: number;
}

export class EventStatusDistributionDto {
  status: string;
  count: number;
  percentage: number;
}

export class MonthlyRegistrationTrendDto {
  month: string;
  registrations: number;
  attendees: number;
}

export class AnalyticsOverviewDto {
  kpis: AnalyticsKPIDto;
  eventStatusDistribution: EventStatusDistributionDto[];
  monthlyRegistrationTrends: MonthlyRegistrationTrendDto[];
}

export class AnalyticsFilterDto {
  @IsOptional()
  @IsEnum(['7d', '30d', '90d', '1y', 'all'])
  timeRange?: string;

  @IsOptional()
  @IsEnum(['CS', 'RAS', 'IAS', 'WIE', 'CONGRESS'])
  category?: string;

  @IsOptional()
  @IsEnum(['CONGRESS', 'CONFERENCE', 'HACKATHON', 'NORMAL', 'ONLINE'])
  eventType?: string;
}
