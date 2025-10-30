import { api } from './api';
import { Notification, NotificationStats, NotificationFilters } from '../types/notification';

export const notificationApi = {
  /**
   * Get all notifications for current user
   */
  getAll: async (filters?: NotificationFilters): Promise<Notification[]> => {
    const params = new URLSearchParams();
    
    if (filters?.isRead !== undefined) {
      params.append('isRead', filters.isRead.toString());
    }
    if (filters?.isArchived !== undefined) {
      params.append('isArchived', filters.isArchived.toString());
    }
    if (filters?.type) {
      params.append('type', filters.type);
    }
    if (filters?.limit) {
      params.append('limit', filters.limit.toString());
    }
    if (filters?.skip) {
      params.append('skip', filters.skip.toString());
    }

    const response = await api.get<Notification[]>('/user/notifications', { params });
    return response.data;
  },

  /**
   * Get unread notifications count
   */
  getUnreadCount: async (): Promise<number> => {
    const response = await api.get<{ count: number }>('/user/notifications/unread/count');
    return response.data.count;
  },

  /**
   * Get notification statistics
   */
  getStats: async (): Promise<NotificationStats> => {
    const response = await api.get<NotificationStats>('/user/notifications/stats');
    return response.data;
  },

  /**
   * Mark notification as read
   */
  markAsRead: async (notificationId: string): Promise<Notification> => {
    const response = await api.patch<Notification>(`/user/notifications/${notificationId}/read`);
    return response.data;
  },

  /**
   * Mark all notifications as read
   */
  markAllAsRead: async (): Promise<{ modifiedCount: number }> => {
    const response = await api.patch<{ modifiedCount: number }>('/user/notifications/read-all');
    return response.data;
  },

  /**
   * Archive notification
   */
  archive: async (notificationId: string): Promise<Notification> => {
    const response = await api.patch<Notification>(`/user/notifications/${notificationId}/archive`);
    return response.data;
  },

  /**
   * Delete notification
   */
  delete: async (notificationId: string): Promise<void> => {
    await api.delete(`/user/notifications/${notificationId}`);
  },

  /**
   * Delete all notifications
   */
  deleteAll: async (): Promise<{ deletedCount: number }> => {
    const response = await api.delete<{ deletedCount: number }>('/user/notifications');
    return response.data;
  },

  /**
   * Get unread notifications (shorthand)
   */
  getUnread: async (limit: number = 10): Promise<Notification[]> => {
    return notificationApi.getAll({ isRead: false, limit });
  },

  /**
   * Get recent notifications (shorthand)
   */
  getRecent: async (limit: number = 20): Promise<Notification[]> => {
    return notificationApi.getAll({ limit });
  },
};

export default notificationApi;
