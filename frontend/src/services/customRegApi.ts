import api from './api';

// ===== INTERFACES BASED ON BACKEND SCHEMAS =====

// Organizer Registration Request (matches DTO)
export interface OrganizerRegistrationDto {
  name: string;
  title: string;
  email: string;
  password: string;
  location: string;
  mobilePhone: string;
  bio?: string;
  logoUrl?: string;
  bannerUrl?: string;
  achievements?: string[];
  facebookLink?: string;
  instagramLink?: string;
  websiteLink?: string;
}

// Speaker Registration Request (matches DTO)
export interface SpeakerRegistrationDto {
  fullName: string;
  email: string;
  password: string;
  title: string;
  organization: string;
  location?: string;
  website?: string;
  photo?: string;
  bio: string;
  expertise: string[];
  topics?: string[];
  achievements?: string[];
  awards?: string[];
  profession?: string;
  trainingCertificationsLink?: string;
}

// Response for registrations (from service)
export interface RegistrationResponse {
  _id: string;
  email: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  createdAt: string;
  // Additional fields as needed
}

// Pending Registrations Response
export interface PendingRegistrations {
  organizers: RegistrationResponse[];
  speakers: RegistrationResponse[];
  counts: {
    organizers: number;
    speakers: number;
    total: number;
  };
}

export interface AllRegistrations {
  organizers: RegistrationResponse[];
  speakers: RegistrationResponse[];
  counts: {
    organizers: number;
    speakers: number;
    total: number;
  };
}

// ===== API FUNCTIONS =====

export const customRegApi = {
  // Public registration endpoints
  registerOrganizer: async (data: OrganizerRegistrationDto): Promise<RegistrationResponse> => {
    const { data: response } = await api.post('/registration/organizer', data);
    return response;
  },

  registerSpeaker: async (data: SpeakerRegistrationDto): Promise<RegistrationResponse> => {
    const { data: response } = await api.post('/registration/speaker', data);
    return response;
  },

  // Admin endpoints (require auth)
  getPendingRegistrations: async (): Promise<PendingRegistrations> => {
    const { data } = await api.get('/registration/pending');
    return data;
  },

  getAllRegistrations: async (): Promise<AllRegistrations> => {
    const { data } = await api.get('/registration/all');
    return data;
  },

  getOrganizerRegistrationById: async (id: string): Promise<RegistrationResponse> => {
    const { data } = await api.get(`/registration/organizer/${id}`);
    return data;
  },

  // Admin actions
  acceptOrganizer: async (id: string): Promise<RegistrationResponse> => {
    const { data } = await api.patch(`/registration/organizer/${id}/accept`);
    return data;
  },

  rejectOrganizer: async (id: string): Promise<RegistrationResponse> => {
    const { data } = await api.patch(`/registration/organizer/${id}/reject`);
    return data;
  },

  acceptSpeaker: async (id: string): Promise<RegistrationResponse> => {
    const { data } = await api.patch(`/registration/speaker/${id}/accept`);
    return data;
  },

  rejectSpeaker: async (id: string): Promise<RegistrationResponse> => {
    const { data } = await api.patch(`/registration/speaker/${id}/reject`);
    return data;
  },
};

export default customRegApi;
