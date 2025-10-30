import api from './api'

export interface EnrollmentFormDto {
  id: number
  eventId: number
  fields: any[]
  paymentMethods: any[]
}

export interface EnrollmentSubmissionDto {
  id: number
  user: { id: number; name: string; email: string; branch?: string }
  answers: Record<string, any>
  status: 'Pending' | 'Approved' | 'Rejected'
  submittedAt: string
}

export const registrationApi = {
  getForm: async (eventId: string): Promise<EnrollmentFormDto | null> => {
    const { data } = await api.get(`/organizer/events/${eventId}/enrollment/form`)
    return data
  },
  upsertForm: async (
    eventId: string,
    payload: { fields: any[]; paymentMethods: any[]; enabled?: boolean },
  ): Promise<EnrollmentFormDto> => {
    const { data } = await api.post(`/organizer/events/${eventId}/enrollment/form`, payload)
    return data
  },
  toggleEnabled: async (eventId: string, enabled: boolean): Promise<any> => {
    const { data } = await api.post(`/organizer/events/${eventId}/enrollment/toggle`, { enabled })
    return data
  },
  getSubmissions: async (eventId: string): Promise<EnrollmentSubmissionDto[]> => {
    const { data } = await api.get(`/organizer/events/${eventId}/enrollment/submissions`)
    return data
  },
  getStats: async (eventId: string): Promise<any> => {
    const { data } = await api.get(`/organizer/events/${eventId}/enrollment/stats`)
    return data
  },
  submitRegistration: async (eventId: string | number, formData: Record<string, any>): Promise<any> => {
    const { data } = await api.post(`/public/events/${eventId}/enroll`, formData)
    return data
  },
  
  // Registration management methods
  approveRegistration: async (eventId: string, registrationId: string): Promise<any> => {
    const { data } = await api.patch(`/organizer/events/${eventId}/registrations/${registrationId}/accept`)
    return data
  },
  
  rejectRegistration: async (eventId: string, registrationId: string): Promise<any> => {
    const { data } = await api.patch(`/organizer/events/${eventId}/registrations/${registrationId}/reject`)
    return data
  },
  
  resendQrCode: async (eventId: string, registrationId: string): Promise<any> => {
    const { data } = await api.post(`/organizer/events/${eventId}/registrations/${registrationId}/resend-qr`)
    return data
  },
  
  validateQrCode: async (eventId: string, qrCode: string): Promise<any> => {
    const { data } = await api.post(`/organizer/events/${eventId}/registrations/validate-qr`, { qrCode })
    return data
  },
}


