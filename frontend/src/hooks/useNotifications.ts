import { useState, useEffect, useCallback } from 'react';
import { notificationApi } from '../services/notificationApi';
import { Notification, NotificationStats, NotificationFilters } from '../types/notification';
import { toast } from 'react-hot-toast';

export const useNotifications = (filters?: NotificationFilters) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [stats, setStats] = useState<NotificationStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Cache to prevent duplicate API calls
  const [lastFetchTime, setLastFetchTime] = useState<number>(0);
  const [lastUnreadFetchTime, setLastUnreadFetchTime] = useState<number>(0);
  const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes cache

  // Fetch notifications
  const fetchNotifications = useCallback(async (force: boolean = false) => {
    const now = Date.now();
    if (!force && now - lastFetchTime < CACHE_DURATION) {
      return; // Skip if cached data is still fresh
    }
    
    try {
      setLoading(true);
      setError(null);
      const data = await notificationApi.getAll(filters);
      setNotifications(data);
      setLastFetchTime(now);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch notifications');
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  }, [filters, lastFetchTime, CACHE_DURATION]);

  // Fetch unread count
  const fetchUnreadCount = useCallback(async (force: boolean = false) => {
    const now = Date.now();
    if (!force && now - lastUnreadFetchTime < CACHE_DURATION) {
      return; // Skip if cached data is still fresh
    }
    
    try {
      const count = await notificationApi.getUnreadCount();
      setUnreadCount(count);
      setLastUnreadFetchTime(now);
    } catch (err: any) {
      console.error('Error fetching unread count:', err);
    }
  }, [lastUnreadFetchTime, CACHE_DURATION]);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const data = await notificationApi.getStats();
      setStats(data);
    } catch (err: any) {
      console.error('Error fetching stats:', err);
    }
  }, []);

  // Mark as read
  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      const updated = await notificationApi.markAsRead(notificationId);
      
      // Update local state
      setNotifications(prev =>
        prev.map(n => (n.id === notificationId ? updated : n))
      );
      
      // Update unread count
      setUnreadCount(prev => Math.max(0, prev - 1));
      
      return updated;
    } catch (err: any) {
      toast.error('Failed to mark notification as read');
      throw err;
    }
  }, []);

  // Mark all as read
  const markAllAsRead = useCallback(async () => {
    try {
      const result = await notificationApi.markAllAsRead();
      
      // Update local state
      setNotifications(prev =>
        prev.map(n => ({ ...n, isRead: true, readAt: new Date().toISOString() }))
      );
      
      // Reset unread count
      setUnreadCount(0);
      
      toast.success(`Marked ${result.modifiedCount} notifications as read`);
      return result;
    } catch (err: any) {
      toast.error('Failed to mark all as read');
      throw err;
    }
  }, []);

  // Archive notification
  const archive = useCallback(async (notificationId: string) => {
    try {
      const updated = await notificationApi.archive(notificationId);
      
      // Remove from local state
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      
      // Update unread count if it was unread
      const notification = notifications.find(n => n.id === notificationId);
      if (notification && !notification.isRead) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      
      toast.success('Notification archived');
      return updated;
    } catch (err: any) {
      toast.error('Failed to archive notification');
      throw err;
    }
  }, [notifications]);

  // Delete notification
  const deleteNotification = useCallback(async (notificationId: string) => {
    try {
      await notificationApi.delete(notificationId);
      
      // Remove from local state
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      
      // Update unread count if it was unread
      const notification = notifications.find(n => n.id === notificationId);
      if (notification && !notification.isRead) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      
      toast.success('Notification deleted');
    } catch (err: any) {
      toast.error('Failed to delete notification');
      throw err;
    }
  }, [notifications]);

  // Delete all notifications
  const deleteAll = useCallback(async () => {
    try {
      const result = await notificationApi.deleteAll();
      
      // Clear local state
      setNotifications([]);
      setUnreadCount(0);
      
      toast.success(`Deleted ${result.deletedCount} notifications`);
      return result;
    } catch (err: any) {
      toast.error('Failed to delete all notifications');
      throw err;
    }
  }, []);

  // Refresh all data
  const refresh = useCallback(async () => {
    await Promise.all([
      fetchNotifications(true), // Force refresh
      fetchUnreadCount(true), // Force refresh
      fetchStats(),
    ]);
  }, [fetchNotifications, fetchUnreadCount, fetchStats]);

  // Initial fetch
  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();
  }, [fetchNotifications, fetchUnreadCount]);

  // Auto-refresh unread count every hour (3600000ms)
  useEffect(() => {
    const interval = setInterval(() => {
      fetchUnreadCount();
    }, 3600000); // 1 hour

    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  return {
    notifications,
    unreadCount,
    stats,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    archive,
    deleteNotification,
    deleteAll,
    refresh,
    fetchStats,
  };
};

export default useNotifications;
