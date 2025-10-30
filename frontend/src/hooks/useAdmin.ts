import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminApi, type AdminEvent, type AdminUser } from '@/services/adminApi'

// Keys
const qk = {
  users: ['admin', 'users'] as const,
  events: ['admin', 'events'] as const,
  organizers: ['admin', 'organizers'] as const,
  speakers: ['admin', 'speakers'] as const,
  analyticsSummary: ['admin', 'analytics', 'summary'] as const,
  eventsOverTime: ['admin', 'analytics', 'eventsOverTime'] as const,
  eventStatusDistribution: ['admin', 'analytics', 'eventStatusDistribution'] as const,
  attendanceTrend: ['admin', 'analytics', 'attendanceTrend'] as const,
  conversionFunnel: ['admin', 'analytics', 'conversionFunnel'] as const,
  performanceMetrics: ['admin', 'analytics', 'performanceMetrics'] as const,
  predictiveMetrics: ['admin', 'analytics', 'predictiveMetrics'] as const,
}

// Queries
export const useAdminUsers = () => useQuery({ queryKey: qk.users, queryFn: adminApi.getUsers })
export const useAdminEvents = () => useQuery({ queryKey: qk.events, queryFn: adminApi.getEvents })
export const useAdminOrganizers = () => useQuery({ queryKey: qk.organizers, queryFn: adminApi.getOrganizers })
export const useAdminSpeakers = () => useQuery({ queryKey: qk.speakers, queryFn: adminApi.getSpeakers })

// Analytics queries
export const useAnalyticsSummary = () => useQuery({ queryKey: qk.analyticsSummary, queryFn: adminApi.getAnalyticsSummary })
export const useEventsOverTime = () => useQuery({ queryKey: qk.eventsOverTime, queryFn: adminApi.getEventsOverTime })
export const useEventStatusDistribution = () => useQuery({ queryKey: qk.eventStatusDistribution, queryFn: adminApi.getEventStatusDistribution })
export const useAttendanceTrend = () => useQuery({ queryKey: qk.attendanceTrend, queryFn: adminApi.getAttendanceTrend })
export const useConversionFunnel = () => useQuery({ queryKey: qk.conversionFunnel, queryFn: adminApi.getConversionFunnel })
export const usePerformanceMetrics = () => useQuery({ queryKey: qk.performanceMetrics, queryFn: adminApi.getPerformanceMetrics })
export const usePredictiveMetrics = () => useQuery({ queryKey: qk.predictiveMetrics, queryFn: adminApi.getPredictiveMetrics })

// Mutations
export const useCreateUser = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: adminApi.createUser,
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.users }),
  })
}

export const useUpdateUser = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<AdminUser> }) => adminApi.updateUser(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.users }),
  })
}

export const useDeleteUser = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteUser(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.users }),
  })
}

export const useCreateEvent = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: adminApi.createEvent,
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.events }),
  })
}

export const useUpdateEvent = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<AdminEvent> }) => adminApi.updateEvent(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.events }),
  })
}

export const useDeleteEvent = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteEvent(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.events }),
  })
}

export const useConfirmEvent = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => adminApi.confirmEvent(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.events }),
  })
}


