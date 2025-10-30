import api from './api'

export interface CongressWorkshop {
  id: number
  congressId: number
  title: string
  description: string
  capacity: number
  enrollments?: any[]
  // Extended fields used by frontend
  startAt?: string
  endAt?: string
  location?: string
  tags?: string[]
  speakers?: string[]
  facilitators?: string[]
}

export interface RoomAssignmentDto {
  id: number
  user: { id: number; name: string; email: string; branch: string }
}

export interface RoomDto {
  id: number
  congressId: number
  name: string
  capacity: number
  gender: 'Male' | 'Female'
  currentOccupancy: number
  assignments?: RoomAssignmentDto[]
}

export const congressWorkshopsApi = {
  getWorkshops: async (congressId: string): Promise<any[]> => {
    const { data } = await api.get(`/congress/${congressId}/workshops`)
    return data
  },
  getWorkshopById: async (congressId: string, workshopId: string): Promise<any> => {
    const { data } = await api.get(`/congress/${congressId}/workshops/${workshopId}`)
    return data
  },
  createWorkshop: async (congressId: string, payload: any) => {
    const body = {
      title: payload.title,
      description: payload.description,
      capacity: payload.capacity ?? 0,
      location: payload.location,
      startAt: payload.startAt,
      endAt: payload.endAt,
      tags: payload.tags || [],
      speakers: payload.speakers || [],
      facilitators: payload.facilitators || [],
    }
    const { data } = await api.post(`/congress/${congressId}/workshops`, body)
    return data
  },
  enroll: async (congressId: string, workshopId: string) => {
    const { data } = await api.post(`/congress/${congressId}/workshops/${workshopId}/enroll`)
    return data
  },
  close: async (congressId: string, workshopId: string) => {
    const { data } = await api.post(`/congress/${congressId}/workshops/${workshopId}/close`)
    return data
  },
  updateWorkshop: async (congressId: string, workshopId: string, payload: any) => {
    const body = {
      title: payload.title,
      description: payload.description,
      capacity: payload.capacity ?? 0,
      location: payload.location,
      startAt: payload.startAt,
      endAt: payload.endAt,
      tags: payload.tags || [],
      speakers: payload.speakers || [],
      facilitators: payload.facilitators || [],
    }
    const { data } = await api.patch(`/congress/${congressId}/workshops/${workshopId}`, body)
    return data
  },
  deleteWorkshop: async (congressId: string, workshopId: string) => {
    const { data } = await api.delete(`/congress/${congressId}/workshops/${workshopId}`)
    return data
  },
  getWorkshopEnrollments: async (congressId: string, workshopId: string) => {
    const { data } = await api.get(`/congress/${congressId}/workshops/${workshopId}/enrollments`)
    return data
  },
  deleteWorkshopEnrollment: async (congressId: string, workshopId: string, enrollmentId: string) => {
    const { data } = await api.delete(`/congress/${congressId}/workshops/${workshopId}/enrollments/${enrollmentId}`)
    return data
  },
  updateCongressSettings: async (congressId: string, settings: { maxWorkshopsPerUser?: number }): Promise<any> => {
    const { data } = await api.patch(`/congress/${congressId}/workshops/settings`, settings);
    return data;
  },
}

export const roomingApi = {
  getRooms: async (congressId: string): Promise<RoomDto[]> => {
    const { data } = await api.get(`/congress/${congressId}/rooming/rooms`)
    return data
  },
  getAssignments: async (congressId: string): Promise<{ rooms: any[]; assignments: any[] }> => {
    const { data } = await api.get(`/congress/${congressId}/rooming/assignments`)
    return data
  },
  createRooms: async (
    congressId: string,
    rooms: Array<{ name: string; capacity: number; gender: 'Male' | 'Female' }>,
  ) => {
    // Backend expects a single room payload; create sequentially
    const results = [] as any[]
    for (const room of rooms) {
      const { data } = await api.post(`/congress/${congressId}/rooming/rooms`, room)
      results.push(data)
    }
    return results
  },
  manualAssign: async (congressId: string, roomId: string, userId: string) => {
    const { data } = await api.post(`/congress/${congressId}/rooming/manual-assign`, { roomId, userId })
    return data
  },
}


