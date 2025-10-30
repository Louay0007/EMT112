import api from './api';

export interface Workshop {
  _id: string;
  title: string;
  description: string;
  capacity: number;
  currentSelections: number;
  availableSpots: number;
  location: string;
  startAt: string;
  endAt: string;
  tags: string[];
  speakers: string[];
  facilitators: string[];
  isSelected: boolean;
  isFull: boolean;
}

export interface WorkshopSelection {
  _id: string;
  eventId: string;
  userId: string;
  workshopId: string;
  status: 'SELECTED' | 'CONFIRMED' | 'CANCELLED' | 'PENDING_PRIORITY';
  selectedAt: string;
  confirmedAt?: string;
  cancelledAt?: string;
  notes?: string;
  priority?: number;
  workshop?: {
    _id: string;
    title: string;
    description: string;
    capacity: number;
    location: string;
    startAt: string;
    endAt: string;
    tags: string[];
    speakers: string[];
    facilitators: string[];
  };
}

export interface Room {
  _id: string;
  name: string;
  capacity: number;
  gender: string;
  currentOccupancy: number;
}

export interface Roommate {
  _id: string;
  name: string;
  email: string;
  photo?: string;
}

export interface RoomAssignment {
  _id: string;
  eventId: string;
  userId: string;
  roomId: string;
  status: 'ASSIGNED' | 'CONFIRMED' | 'CANCELLED';
  assignedAt: string;
  confirmedAt?: string;
  cancelledAt?: string;
  checkInTime?: string;
  checkOutTime?: string;
  notes?: string;
  preferences?: {
    roomType?: string;
    specialNeeds?: string;
    roommatePreferences?: string;
  };
  room?: Room;
  roommates?: Roommate[];
}

export interface UserDashboard {
  availableWorkshops: Workshop[];
  myWorkshops: WorkshopSelection[];
  myRoom: RoomAssignment | null;
  summary: {
    totalWorkshops: number;
    selectedWorkshops: number;
    hasRoomAssignment: boolean;
    roomStatus: string | null;
  };
}

export interface WorkshopLimitResponse {
  availableWorkshops: Workshop[];
  maxWorkshopsPerUser: number;
  currentSelectionsCount: number;
  isComplete: boolean;
}

export interface AllWorkshopSelectionsResponse {
  users: Array<{
    user: {
      _id: string;
      name: string;
      email: string;
      photo?: string;
    };
    selections: Array<{
      _id: string;
      workshop: any;
      status: string;
      priority?: number;
      notes?: string;
      selectedAt?: string;
      availableSpots: number;
    }>;
    summary: {
      total: number;
      pending: number;
      selected: number;
      confirmed: number;
    };
  }>;
  totalUsers: number;
  totalSelections: number;
  maxWorkshopsPerUser: number;
  congressInfo: {
    _id: string;
    maxWorkshopsPerUser: number;
  };
}

export const userEventApi = {
  // Workshop Selection
  getAvailableWorkshops: async (eventId: string): Promise<WorkshopLimitResponse> => {
    const { data } = await api.get(`/public/events/${eventId}/workshops`);
    return data;
  },

  submitPrioritySelections: async (eventId: string, rankings: { workshopId: string; priority: number; notes?: string }[]): Promise<any> => {
    const { data } = await api.post(`/public/events/${eventId}/workshops/submit-rankings`, rankings);
    return data;
  },

  selectWorkshop: async (eventId: string, workshopId: string, notes?: string): Promise<WorkshopSelection> => {
    const { data } = await api.post(`/public/events/${eventId}/workshops/${workshopId}/select`, {
      notes
    });
    return data;
  },

  submitUserSelections: async (eventId: string): Promise<{ message: string }> => {
    const { data } = await api.post(`/public/events/${eventId}/workshops/submit`);
    return data;
  },

  getMyWorkshops: async (eventId: string): Promise<WorkshopSelection[]> => {
    const { data } = await api.get(`/public/events/${eventId}/my-workshops`);
    return data;
  },

  cancelWorkshopSelection: async (eventId: string, workshopId: string): Promise<void> => {
    await api.delete(`/public/events/${eventId}/workshops/${workshopId}/select`);
  },

  // Room Assignment
  getMyRoom: async (eventId: string): Promise<RoomAssignment | null> => {
    const { data } = await api.get(`/public/events/${eventId}/my-room`);
    return data;
  },

  checkInToRoom: async (eventId: string): Promise<RoomAssignment> => {
    const { data } = await api.post(`/public/events/${eventId}/my-room/checkin`);
    return data;
  },

  // Organizer Selections
  getAllWorkshopSelections: async (eventId: string): Promise<AllWorkshopSelectionsResponse> => {
    const { data } = await api.get(`/public/events/${eventId}/admin/workshop-selections`);
    return data;
  },

  // Dashboard
  getDashboard: async (eventId: string): Promise<UserDashboard> => {
    const { data } = await api.get(`/public/events/${eventId}/dashboard`);
    return data;
  },
};
