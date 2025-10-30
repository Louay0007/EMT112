import { Controller, Get, UseGuards, Res } from '@nestjs/common';
import { Response } from 'express';
import { AdminAnalyticsService } from './admin-analytics.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../../common/enums/user-role.enum';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin/analytics')
export class AdminAnalyticsController {
  constructor(private readonly analyticsService: AdminAnalyticsService) {}

  @Get('summary')
  async getAnalyticsSummary() {
    return this.analyticsService.getAnalyticsSummary();
  }

  @Get('events-over-time')
  async getEventsOverTime() {
    return this.analyticsService.getEventsOverTime();
  }

  @Get('event-status-distribution')
  async getEventStatusDistribution() {
    return this.analyticsService.getEventStatusDistribution();
  }

  @Get('attendance-trend')
  async getAttendanceTrend() {
    return this.analyticsService.getAttendanceTrend();
  }

  @Get('cohort-analysis')
  async getCohortAnalysis() {
    return this.analyticsService.getCohortAnalysis();
  }

  @Get('conversion-funnel')
  async getConversionFunnel() {
    return this.analyticsService.getConversionFunnel();
  }

  @Get('performance-metrics')
  async getPerformanceMetrics() {
    return this.analyticsService.getPerformanceMetrics();
  }

  @Get('predictive-metrics')
  async getPredictiveMetrics() {
    return this.analyticsService.getPredictiveMetrics();
  }

  @Get('export')
  async exportAnalyticsData(@Res({ passthrough: true }) res: Response) {
    const csvData = await this.analyticsService.exportAnalyticsData();

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="analytics-report.csv"');

    return csvData;
  }

  // NEW COMPREHENSIVE ANALYTICS ENDPOINTS

  @Get('user-demographics')
  async getUserDemographics() {
    return this.analyticsService.getUserDemographics();
  }

  @Get('event-category-analytics')
  async getEventCategoryAnalytics() {
    return this.analyticsService.getEventCategoryAnalytics();
  }

  @Get('organizer-performance')
  async getOrganizerPerformance() {
    return this.analyticsService.getOrganizerPerformance();
  }

  @Get('time-based-analytics')
  async getTimeBasedAnalytics() {
    return this.analyticsService.getTimeBasedAnalytics();
  }

  @Get('geographic-analytics')
  async getGeographicAnalytics() {
    return this.analyticsService.getGeographicAnalytics();
  }

  @Get('engagement-metrics')
  async getEngagementMetrics() {
    return this.analyticsService.getEngagementMetrics();
  }

  @Get('churn-analysis')
  async getChurnAnalysis() {
    return this.analyticsService.getChurnAnalysis();
  }
}
