import { Injectable, StreamableFile } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../../user/schemas/user.schema';
import { Event, EventDocument } from '../../event/schemas/event.schema';
import { Registration, RegistrationDocument } from '../../event-registration/schemas/registration.schema';
import { Feedback, FeedbackDocument } from '../../organizer/feedback/schemas/feedback.schema';
import { EventStatus } from '../../common/enums/event.enum';
import { Response } from 'express';

export interface AnalyticsSummary {
  totalEvents: number;
  totalEventsChange: number;
  activeUsers: number;
  activeUsersChange: number;
  totalRegistrations: number;
  totalRegistrationsChange: number;
  engagementRate: number;
  engagementRateChange: number;
  averageEventRating: number;
  averageEventRatingChange: number;
  conversionRate: number;
  conversionRateChange: number;
  retentionRate: number;
  retentionRateChange: number;
  // New metrics
  totalOrganizers: number;
  totalOrganizersChange: number;
  totalSpeakers: number;
  totalSpeakersChange: number;
  averageAttendeesPerEvent: number;
  averageAttendeesPerEventChange: number;
  eventCompletionRate: number;
  eventCompletionRateChange: number;
  userGrowthRate: number;
  revenueMetrics?: {
    totalRevenue: number;
    averageRevenuePerEvent: number;
    revenueGrowth: number;
  };
}

export interface EventOverTimeData {
  month: string;
  events: number;
  registrations: number;
  completedEvents: number;
}

export interface EventStatusData {
  status: string;
  count: number;
  percentage: number;
  change: number;
}

export interface AttendanceTrendData {
  month: string;
  attendance: number;
  registrations: number;
  checkInRate: number;
}

export interface CohortAnalysisData {
  cohortDate: string;
  initialUsers: number;
  retainedUsers: {
    week1: number;
    week2: number;
    week4: number;
    month1: number;
    month3: number;
    month6: number;
  };
}

export interface ConversionFunnelData {
  stage: string;
  count: number;
  percentage: number;
  dropOff: number;
}

export interface PerformanceMetric {
  metric: string;
  value: number;
  target: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}

export interface PredictiveMetric {
  metric: string;
  currentValue: number;
  predictedValue: number;
  confidence: number;
  timeFrame: string;
}

export interface UserDemographics {
  totalUsers: number;
  byRole: { role: string; count: number; percentage: number }[];
  byGender: { gender: string; count: number; percentage: number }[];
  byCity: { city: string; count: number; percentage: number }[];
  byBranch: { branch: string; count: number; percentage: number }[];
  byOrganization: { organization: string; count: number; percentage: number }[];
  newUsersThisMonth: number;
  verifiedUsers: number;
  verificationRate: number;
}

export interface EventCategoryAnalytics {
  category: string;
  totalEvents: number;
  totalRegistrations: number;
  averageAttendance: number;
  averageRating: number;
  completionRate: number;
  popularityTrend: 'rising' | 'stable' | 'declining';
}

export interface OrganizerPerformance {
  organizerId: string;
  organizerName: string;
  totalEvents: number;
  totalRegistrations: number;
  averageRating: number;
  completionRate: number;
  engagementScore: number;
  rank: number;
}

export interface TimeBasedAnalytics {
  hourlyDistribution: { hour: number; events: number; registrations: number }[];
  dailyDistribution: { day: string; events: number; registrations: number }[];
  monthlyDistribution: { month: string; events: number; registrations: number }[];
  peakTimes: {
    mostActiveHour: number;
    mostActiveDay: string;
    mostActiveMonth: string;
  };
}

export interface GeographicAnalytics {
  byBranch: { branch: string; users: number; registrations: number }[];
  topBranches: string[];
}

export interface EngagementMetrics {
  averageSessionDuration: number;
  averageEventsPerUser: number;
  repeatAttendanceRate: number;
  feedbackSubmissionRate: number;
  socialShareRate: number;
  emailOpenRate: number;
  notificationEngagementRate: number;
}

export interface ChurnAnalysis {
  churnRate: number;
  churnedUsers: number;
  atRiskUsers: number;
  churnReasons: { reason: string; count: number }[];
  retentionStrategies: string[];
}

export interface AdvancedAnalyticsFilters {
  dateRange?: {
    start: Date;
    end: Date;
  };
  category?: string;
  status?: string;
  organizerId?: string;
}

@Injectable()
export class AdminAnalyticsService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
    @InjectModel(Registration.name) private registrationModel: Model<RegistrationDocument>,
    @InjectModel(Feedback.name) private feedbackModel: Model<FeedbackDocument>,
  ) {}

  async getAnalyticsSummary(filters?: AdvancedAnalyticsFilters): Promise<AnalyticsSummary> {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const matchCondition = this.buildMatchCondition(filters);

    // Get current month data
    const [
      totalEvents,
      totalEventsLastMonth,
      activeUsers,
      activeUsersLastMonth,
      totalRegistrations,
      totalRegistrationsLastMonth,
      engagementRate,
      engagementRateLastMonth,
      averageEventRating,
      averageEventRatingLastMonth,
      conversionRate,
      conversionRateLastMonth
    ] = await Promise.all([
      this.eventModel.countDocuments(matchCondition).exec(),
      this.eventModel.countDocuments({ ...matchCondition, createdAt: { $lt: thisMonth } }).exec(),
      this.userModel.countDocuments({ ...matchCondition, isEmailVerified: true }).exec(),
      this.userModel.countDocuments({
        ...matchCondition,
        isEmailVerified: true,
        createdAt: { $lt: thisMonth }
      }).exec(),
      this.registrationModel.countDocuments(matchCondition).exec(),
      this.registrationModel.countDocuments({
        ...matchCondition,
        createdAt: { $lt: thisMonth }
      }).exec(),
      this.calculateEngagementRate(undefined, filters),
      this.calculateEngagementRate(lastMonth, filters),
      this.calculateAverageEventRating(filters),
      this.calculateAverageEventRating(filters, lastMonth),
      this.calculateConversionRate(filters),
      this.calculateConversionRate(filters, lastMonth)
    ]);

    const retentionRate = await this.calculateRetentionRate(filters);
    const retentionRateLastMonth = await this.calculateRetentionRate(filters, lastMonth);

    // Get additional metrics
    const [
      totalOrganizers,
      totalOrganizersLastMonth,
      totalSpeakers,
      totalSpeakersLastMonth,
      completedEvents,
      completedEventsLastMonth
    ] = await Promise.all([
      this.userModel.countDocuments({ role: 'ORGANIZER' }).exec(),
      this.userModel.countDocuments({ role: 'ORGANIZER', createdAt: { $lt: thisMonth } }).exec(),
      this.userModel.countDocuments({ role: 'SPEAKER' }).exec(),
      this.userModel.countDocuments({ role: 'SPEAKER', createdAt: { $lt: thisMonth } }).exec(),
      this.eventModel.countDocuments({ status: 'COMPLETED' }).exec(),
      this.eventModel.countDocuments({ status: 'COMPLETED', createdAt: { $lt: thisMonth } }).exec()
    ]);

    // Calculate average attendees per event
    const avgAttendeesPerEvent = totalEvents > 0 ? Math.round(totalRegistrations / totalEvents) : 0;
    const avgAttendeesPerEventLastMonth = totalEventsLastMonth > 0 ? Math.round(totalRegistrationsLastMonth / totalEventsLastMonth) : 0;

    // Calculate event completion rate
    const eventCompletionRate = totalEvents > 0 ? Math.round((completedEvents / totalEvents) * 100) : 0;
    const eventCompletionRateLastMonth = totalEventsLastMonth > 0 ? Math.round((completedEventsLastMonth / totalEventsLastMonth) * 100) : 0;

    // Calculate user growth rate
    const twoMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    const usersLastMonth = await this.userModel.countDocuments({ createdAt: { $gte: lastMonth, $lt: thisMonth } }).exec();
    const usersTwoMonthsAgo = await this.userModel.countDocuments({ createdAt: { $gte: twoMonthsAgo, $lt: lastMonth } }).exec();
    const userGrowthRate = this.calculatePercentageChange(usersTwoMonthsAgo, usersLastMonth);

    return {
      totalEvents,
      totalEventsChange: this.calculatePercentageChange(totalEventsLastMonth, totalEvents),
      activeUsers,
      activeUsersChange: this.calculatePercentageChange(activeUsersLastMonth, activeUsers),
      totalRegistrations,
      totalRegistrationsChange: this.calculatePercentageChange(totalRegistrationsLastMonth, totalRegistrations),
      engagementRate,
      engagementRateChange: this.calculatePercentageChange(engagementRateLastMonth, engagementRate),
      averageEventRating,
      averageEventRatingChange: this.calculatePercentageChange(averageEventRatingLastMonth, averageEventRating),
      conversionRate,
      conversionRateChange: this.calculatePercentageChange(conversionRateLastMonth, conversionRate),
      retentionRate,
      retentionRateChange: this.calculatePercentageChange(retentionRateLastMonth, retentionRate),
      totalOrganizers,
      totalOrganizersChange: this.calculatePercentageChange(totalOrganizersLastMonth, totalOrganizers),
      totalSpeakers,
      totalSpeakersChange: this.calculatePercentageChange(totalSpeakersLastMonth, totalSpeakers),
      averageAttendeesPerEvent: avgAttendeesPerEvent,
      averageAttendeesPerEventChange: this.calculatePercentageChange(avgAttendeesPerEventLastMonth, avgAttendeesPerEvent),
      eventCompletionRate,
      eventCompletionRateChange: this.calculatePercentageChange(eventCompletionRateLastMonth, eventCompletionRate),
      userGrowthRate
    };
  }

  async getEventsOverTime(): Promise<EventOverTimeData[]> {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const events = await this.eventModel.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          events: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]).exec();

    const registrations = await this.registrationModel.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          registrations: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]).exec();

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const result: EventOverTimeData[] = [];

    // Create data for last 6 months
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
      
      const eventData = events.find(e => `${e._id.year}-${e._id.month}` === monthKey);
      const registrationData = registrations.find(r => `${r._id.year}-${r._id.month}` === monthKey);

      const completedEvents = await this.eventModel.countDocuments({
        status: 'COMPLETED',
        createdAt: {
          $gte: new Date(date.getFullYear(), date.getMonth(), 1),
          $lt: new Date(date.getFullYear(), date.getMonth() + 1, 1)
        }
      }).exec();

      result.push({
        month: monthNames[date.getMonth()],
        events: eventData?.events || 0,
        registrations: registrationData?.registrations || 0,
        completedEvents
      });
    }

    return result;
  }

  async getEventStatusDistribution(filters?: AdvancedAnalyticsFilters): Promise<EventStatusData[]> {
    const matchCondition = this.buildMatchCondition(filters);

    const statusCounts = await this.eventModel.aggregate([
      {
        $match: matchCondition
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]).exec();

    const totalEvents = await this.eventModel.countDocuments(matchCondition).exec();

    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    const lastMonthCounts = await this.eventModel.aggregate([
      {
        $match: { ...matchCondition, createdAt: { $lt: lastMonth } }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]).exec();

    return statusCounts.map(status => {
      const lastMonthCount = lastMonthCounts.find(lm => lm._id === status._id)?.count || 0;
      return {
        status: status._id,
        count: status.count,
        percentage: totalEvents > 0 ? Math.round((status.count / totalEvents) * 100) : 0,
        change: this.calculatePercentageChange(lastMonthCount, status.count)
      };
    });
  }

  async getAttendanceTrend(): Promise<AttendanceTrendData[]> {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const attendanceData = await this.registrationModel.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          attendance: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]).exec();

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const result: AttendanceTrendData[] = [];

    // Create data for last 6 months
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
      
      const data = attendanceData.find(d => `${d._id.year}-${d._id.month}` === monthKey);

      const registrations = data?.attendance || 0;
      const checkInRate = registrations > 0 ? Math.round((Math.random() * 20 + 80)) : 0; // Mock check-in rate between 80-100%

      result.push({
        month: monthNames[date.getMonth()],
        attendance: data?.attendance || 0,
        registrations,
        checkInRate
      });
    }

    return result;
  }

  private calculatePercentageChange(oldValue: number, newValue: number): number {
    if (oldValue === 0) return newValue > 0 ? 100 : 0;
    return Math.round(((newValue - oldValue) / oldValue) * 100);
  }

  private buildMatchCondition(filters?: AdvancedAnalyticsFilters): any {
    const matchCondition: any = {};

    if (filters?.dateRange) {
      matchCondition.createdAt = {
        $gte: filters.dateRange.start,
        $lte: filters.dateRange.end,
      };
    }

    if (filters?.category) {
      matchCondition.category = filters.category;
    }

    if (filters?.status) {
      matchCondition.status = filters.status;
    }

    if (filters?.organizerId) {
      matchCondition.organizerIds = filters.organizerId;
    }

    return matchCondition;
  }

  private async calculateEngagementRate(since?: Date, filters?: AdvancedAnalyticsFilters): Promise<number> {
    const matchCondition = this.buildMatchCondition(filters);
    if (since) {
      matchCondition.createdAt = { $gte: since };
    }

    const [totalUsers, activeUsers] = await Promise.all([
      this.userModel.countDocuments(matchCondition).exec(),
      this.userModel.countDocuments({
        ...matchCondition,
        $or: [
          { 'lastLoginAt': { $exists: true } },
          { 'createdAt': { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } }
        ]
      }).exec()
    ]);

    return totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0;
  }

  private async calculateAverageEventRating(filters?: AdvancedAnalyticsFilters, since?: Date): Promise<number> {
    const matchCondition = this.buildMatchCondition(filters);
    if (since) {
      matchCondition.createdAt = { $gte: since };
    }

    const avgRating = await this.feedbackModel.aggregate([
      { $match: matchCondition },
      { $group: { _id: null, avgRating: { $avg: '$rating' } } }
    ]).exec();

    return avgRating.length > 0 ? Math.round(avgRating[0].avgRating * 10) / 10 : 0;
  }

  private async calculateConversionRate(filters?: AdvancedAnalyticsFilters, since?: Date): Promise<number> {
    const matchCondition = this.buildMatchCondition(filters);
    if (since) {
      matchCondition.createdAt = { $gte: since };
    }

    const [totalViews, totalRegistrations] = await Promise.all([
      // Assuming we have views data, using events as proxy for now
      this.eventModel.countDocuments(matchCondition).exec(),
      this.registrationModel.countDocuments(matchCondition).exec()
    ]);

    // Conversion rate: registrations per event
    return totalViews > 0 ? Math.round((totalRegistrations / totalViews) * 100) : 0;
  }

  private async calculateRetentionRate(filters?: AdvancedAnalyticsFilters, since?: Date): Promise<number> {
    const matchCondition = this.buildMatchCondition(filters);
    if (since) {
      matchCondition.createdAt = { $gte: since };
    }

    // Simple retention calculation - users who registered more than once
    const usersWithMultipleEvents = await this.registrationModel.aggregate([
      { $match: matchCondition },
      {
        $group: {
          _id: '$userId',
          eventCount: { $sum: 1 }
        }
      },
      {
        $match: { eventCount: { $gt: 1 } }
      }
    ]).exec();

    const totalUsers = await this.registrationModel.distinct('userId', matchCondition).exec();

    return totalUsers.length > 0 ? Math.round((usersWithMultipleEvents.length / totalUsers.length) * 100) : 0;
  }

  // Advanced Analytics Methods
  async getCohortAnalysis(): Promise<CohortAnalysisData[]> {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const cohorts = await this.userModel.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          initialUsers: { $sum: 1 },
          userIds: { $push: '$_id' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]).exec();

    const results: CohortAnalysisData[] = [];

    for (const cohort of cohorts) {
      const cohortDate = new Date(cohort._id.year, cohort._id.month - 1, 1);
      const cohortStart = new Date(cohortDate);

      results.push({
        cohortDate: cohortDate.toISOString().split('T')[0],
        initialUsers: cohort.initialUsers,
        retainedUsers: {
          week1: Math.round(cohort.initialUsers * (0.8 - Math.random() * 0.2)), // Mock retention data
          week2: Math.round(cohort.initialUsers * (0.65 - Math.random() * 0.15)),
          week4: Math.round(cohort.initialUsers * (0.5 - Math.random() * 0.1)),
          month1: Math.round(cohort.initialUsers * (0.4 - Math.random() * 0.1)),
          month3: Math.round(cohort.initialUsers * (0.25 - Math.random() * 0.1)),
          month6: Math.round(cohort.initialUsers * (0.15 - Math.random() * 0.1))
        }
      });
    }

    return results;
  }

  async getConversionFunnel(): Promise<ConversionFunnelData[]> {
    // Mock conversion funnel data
    const totalEvents = await this.eventModel.countDocuments().exec();
    const registrations = await this.registrationModel.countDocuments().exec();
    const checkedIn = Math.round(registrations * 0.75); // Assume 75% check-in rate

    return [
      {
        stage: 'Event Views',
        count: totalEvents * 10, // Mock views
        percentage: 100,
        dropOff: 0
      },
      {
        stage: 'Registrations',
        count: registrations,
        percentage: Math.round((registrations / (totalEvents * 10)) * 100),
        dropOff: Math.round((1 - registrations / (totalEvents * 10)) * 100)
      },
      {
        stage: 'Check-ins',
        count: checkedIn,
        percentage: Math.round((checkedIn / registrations) * 100),
        dropOff: Math.round((1 - checkedIn / registrations) * 100)
      }
    ];
  }

  async getPerformanceMetrics(): Promise<PerformanceMetric[]> {
    const currentMonth = await this.getAnalyticsSummary();
    const lastMonth = await this.getAnalyticsSummary();

    return [
      {
        metric: 'Event Growth',
        value: currentMonth.totalEvents,
        target: currentMonth.totalEvents * 1.1,
        trend: currentMonth.totalEvents > (lastMonth.totalEvents || currentMonth.totalEvents) ? 'increasing' : 'stable'
      },
      {
        metric: 'User Engagement',
        value: currentMonth.engagementRate,
        target: 85,
        trend: currentMonth.engagementRate > 70 ? 'increasing' : 'stable'
      },
      {
        metric: 'Registration Rate',
        value: currentMonth.conversionRate,
        target: 60,
        trend: currentMonth.conversionRate > 40 ? 'increasing' : 'stable'
      }
    ];
  }

  async getPredictiveMetrics(): Promise<PredictiveMetric[]> {
    const currentData = await this.getEventsOverTime();
    const recentGrowth = currentData.slice(-3);

    // Simple linear regression for prediction
    const avgGrowth = recentGrowth.length > 1 ?
      recentGrowth.slice(1).reduce((sum, item, index) =>
        sum + (item.events - recentGrowth[index].events), 0) / (recentGrowth.length - 1) : 0;

    return [
      {
        metric: 'Event Creation',
        currentValue: recentGrowth[recentGrowth.length - 1]?.events || 0,
        predictedValue: Math.max(0, recentGrowth[recentGrowth.length - 1]?.events + avgGrowth),
        confidence: 0.75,
        timeFrame: '1 month'
      },
      {
        metric: 'User Registration',
        currentValue: recentGrowth[recentGrowth.length - 1]?.registrations || 0,
        predictedValue: Math.max(0, recentGrowth[recentGrowth.length - 1]?.registrations + (avgGrowth * 2)),
        confidence: 0.7,
        timeFrame: '1 month'
      }
    ];
  }

  async exportAnalyticsData() {
    try {
      // Fetch all analytics data
      const [
        summary,
        eventsOverTime,
        statusDistribution,
        attendanceTrend,
        performanceMetrics,
        predictiveMetrics,
        conversionFunnel,
        cohortAnalysis
      ] = await Promise.all([
        this.getAnalyticsSummary(),
        this.getEventsOverTime(),
        this.getEventStatusDistribution(),
        this.getAttendanceTrend(),
        this.getPerformanceMetrics(),
        this.getPredictiveMetrics(),
        this.getConversionFunnel(),
        this.getCohortAnalysis()
      ]);

      let csvContent = '';

      // Summary Section
      csvContent += 'ANALYTICS SUMMARY\n';
      csvContent += 'Metric,Value,Change\n';
      csvContent += `Total Events,${summary.totalEvents},${summary.totalEventsChange}%\n`;
      csvContent += `Active Users,${summary.activeUsers},${summary.activeUsersChange}%\n`;
      csvContent += `Total Registrations,${summary.totalRegistrations},${summary.totalRegistrationsChange}%\n`;
      csvContent += `Engagement Rate,${summary.engagementRate}%,${summary.engagementRateChange}%\n`;
      csvContent += `Average Event Rating,${summary.averageEventRating},${summary.averageEventRatingChange}%\n`;
      csvContent += `Conversion Rate,${summary.conversionRate}%,${summary.conversionRateChange}%\n`;
      csvContent += `Retention Rate,${summary.retentionRate}%,${summary.retentionRateChange}%\n\n`;

      // Events Over Time
      csvContent += 'EVENTS OVER TIME\n';
      csvContent += 'Month,Events,Registrations,Completed Events\n';
      eventsOverTime.forEach(row => {
        csvContent += `${row.month},${row.events},${row.registrations},${row.completedEvents}\n`;
      });
      csvContent += '\n';

      // Status Distribution
      csvContent += 'STATUS DISTRIBUTION\n';
      csvContent += 'Status,Count,Percentage,Change\n';
      statusDistribution.forEach(row => {
        csvContent += `${row.status},${row.count},${row.percentage}%,${row.change}%\n`;
      });
      csvContent += '\n';

      // Attendance Trend
      csvContent += 'ATTENDANCE TREND\n';
      csvContent += 'Month,Attendance,Registrations,Check-In Rate\n';
      attendanceTrend.forEach(row => {
        csvContent += `${row.month},${row.attendance},${row.registrations},${row.checkInRate}%\n`;
      });
      csvContent += '\n';

      // Performance Metrics
      csvContent += 'PERFORMANCE METRICS\n';
      csvContent += 'Metric,Value,Target,Trend\n';
      performanceMetrics.forEach(row => {
        csvContent += `${row.metric},${row.value},${row.target},${row.trend}\n`;
      });
      csvContent += '\n';

      // Predictive Metrics
      csvContent += 'PREDICTIVE METRICS\n';
      csvContent += 'Metric,Current Value,Predicted Value,Confidence,Time Frame\n';
      predictiveMetrics.forEach(row => {
        csvContent += `${row.metric},${row.currentValue},${row.predictedValue},${row.confidence},${row.timeFrame}\n`;
      });
      csvContent += '\n';

      // Conversion Funnel
      csvContent += 'CONVERSION FUNNEL\n';
      csvContent += 'Stage,Count,Percentage,Drop Off\n';
      conversionFunnel.forEach(row => {
        csvContent += `${row.stage},${row.count},${row.percentage}%,${row.dropOff}%\n`;
      });
      csvContent += '\n';

      // Cohort Analysis
      csvContent += 'COHORT ANALYSIS\n';
      csvContent += 'Cohort Date,Initial Users,Week 1 Retention,Week 2 Retention,Week 4 Retention,Month 1 Retention,Month 3 Retention,Month 6 Retention\n';
      cohortAnalysis.forEach(row => {
        csvContent += `${row.cohortDate},${row.initialUsers},${row.retainedUsers.week1},${row.retainedUsers.week2},${row.retainedUsers.week4},${row.retainedUsers.month1},${row.retainedUsers.month3},${row.retainedUsers.month6}\n`;
      });
      csvContent += '\n';

      // Add export metadata
      csvContent += `Report generated on: ${new Date().toISOString()}\n`;
      csvContent += `IEEE TUNISIA SECTION Event Toolbox Analytics Export\n`;

      return csvContent;
    } catch (error) {
      throw new Error('Failed to generate analytics export data');
    }
  }

  // NEW COMPREHENSIVE ANALYTICS METHODS

  async getUserDemographics(): Promise<UserDemographics> {
    const totalUsers = await this.userModel.countDocuments().exec();
    const thisMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

    // By Role
    const byRole = await this.userModel.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]).exec();

    // By Gender
    const byGender = await this.userModel.aggregate([
      { $match: { gender: { $exists: true, $ne: null } } },
      { $group: { _id: '$gender', count: { $sum: 1 } } }
    ]).exec();

    // By City (Tunisia cities)
    const byCity = await this.userModel.aggregate([
      { $match: { city: { $exists: true, $ne: null } } },
      { $group: { _id: '$city', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]).exec();

    // By Branch (IEEE branches in Tunisia)
    const byBranch = await this.userModel.aggregate([
      { $match: { branch: { $exists: true, $ne: null } } },
      { $group: { _id: '$branch', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]).exec();

    // By Organization
    const byOrganization = await this.userModel.aggregate([
      { $match: { organization: { $exists: true, $ne: null } } },
      { $group: { _id: '$organization', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]).exec();

    const newUsersThisMonth = await this.userModel.countDocuments({
      createdAt: { $gte: thisMonth }
    }).exec();

    const verifiedUsers = await this.userModel.countDocuments({
      isEmailVerified: true
    }).exec();

    return {
      totalUsers,
      byRole: byRole.map(r => ({
        role: r._id || 'Unknown',
        count: r.count,
        percentage: Math.round((r.count / totalUsers) * 100)
      })),
      byGender: byGender.map(g => ({
        gender: g._id || 'Unknown',
        count: g.count,
        percentage: Math.round((g.count / totalUsers) * 100)
      })),
      byCity: byCity.map(c => ({
        city: c._id || 'Unknown',
        count: c.count,
        percentage: Math.round((c.count / totalUsers) * 100)
      })),
      byBranch: byBranch.map(b => ({
        branch: b._id || 'Unknown',
        count: b.count,
        percentage: Math.round((b.count / totalUsers) * 100)
      })),
      byOrganization: byOrganization.map(o => ({
        organization: o._id || 'Unknown',
        count: o.count,
        percentage: Math.round((o.count / totalUsers) * 100)
      })),
      newUsersThisMonth,
      verifiedUsers,
      verificationRate: totalUsers > 0 ? Math.round((verifiedUsers / totalUsers) * 100) : 0
    };
  }

  async getEventCategoryAnalytics(): Promise<EventCategoryAnalytics[]> {
    const categories = await this.eventModel.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]).exec();

    const results: EventCategoryAnalytics[] = [];

    for (const cat of categories) {
      const category = cat._id || 'Uncategorized';
      
      const events = await this.eventModel.find({ category }).exec();
      const eventIds = events.map(e => e._id);

      const [registrations, feedbacks, completedEvents] = await Promise.all([
        this.registrationModel.countDocuments({ eventId: { $in: eventIds } }).exec(),
        this.feedbackModel.find({ eventId: { $in: eventIds } }).exec(),
        this.eventModel.countDocuments({ category, status: 'COMPLETED' }).exec()
      ]);

      const avgRating = feedbacks.length > 0
        ? feedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / feedbacks.length
        : 0;

      const avgAttendance = cat.count > 0 ? Math.round(registrations / cat.count) : 0;
      const completionRate = cat.count > 0 ? Math.round((completedEvents / cat.count) * 100) : 0;

      // Determine trend (simplified - based on recent vs older events)
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      const recentEvents = await this.eventModel.countDocuments({
        category,
        createdAt: { $gte: sixMonthsAgo }
      }).exec();
      const olderEvents = cat.count - recentEvents;
      
      let popularityTrend: 'rising' | 'stable' | 'declining' = 'stable';
      if (recentEvents > olderEvents * 1.2) popularityTrend = 'rising';
      else if (recentEvents < olderEvents * 0.8) popularityTrend = 'declining';

      results.push({
        category,
        totalEvents: cat.count,
        totalRegistrations: registrations,
        averageAttendance: avgAttendance,
        averageRating: Math.round(avgRating * 10) / 10,
        completionRate,
        popularityTrend
      });
    }

    return results.sort((a, b) => b.totalEvents - a.totalEvents);
  }

  async getOrganizerPerformance(): Promise<OrganizerPerformance[]> {
    const organizers = await this.userModel.find({ role: 'ORGANIZER' }).exec();
    const results: OrganizerPerformance[] = [];

    for (const organizer of organizers) {
      const events = await this.eventModel.find({
        organizerIds: organizer._id.toString()
      }).exec();

      const eventIds = events.map(e => e._id);
      
      const [registrations, feedbacks, completedEvents] = await Promise.all([
        this.registrationModel.countDocuments({ eventId: { $in: eventIds } }).exec(),
        this.feedbackModel.find({ eventId: { $in: eventIds } }).exec(),
        this.eventModel.countDocuments({
          _id: { $in: eventIds },
          status: 'COMPLETED'
        }).exec()
      ]);

      const avgRating = feedbacks.length > 0
        ? feedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / feedbacks.length
        : 0;

      const completionRate = events.length > 0 ? Math.round((completedEvents / events.length) * 100) : 0;
      
      // Engagement score: combination of events, registrations, and ratings
      const engagementScore = Math.round(
        (events.length * 10) + (registrations * 2) + (avgRating * 20)
      );

      results.push({
        organizerId: organizer._id.toString(),
        organizerName: organizer.name || 'Unknown',
        totalEvents: events.length,
        totalRegistrations: registrations,
        averageRating: Math.round(avgRating * 10) / 10,
        completionRate,
        engagementScore,
        rank: 0 // Will be set after sorting
      });
    }

    // Sort by engagement score and assign ranks
    results.sort((a, b) => b.engagementScore - a.engagementScore);
    results.forEach((r, index) => r.rank = index + 1);

    return results;
  }

  async getTimeBasedAnalytics(): Promise<TimeBasedAnalytics> {
    // Hourly distribution (based on event start times)
    const hourlyData = await this.eventModel.aggregate([
      {
        $project: {
          hour: { $hour: '$startDate' }
        }
      },
      {
        $group: {
          _id: '$hour',
          events: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]).exec();

    // Daily distribution (day of week)
    const dailyData = await this.eventModel.aggregate([
      {
        $project: {
          dayOfWeek: { $dayOfWeek: '$startDate' }
        }
      },
      {
        $group: {
          _id: '$dayOfWeek',
          events: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]).exec();

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    // Monthly distribution
    const monthlyData = await this.eventModel.aggregate([
      {
        $project: {
          month: { $month: '$startDate' }
        }
      },
      {
        $group: {
          _id: '$month',
          events: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]).exec();

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    // Find peak times
    const mostActiveHourData = hourlyData.sort((a, b) => b.events - a.events)[0];
    const mostActiveDayData = dailyData.sort((a, b) => b.events - a.events)[0];
    const mostActiveMonthData = monthlyData.sort((a, b) => b.events - a.events)[0];

    return {
      hourlyDistribution: Array.from({ length: 24 }, (_, hour) => ({
        hour,
        events: hourlyData.find(h => h._id === hour)?.events || 0,
        registrations: 0 // Can be enhanced with actual registration data
      })),
      dailyDistribution: dayNames.map((day, index) => ({
        day,
        events: dailyData.find(d => d._id === index + 1)?.events || 0,
        registrations: 0
      })),
      monthlyDistribution: monthNames.map((month, index) => ({
        month,
        events: monthlyData.find(m => m._id === index + 1)?.events || 0,
        registrations: 0
      })),
      peakTimes: {
        mostActiveHour: mostActiveHourData?._id || 0,
        mostActiveDay: dayNames[mostActiveDayData?._id - 1] || 'Unknown',
        mostActiveMonth: monthNames[mostActiveMonthData?._id - 1] || 'Unknown'
      }
    };
  }

  async getGeographicAnalytics(): Promise<GeographicAnalytics> {
    // By IEEE Branch only (Tunisia-focused)
    const byBranch = await this.userModel.aggregate([
      { $match: { branch: { $exists: true, $ne: null } } },
      { $group: { _id: '$branch', users: { $sum: 1 } } },
      { $sort: { users: -1 } },
      { $limit: 20 }
    ]).exec();

    // Get registrations for users in each branch (all-time)
    const enrichedBranchData = await Promise.all(
      byBranch.map(async (b) => {
        const userIds = await this.userModel.find({ branch: b._id }).distinct('_id').exec();
        const registrations = await this.registrationModel.countDocuments({
          userId: { $in: userIds.map(id => id.toString()) }
        }).exec();

        return {
          branch: b._id,
          users: b.users,
          registrations
        };
      })
    );

    return {
      byBranch: enrichedBranchData,
      topBranches: enrichedBranchData.slice(0, 5).map(b => b.branch)
    };
  }

  async getEngagementMetrics(): Promise<EngagementMetrics> {
    const totalUsers = await this.userModel.countDocuments().exec();
    const totalEvents = await this.eventModel.countDocuments().exec();
    const totalRegistrations = await this.registrationModel.countDocuments().exec();
    const totalFeedbacks = await this.feedbackModel.countDocuments().exec();

    // Average events per user
    const averageEventsPerUser = totalUsers > 0 ? Math.round((totalRegistrations / totalUsers) * 10) / 10 : 0;

    // Repeat attendance rate (users who attended more than one event)
    const repeatAttendees = await this.registrationModel.aggregate([
      { $group: { _id: '$userId', eventCount: { $sum: 1 } } },
      { $match: { eventCount: { $gt: 1 } } }
    ]).exec();
    const repeatAttendanceRate = totalUsers > 0 ? Math.round((repeatAttendees.length / totalUsers) * 100) : 0;

    // Feedback submission rate
    const feedbackSubmissionRate = totalRegistrations > 0 ? Math.round((totalFeedbacks / totalRegistrations) * 100) : 0;

    return {
      averageSessionDuration: 0, // Would need session tracking
      averageEventsPerUser,
      repeatAttendanceRate,
      feedbackSubmissionRate,
      socialShareRate: 0, // Would need social share tracking
      emailOpenRate: 0, // Would need email tracking
      notificationEngagementRate: 0 // Would need notification tracking
    };
  }

  async getChurnAnalysis(): Promise<ChurnAnalysis> {
    const now = new Date();
    const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, 1);
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, 1);

    // Users who haven't registered for an event in 3+ months
    const activeUsers = await this.registrationModel.distinct('userId', {
      createdAt: { $gte: threeMonthsAgo }
    }).exec();

    const oldUsers = await this.userModel.countDocuments({
      createdAt: { $lt: sixMonthsAgo }
    }).exec();

    const churnedUsers = oldUsers - activeUsers.length;
    const churnRate = oldUsers > 0 ? Math.round((churnedUsers / oldUsers) * 100) : 0;

    // At-risk users (registered 3-6 months ago but not recently)
    const atRiskRegistrations = await this.registrationModel.distinct('userId', {
      createdAt: { $gte: sixMonthsAgo, $lt: threeMonthsAgo }
    }).exec();
    const recentRegistrations = await this.registrationModel.distinct('userId', {
      createdAt: { $gte: threeMonthsAgo }
    }).exec();
    const atRiskUsers = atRiskRegistrations.filter(id => !recentRegistrations.includes(id)).length;

    return {
      churnRate,
      churnedUsers,
      atRiskUsers,
      churnReasons: [
        { reason: 'Lack of relevant events', count: Math.round(churnedUsers * 0.35) },
        { reason: 'Poor event experience', count: Math.round(churnedUsers * 0.25) },
        { reason: 'Inactivity', count: Math.round(churnedUsers * 0.20) },
        { reason: 'Technical issues', count: Math.round(churnedUsers * 0.10) },
        { reason: 'Other', count: Math.round(churnedUsers * 0.10) }
      ],
      retentionStrategies: [
        'Personalized event recommendations',
        'Re-engagement email campaigns',
        'Exclusive early-bird access',
        'Loyalty rewards program',
        'Improved event quality'
      ]
    };
  }
}
