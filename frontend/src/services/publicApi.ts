import api from '@/services/api';

export interface PublicEventSponsor {
  id: number;
  name: string;
  tier: string;
  logoUrl?: string;
}

export interface PublicEventSpeaker {
  id: number;
  name: string;
  photo?: string;
  organization?: string;
  title?: string;
  bio?: string;
}

export interface PublicEvent {
  id?: number;
  _id?: string;
  title: string;
  description: string;
  date: string;
  location: string;
  locationLink?: string;
  capacity?: number;
  status: string;
  category: string;
  type: string;
  eventTag?: string;
  registrationLink?: string;
  facebookLink?: string;
  websiteLink?: string;
  bannerUrl?: string;
  logoUrl?: string;
  programImageUrl?: string;
  priceAmount?: number;
  priceCurrency?: string;
  isFree?: boolean;
  rating?: number;
  reviews?: number;
  feedbackCount?: number;
  sponsors?: any;
  sponsorsRel?: PublicEventSponsor[];
  agenda?: any;
  resources?: any;
  speakers?: { name: string; photo?: string; title?: string; bio?: string }[];
  organizers?: { organizer: { id: number; name: string; photo?: string; organization?: string } }[];
  organizerIds?: { _id: string; name: string; photo?: string; organization?: string; title?: string }[];
  speakerIds?: { _id: string; name: string; photo?: string; title?: string }[];
  enrollmentForm?: { id: number; fields: any[] } | null;
  _count?: { registrations: number };
  registrationsCount?: number;
  slug?: string;
}

export interface PublicOrganizerProfile {
  _id: string;
  name: string;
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
}

export const publicApi = {
  getEventById: async (id: string | number): Promise<PublicEvent> => {
    const { data } = await api.get(`/public/events/${id}`);
    return data;
  },
  getEventBySlug: async (slug: string): Promise<PublicEvent> => {
    const { data } = await api.get(`/public/event/${slug}`);
    return data;
  },
  getOrganizerProfile: async (id: string): Promise<PublicOrganizerProfile | null> => {
    try {
      const { data } = await api.get(`/public/organizer/${id}`);
      return data ?? null;
    } catch {
      return null;
    }
  },
  getOrganizerEvents: async (id: string): Promise<PublicEvent[]> => {
    const { data } = await api.get(`/public/organizer/${id}/events`);
    return data;
  },
  getEventSpeakerRequests: async (eventId: number): Promise<any[]> => {
    const { data } = await api.get(`/public/events/${eventId}/speaker-requests`);
    return data;
  },
  getEnrollmentForm: async (eventId: string | number): Promise<any> => {
    const { data } = await api.get(`/public/events/${eventId}/enrollment-form`);
    if (!data) return null;
    return {
      ...data,
      _id: data?._id ?? data?.id,
      fields: data?.fields ?? data?.fieldIds ?? [],
      paymentMethods: data?.paymentMethods ?? data?.paymentMethodIds ?? [],
    };
  },

  // Feedback endpoints for attendees
  submitEventFeedback: async (eventId: string, feedback: { rating: number; comment?: string }): Promise<any> => {
    const { data } = await api.post(`/public/events/${eventId}/feedback`, feedback);
    return data;
  },

  getMyEventFeedback: async (eventId: string): Promise<any> => {
    const { data } = await api.get(`/public/events/${eventId}/my-feedback`);
    return data;
  },

  getMyRegistrationStatus: async (eventId: string): Promise<any> => {
    const { data } = await api.get(`/public/events/${eventId}/my-registration-status`);
    return data;
  },

  // Enrollment details endpoints for attendees
  getMyEnrollment: async (eventId: string): Promise<any> => {
    const { data } = await api.get(`/public/events/${eventId}/my-enrollment`);
    return data;
  },

  getMyWorkshops: async (eventId: string): Promise<any> => {
    const { data } = await api.get(`/public/events/${eventId}/my-workshops`);
    return data;
  },

  getMyRoom: async (eventId: string): Promise<any> => {
    const { data } = await api.get(`/public/events/${eventId}/my-room`);
    return data;
  },

  // Registration management
  cancelMyRegistration: async (eventId: string): Promise<any> => {
    const { data } = await api.delete(`/public/events/${eventId}/my-registration`);
    return data;
  },
};

export default publicApi;

