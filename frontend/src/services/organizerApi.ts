import api from './api';

// ===== TYPES =====
export interface OrganizerEvent {
  _id: string;
  slug: string; // SEO-friendly URL identifier
  title: string;
  description: string;
  date: string;
  location: string;
  locationLink?: string; // Google Maps URL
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
  agenda?: any[];
  tags?: string[]; // Added for event tags support
  organizerIds: string[];
  registrationsCount: number;
  speakersCount: number;
  // Legacy fields for backward compatibility
  id?: string;
}

export interface OrganizerProfile {
  _id: string;
  name: string;
  email: string;
  bio?: string;
  organization?: string;
  title?: string;
  photo?: string;
  logoUrl?: string;
  bannerUrl?: string;
  achievements?: string[];
  facebookLink?: string;
  instagramLink?: string;
  websiteLink?: string;
  location?: string;
  mobilePhone?: string;
  id?: string; // Legacy compatibility
}

export interface SpeakerRequest {
  _id: string;
  eventId: string;
  speakerId: string;
  status: string;
  createdAt: string;
  topic?: string;
  workshopDescription?: string;
  message?: string;
  proposedDate?: string;
  panelTitle?: string;
  expectedAudience?: number;
  speaker: {
    _id: string;
    name: string;
    email: string;
    photo?: string;
  };
  event: {
    _id: string;
    title: string;
    date: string;
  };
  id?: string; // Legacy compatibility
}

export interface Speaker {
  _id: string;
  name: string;
  email: string;
  bio?: string;
  title?: string;
  photo?: string;
  organization?: string;
  location?: string;
  rating?: number;
  isPremium?: boolean;
  expertise?: string[];
  _count: {
    speakerEvents: number;
  };
  id?: string; // Legacy compatibility
}

export interface EventRegistration {
  _id: string;
  eventId: string;
  userId: string;
  status: string;
  checkedIn: boolean;
  checkedInAt?: string;
  createdAt: string;
  // QR Code fields
  qrCheckinCode?: string;
  qrCodeGenerated?: boolean;
  qrCodeGeneratedAt?: string;
  qrCodeEmailSent?: boolean;
  qrCodeEmailSentAt?: string;
  user: {
    _id: string;
    name: string;
    email: string;
  };
  // Legacy fields for backward compatibility
  id?: string;
}

export interface AttendanceRecord {
  id: number;
  eventId: number;
  userId: number;
  checkInAt?: string;
  checkOutAt?: string;
  method: string;
}

export interface EnrollmentForm {
  id: number;
  eventId: number;
  fields: any[];
  paymentMethods: any[];
}

export interface Feedback {
  _id: string;
  id?: string; // Legacy compatibility
  eventId: string;
  userId: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

// Dashboard Analytics Types
export interface DashboardStats {
  totalEvents: number;
  totalEventsChange: number;
  speakerRequests: number;
  speakerRequestsChange: number;
  thisMonthEvents: number;
  thisMonthEventsChange: number;
  totalRegistrations: number;
  totalRegistrationsChange: number;
}

export interface RecentEvent {
  _id: string;
  title: string;
  date: string;
  status: string;
  location: string;
  registrationsCount: number;
  createdAt: string;
}

export interface OrganizerDashboard {
  stats: DashboardStats;
  recentEvents: RecentEvent[];
}

// Comprehensive Analytics Types
export interface AnalyticsKPI {
  totalEvents: number;
  totalEventsChange: number;
  totalAttendees: number;
  totalAttendeesChange: number;
  averageRating: number;
  averageRatingChange: number;
  checkInRate: number;
  checkInRateChange: number;
}

export interface EventStatusDistribution {
  status: string;
  count: number;
  percentage: number;
}

export interface MonthlyRegistrationTrend {
  month: string;
  registrations: number;
  attendees: number;
}

export interface AnalyticsOverview {
  kpis: AnalyticsKPI;
  eventStatusDistribution: EventStatusDistribution[];
  monthlyRegistrationTrends: MonthlyRegistrationTrend[];
}

export interface AnalyticsFilter {
  timeRange?: '7d' | '30d' | '90d' | '1y' | 'all';
  category?: 'CS' | 'RAS' | 'IAS' | 'WIE' | 'CONGRESS';
  eventType?: 'CONGRESS' | 'CONFERENCE' | 'HACKATHON' | 'NORMAL' | 'ONLINE';
}

// ===== API FUNCTIONS =====

// Event Management
export const eventApi = {
  // Get all events
  getEvents: async (query?: any): Promise<OrganizerEvent[]> => {
    const { data } = await api.get('/organizer/events', { params: query });
    return data;
  },

  // Get single event
  getEvent: async (id: string): Promise<OrganizerEvent> => {
    const { data } = await api.get(`/organizer/events/${id}`);
    return data;
  },

  // Create event
  createEvent: async (eventData: any): Promise<OrganizerEvent> => {
    const { data } = await api.post('/organizer/events', eventData);
    return data;
  },

  // Update event
  updateEvent: async (id: string, eventData: any): Promise<OrganizerEvent> => {
    const { data } = await api.patch(`/organizer/events/${id}`, eventData);
    return data;
  },

  // Delete event
  deleteEvent: async (id: string): Promise<void> => {
    await api.delete(`/organizer/events/${id}`);
  },

  // Confirm/publish event
  confirmEvent: async (id: string): Promise<OrganizerEvent> => {
    const { data } = await api.post(`/organizer/events/${id}/confirm`);
    return data;
  },

  // Get event registrations
  getEventRegistrations: async (eventId: string): Promise<EventRegistration[]> => {
    const { data } = await api.get(`/organizer/events/${eventId}/registrations`);
    return data;
  },
};

// Speaker Management
export const speakerApi = {
  // Get all speakers
  getAllSpeakers: async (): Promise<Speaker[]> => {
    const { data } = await api.get('/organizer/speakers/all');
    return data;
  },

  // Get speaker by ID
  getSpeakerById: async (speakerId: string): Promise<Speaker> => {
    const { data } = await api.get(`/organizer/speakers/details/${speakerId}`);
    return data;
  },

  // Request speaker for event
  requestSpeaker: async (eventId: string, speakerId: string): Promise<any> => {
    const { data } = await api.post(`/organizer/events/${eventId}/request-speaker`, { speakerId });
    return data;
  },

  // Request speaker with detailed info
  requestSpeakerDetailed: async (eventId: string, requestData: {
    speakerId: string;
    topic: string;
    workshopDescription?: string;
    message?: string;
    proposedDate?: string;
    panelTitle?: string;
    expectedAudience?: number;
  }): Promise<any> => {
    const { data } = await api.post(`/organizer/events/${eventId}/request-speaker-detailed`, requestData);
    return data;
  },

  // Get speaker requests
  getSpeakerRequests: async (): Promise<SpeakerRequest[]> => {
    const { data } = await api.get('/organizer/speakers');
    return data;
  },

  // Note: Accept/Reject functionality is handled by the speaker, not the organizer
  // Organizers can only view the status of their requests

  // Remove speaker from event
  removeSpeakerFromEvent: async (eventId: string, speakerId: string): Promise<any> => {
    const { data } = await api.delete(`/organizer/events/${eventId}/speakers/${speakerId}`);
    return data;
  },

  // Get event speakers
  getEventSpeakers: async (eventId: string): Promise<Speaker[]> => {
    const { data } = await api.get(`/organizer/events/${eventId}/speakers`);
    return data;
  },

  // Update event speakers
  updateEventSpeakers: async (eventId: string, speakersData: { speakers: any[] }): Promise<any> => {
    const { data } = await api.patch(`/organizer/events/${eventId}/speakers`, speakersData);
    return data;
  },
};

// Attendance Management
export const attendanceApi = {
  // Check-in attendee
  checkInAttendee: async (eventId: string, userId: string, method: string): Promise<any> => {
    const { data } = await api.post(`/organizer/events/${eventId}/attendance/check-in/${userId}`, { method });
    return data;
  },

  // Check-out attendee
  checkOutAttendee: async (eventId: string, userId: string): Promise<any> => {
    const { data } = await api.post(`/organizer/events/${eventId}/attendance/check-out/${userId}`);
    return data;
  },

  // Get attendance records
  getAttendance: async (eventId: string): Promise<AttendanceRecord[]> => {
    const { data } = await api.get(`/organizer/events/${eventId}/attendance`);
    return data;
  },

  // Get attendance stats
  getAttendanceStats: async (eventId: string): Promise<any> => {
    const { data } = await api.get(`/organizer/events/${eventId}/attendance/stats`);
    return data;
  },

  // Bulk check-in
  bulkCheckIn: async (eventId: string, userIds: string[], method: string): Promise<any> => {
    const { data } = await api.post(`/organizer/events/${eventId}/attendance/bulk-check-in`, { userIds, method });
    return data;
  },

  // QR Code Check-in
  qrCheckIn: async (eventId: string, qrCode: string): Promise<any> => {
    const { data } = await api.post(`/organizer/events/${eventId}/attendance/qr-checkin`, { qrCode });
    return data;
  },
};

// Enrollment Management
export const enrollmentApi = {
  // Create/update enrollment form
  upsertEnrollmentForm: async (eventId: number, fields: any[], paymentMethods: any[]): Promise<EnrollmentForm> => {
    const { data } = await api.post(`/organizer/events/${eventId}/enrollment/form`, { fields, paymentMethods });
    return data;
  },

  // Get enrollment form
  getEnrollmentForm: async (eventId: number): Promise<EnrollmentForm> => {
    const { data } = await api.get(`/organizer/events/${eventId}/enrollment/form`);
    return data;
  },

  // Get enrollment submissions
  getEnrollmentSubmissions: async (eventId: number): Promise<any[]> => {
    const { data } = await api.get(`/organizer/events/${eventId}/enrollment/submissions`);
    return data;
  },

  // Get enrollment stats
  getEnrollmentStats: async (eventId: number): Promise<any> => {
    const { data } = await api.get(`/organizer/events/${eventId}/enrollment/stats`);
    return data;
  },
};

// Feedback Management
export const feedbackApi = {
  // Submit feedback
  submitFeedback: async (eventId: string, feedback: any): Promise<Feedback> => {
    const { data } = await api.post(`/organizer/events/${eventId}/feedback`, feedback);
    return data;
  },

  // Get feedback
  getFeedback: async (eventId: string): Promise<Feedback[]> => {
    const { data } = await api.get(`/organizer/events/${eventId}/feedback`);
    return data;
  },

  // Get feedback stats
  getFeedbackStats: async (eventId: string): Promise<any> => {
    const { data } = await api.get(`/organizer/events/${eventId}/feedback/stats`);
    return data;
  },
};

// Profile Management
export const profileApi = {
  // Get profile
  getProfile: async (): Promise<OrganizerProfile> => {
    const { data } = await api.get('/organizer/profile');
    return data;
  },

  // Update profile
  updateProfile: async (profileData: any): Promise<OrganizerProfile> => {
    const { data } = await api.patch('/organizer/profile', profileData);
    return data;
  },

  // Upload profile picture
  uploadProfilePicture: async (photoUrl: string): Promise<any> => {
    const { data } = await api.post('/organizer/profile/picture', { photoUrl });
    return data;
  },
};

// Dashboard Analytics
export const dashboardApi = {
  // Get complete dashboard data
  getDashboard: async (): Promise<OrganizerDashboard> => {
    const { data } = await api.get('/organizer/dashboard');
    return data;
  },

  // Get dashboard stats only
  getDashboardStats: async (): Promise<DashboardStats> => {
    const { data } = await api.get('/organizer/dashboard/stats');
    return data;
  },

  // Get recent events only
  getRecentEvents: async (): Promise<RecentEvent[]> => {
    const { data } = await api.get('/organizer/dashboard/recent-events');
    return data;
  },
};

// Comprehensive Analytics
export const analyticsApi = {
  // Get complete analytics overview
  getAnalyticsOverview: async (filters?: AnalyticsFilter): Promise<AnalyticsOverview> => {
    const { data } = await api.get('/organizer/analytics/overview', { params: filters });
    return data;
  },

  // Get KPIs only
  getAnalyticsKPIs: async (filters?: AnalyticsFilter): Promise<AnalyticsKPI> => {
    const { data } = await api.get('/organizer/analytics/kpis', { params: filters });
    return data;
  },

  // Get event status distribution
  getEventStatusDistribution: async (filters?: AnalyticsFilter): Promise<EventStatusDistribution[]> => {
    const { data } = await api.get('/organizer/analytics/event-status-distribution', { params: filters });
    return data;
  },

  // Get monthly registration trends
  getMonthlyRegistrationTrends: async (filters?: AnalyticsFilter): Promise<MonthlyRegistrationTrend[]> => {
    const { data } = await api.get('/organizer/analytics/monthly-registration-trends', { params: filters });
    return data;
  },
};

// ===== MAIN EXPORT =====
// Registration Management
const registrationApi = {
  getEventRegistrations: async (eventId: string) => {
    const { data } = await api.get(`/organizer/events/${eventId}/registrations`);
    return data;
  },
  updateRegistrationStatus: async (eventId: string, userId: string, statusData: { status: string }) => {
    const { data } = await api.patch(`/organizer/events/${eventId}/registrations/${userId}/status`, statusData);
    return data;
  },
  updateEnrollmentSubmissionStatus: async (eventId: string, userId: string, statusData: { status: string }) => {
    const { data } = await api.patch(`/organizer/events/${eventId}/enrollment/submissions/${userId}/status`, statusData);
    return data;
  },
  updateCheckInStatus: async (eventId: string, userId: string, checkInData: { checkedIn: boolean; checkedInAt?: string | null }) => {
    const { data } = await api.patch(`/organizer/events/${eventId}/registrations/${userId}/checkin`, checkInData);
    return data;
  },
  
  // QR Code Registration Management
  acceptRegistration: async (eventId: string, registrationId: string) => {
    const { data } = await api.patch(`/organizer/events/${eventId}/registrations/${registrationId}/accept`);
    return data;
  },
  rejectRegistration: async (eventId: string, registrationId: string) => {
    const { data } = await api.patch(`/organizer/events/${eventId}/registrations/${registrationId}/reject`);
    return data;
  },
  getRegistrationStats: async (eventId: string) => {
    const { data } = await api.get(`/organizer/events/${eventId}/registrations/stats`);
    return data;
  },
  resendQrCodeEmail: async (eventId: string, registrationId: string) => {
    const { data } = await api.post(`/organizer/events/${eventId}/registrations/${registrationId}/resend-qr`);
    return data;
  },
  validateQrCode: async (eventId: string, qrCode: string) => {
    const { data } = await api.post(`/organizer/events/${eventId}/registrations/validate-qr`, { qrCode });
    return data;
  },
};

// ===== COLLABORATOR INVITATION API =====
const collaboratorApi = {
  // Invite collaborators by email
  inviteCollaborators: async (eventId: string, invitationData: { emails: string[]; message?: string }) => {
    const { data } = await api.post(`/organizer/events/${eventId}/invite-collaborators-by-email`, invitationData);
    return data;
  },

  // Get my pending invitations
  getMyInvitations: async () => {
    const { data } = await api.get('/organizer/invitations');
    return data;
  },

  // Respond to an invitation
  respondToInvitation: async (invitationId: string, action: 'accept' | 'reject') => {
    const { data } = await api.post(`/organizer/invitations/${invitationId}/respond`, { action });
    return data;
  },

  // Get invitations for a specific event
  getEventInvitations: async (eventId: string) => {
    const { data } = await api.get(`/organizer/events/${eventId}/invitations`);
    return data;
  },

  // Cancel a pending invitation
  cancelInvitation: async (invitationId: string) => {
    const { data } = await api.delete(`/organizer/invitations/${invitationId}`);
    return data;
  },
};

const organizerApi = {
  // Event Management
  ...eventApi,
  
  // Speaker Management
  ...speakerApi,
  
  // Attendance Management
  ...attendanceApi,
  
  // Enrollment Management
  ...enrollmentApi,
  
  // Registration Management
  ...registrationApi,
  
  // Feedback Management
  ...feedbackApi,
  
  // Profile Management
  ...profileApi,
  
  // Dashboard Analytics
  ...dashboardApi,
  
  // Comprehensive Analytics
  ...analyticsApi,
  
  // Collaborator Invitations
  ...collaboratorApi,
};

export default organizerApi;
