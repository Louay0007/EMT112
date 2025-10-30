export type Id = string;

export type AdminUser = {
	_id: string;
	email: string;
	name: string;
	role: 'ADMIN' | 'ORGANIZER' | 'SPEAKER' | 'USER';
	isEmailVerified?: boolean;
	createdAt?: string;
	updatedAt?: string;
	// Legacy field for backward compatibility
	id?: string;
};

export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED';
export type EventCategory = 'CS' | 'RAS' | 'IAS' | 'WIE' | 'PES' | 'COMM';
export type EventType = 'CONGRESS' | 'CONFERENCE' | 'HACKATHON' | 'NORMAL' | 'ONLINE';

export type AdminSponsor = {
	name: string;
	tier: string;
	logoUrl?: string;
};

export type AdminEvent = {
  _id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  capacity?: number;
  status: string;
  category: string;
  type: string;
  eventTag?: string;
  bannerUrl?: string;
  logoUrl?: string;
  registrationLink?: string;
  facebookLink?: string;
  websiteLink?: string;
  // New fields aligned with event page
  programImageUrl?: string;
  priceAmount?: number;
  priceCurrency?: string;
  isFree?: boolean;
  rating?: number;
  reviews?: number;
  sponsors?: { name: string; tier: string; logoUrl?: string }[];
  speakers?: { name: string; photo?: string; title?: string; bio?: string }[];
  organizerIds: string[];
  registrationsCount: number;
  speakersCount: number;
  // Legacy field for backward compatibility
  id?: string;
};

// New Analytics Types matching our backend API
export type AnalyticsSummary = {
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
  totalOrganizers: number;
  totalOrganizersChange: number;
  totalSpeakers: number;
  totalSpeakersChange: number;
  averageAttendeesPerEvent: number;
  averageAttendeesPerEventChange: number;
  eventCompletionRate: number;
  eventCompletionRateChange: number;
  userGrowthRate: number;
};

export type UserDemographics = {
  totalUsers: number;
  byRole: { role: string; count: number; percentage: number }[];
  byGender: { gender: string; count: number; percentage: number }[];
  byCity: { city: string; count: number; percentage: number }[];
  byBranch: { branch: string; count: number; percentage: number }[];
  byOrganization: { organization: string; count: number; percentage: number }[];
  newUsersThisMonth: number;
  verifiedUsers: number;
  verificationRate: number;
};

export type EventCategoryAnalytics = {
  category: string;
  totalEvents: number;
  totalRegistrations: number;
  averageAttendance: number;
  averageRating: number;
  completionRate: number;
  popularityTrend: 'rising' | 'stable' | 'declining';
};

export type OrganizerPerformance = {
  organizerId: string;
  organizerName: string;
  totalEvents: number;
  totalRegistrations: number;
  averageRating: number;
  completionRate: number;
  engagementScore: number;
  rank: number;
};

export type GeographicAnalytics = {
  byBranch: { branch: string; users: number; registrations: number }[];
  topBranches: string[];
};

export type EngagementMetrics = {
  averageSessionDuration: number;
  averageEventsPerUser: number;
  repeatAttendanceRate: number;
  feedbackSubmissionRate: number;
  socialShareRate: number;
  emailOpenRate: number;
  notificationEngagementRate: number;
};

export type TimeBasedAnalytics = {
  hourlyDistribution: { hour: number; events: number; registrations: number }[];
  dailyDistribution: { day: string; events: number; registrations: number }[];
  monthlyDistribution: { month: string; events: number; registrations: number }[];
  peakTimes: {
    mostActiveHour: number;
    mostActiveDay: string;
    mostActiveMonth: string;
  };
};

export type CohortAnalysisData = {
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
};

export type ChurnAnalysis = {
  churnRate: number;
  churnedUsers: number;
  atRiskUsers: number;
  churnReasons: { reason: string; count: number }[];
  retentionStrategies: string[];
};

export type EventOverTimePoint = {
  month: string;
  events: number;
  registrations: number;
};

export type EventStatusPoint = {
  status: string;
  count: number;
  percentage: number;
};

export type AttendanceTrendPoint = {
  month: string;
  attendance: number;
  registrations: number;
};

export type ConversionFunnelData = {
  stage: string;
  count: number;
  percentage: number;
  dropOff: number;
};

export type PerformanceMetric = {
  metric: string;
  value: number;
  target: number;
  trend: 'increasing' | 'decreasing' | 'stable';
};

export type PredictiveMetric = {
  metric: string;
  currentValue: number;
  predictedValue: number;
  confidence: number;
  timeFrame: string;
};

// Legacy types for backward compatibility
export type AnalyticsStat = {
  title: string;
  value: number | string;
  change: string;
  trend: 'up' | 'down';
};

import api from '@/services/api';

export const adminApi = {
	// Users
	getUsers: async (): Promise<AdminUser[]> => {
		const { data } = await api.get<AdminUser[]>('/admin/users');
		return data || [];
	},
	
	createUser: async (data: { email: string; password: string; name: string; role: AdminUser['role'] }): Promise<AdminUser> => {
		const { data: responseData } = await api.post<AdminUser>('/admin/users', data);
		return responseData;
	},
	
	updateUser: async (id: Id, data: Partial<Omit<AdminUser, '_id'>>): Promise<AdminUser> => {
		const { data: responseData } = await api.put<AdminUser>(`/admin/users/${id}`, data);
		return responseData;
	},
	
	deleteUser: async (id: Id): Promise<void> => {
		const { data } = await api.delete<void>(`/admin/users/${id}`);
		return data;
	},

	// Events
	getEvents: async (): Promise<AdminEvent[]> => {
		const { data } = await api.get<AdminEvent[]>('/admin/events');
		return data || [];
	},
	
	createEvent: async (data: Omit<AdminEvent, '_id' | 'createdAt' | 'updatedAt' | 'slug' | 'registrationsCount' | 'speakersCount'>): Promise<AdminEvent> => {
		const { data: responseData } = await api.post<AdminEvent>('/admin/events', data);
		return responseData;
	},
	
	updateEvent: async (id: Id, data: Partial<Omit<AdminEvent, '_id' | 'slug' | 'registrationsCount' | 'speakerIds' | 'checkedIn' | 'createdAt' | 'updatedAt'>>): Promise<AdminEvent> => {
		const { data: responseData } = await api.put<AdminEvent>(`/admin/events/${id}`, data);
		return responseData;
	},
	
	deleteEvent: async (id: Id): Promise<void> => {
		const { data } = await api.delete<void>(`/admin/events/${id}`);
		return data;
	},
	
	confirmEvent: async (id: Id): Promise<AdminEvent> => {
		const { data } = await api.post<AdminEvent>(`/admin/events/${id}/confirm`);
		return data;
	},
	
	// Event Relations
	getEventOrganizers: async (id: Id): Promise<AdminUser[]> => {
		const { data } = await api.get<AdminUser[]>(`/admin/events/${id}/organizers`);
		return data;
	},
	
	addEventOrganizer: async (id: Id, userId: Id, role: string): Promise<void> => {
		const { data } = await api.post<void>(`/admin/events/${id}/organizers`, { userId, role });
		return data;
	},
	
	removeEventOrganizer: async (id: Id, userId: Id): Promise<void> => {
		const { data } = await api.delete<void>(`/admin/events/${id}/organizers/${userId}`);
		return data;
	},
	
	// Event Resources
	updateEventResources: async (id: Id, resources: Record<string, any>): Promise<AdminEvent> => {
		const { data } = await api.put<AdminEvent>(`/admin/events/${id}/resources`, { resources });
		return data;
	},
	
	updateEventAgenda: async (id: Id, agenda: Record<string, any>): Promise<AdminEvent> => {
		const { data } = await api.put<AdminEvent>(`/admin/events/${id}/agenda`, { agenda });
		return data;
	},
	
	updateEventPage: async (id: Id, pageContent: Record<string, any>, pageSettings: Record<string, any>): Promise<AdminEvent> => {
		const { data } = await api.put<AdminEvent>(`/admin/events/${id}/page`, { pageContent, pageSettings });
		return data;
	},

	// Organizers & Speakers
	getOrganizers: async (): Promise<AdminUser[]> => {
		const { data } = await api.get<AdminUser[]>('/admin/organizers');
		return data;
	},
	
	getSpeakers: async (): Promise<AdminUser[]> => {
		const { data } = await api.get<AdminUser[]>('/admin/speakers');
		return data;
	},

	// Analytics - Updated to use new endpoints
	getAnalyticsSummary: async (): Promise<AnalyticsSummary> => {
		const { data } = await api.get<AnalyticsSummary>('/admin/analytics/summary');
		return data;
	},
	
	getEventsOverTime: async (): Promise<EventOverTimePoint[]> => {
		const { data } = await api.get<EventOverTimePoint[]>('/admin/analytics/events-over-time');
		return data;
	},

	getEventStatusDistribution: async (): Promise<EventStatusPoint[]> => {
		const { data } = await api.get<EventStatusPoint[]>('/admin/analytics/event-status-distribution');
		return data;
	},

	getAttendanceTrend: async (): Promise<AttendanceTrendPoint[]> => {
		const { data } = await api.get<AttendanceTrendPoint[]>('/admin/analytics/attendance-trend');
		return data;
	},

	getConversionFunnel: async (): Promise<ConversionFunnelData[]> => {
		const { data } = await api.get<ConversionFunnelData[]>('/admin/analytics/conversion-funnel');
		return data;
	},

	getPerformanceMetrics: async (): Promise<PerformanceMetric[]> => {
		const { data } = await api.get<PerformanceMetric[]>('/admin/analytics/performance-metrics');
		return data;
	},

	getPredictiveMetrics: async (): Promise<PredictiveMetric[]> => {
		const { data } = await api.get<PredictiveMetric[]>('/admin/analytics/predictive-metrics');
		return data;
	},

	// NEW COMPREHENSIVE ANALYTICS ENDPOINTS
	getUserDemographics: async (): Promise<UserDemographics> => {
		const { data } = await api.get<UserDemographics>('/admin/analytics/user-demographics');
		return data;
	},

	getEventCategoryAnalytics: async (): Promise<EventCategoryAnalytics[]> => {
		const { data } = await api.get<EventCategoryAnalytics[]>('/admin/analytics/event-category-analytics');
		return data;
	},

	getOrganizerPerformance: async (): Promise<OrganizerPerformance[]> => {
		const { data } = await api.get<OrganizerPerformance[]>('/admin/analytics/organizer-performance');
		return data;
	},

	getGeographicAnalytics: async (): Promise<GeographicAnalytics> => {
		const { data} = await api.get<GeographicAnalytics>('/admin/analytics/geographic-analytics');
		return data;
	},

	getEngagementMetrics: async (): Promise<EngagementMetrics> => {
		const { data } = await api.get<EngagementMetrics>('/admin/analytics/engagement-metrics');
		return data;
	},

	getTimeBasedAnalytics: async (): Promise<TimeBasedAnalytics> => {
		const { data } = await api.get<TimeBasedAnalytics>('/admin/analytics/time-based-analytics');
		return data;
	},

	getCohortAnalysis: async (): Promise<CohortAnalysisData[]> => {
		const { data } = await api.get<CohortAnalysisData[]>('/admin/analytics/cohort-analysis');
		return data;
	},

	getChurnAnalysis: async (): Promise<ChurnAnalysis> => {
		const { data } = await api.get<ChurnAnalysis>('/admin/analytics/churn-analysis');
		return data;
	},

	// Export functionality
	exportAnalyticsData: async (format: 'csv' | 'pdf' | 'excel' = 'csv'): Promise<Blob> => {
		const { data } = await api.get('/admin/analytics/export', {
			params: { format },
			responseType: 'blob'
		});
		return data;
	},

  // Feed endpoints for public UI
  getFeedEvents: async (params?: { page?: number; pageSize?: number; search?: string; category?: string; type?: string; sortBy?: 'newest' | 'soonest' | 'popular' }): Promise<{ items: AdminEvent[]; page: number; pageSize: number; total: number; totalPages: number; }> => {
    const { data } = await api.get('/feed/events', { params });
    return data;
  },
  getFeedFilters: async (): Promise<{ categories: { category: string; _count: { _all: number } }[]; types: { type: string; _count: { _all: number } }[] }> => {
    const { data } = await api.get('/feed/filters');
    return data;
  },
};

export default adminApi;
