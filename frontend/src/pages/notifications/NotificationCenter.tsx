import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Check, 
  Trash2, 
  Archive, 
  Filter,
  RefreshCw,
  Inbox,
  TrendingUp
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../hooks/useNotifications';
import { NotificationItem } from '../../components/notifications/NotificationItem';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { NotificationType, NotificationPriority } from '../../types/notification';

export const NotificationCenter: React.FC = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [typeFilter, setTypeFilter] = useState<NotificationType | 'all'>('all');
  
  const {
    notifications,
    unreadCount,
    stats,
    loading,
    markAsRead,
    markAllAsRead,
    archive,
    deleteNotification,
    deleteAll,
    refresh,
    fetchStats,
  } = useNotifications({
    isRead: filter === 'unread' ? false : filter === 'read' ? true : undefined,
    type: typeFilter !== 'all' ? typeFilter : undefined,
    limit: 50,
  });

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleNotificationClick = async (notificationId: string, actionUrl?: string) => {
    await markAsRead(notificationId);
    
    if (actionUrl) {
      navigate(actionUrl);
    }
  };

  const handleRefresh = async () => {
    await refresh();
  };

  const handleClearAll = async () => {
    if (window.confirm('Are you sure you want to delete all notifications? This action cannot be undone.')) {
      await deleteAll();
    }
  };

  return (
    <div className="min-h-screen bg-[#0A1628] py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-600 rounded-lg">
                <Bell className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Notifications</h1>
                <p className="text-gray-400 text-sm mt-1">
                  Stay updated with your events and activities
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                onClick={handleRefresh}
                variant="outline"
                size="sm"
                disabled={loading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card className="bg-[#0D1F2D] border-slate-800">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Total</p>
                      <p className="text-2xl font-bold text-white">{stats.total}</p>
                    </div>
                    <Inbox className="w-8 h-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#0D1F2D] border-slate-800">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Unread</p>
                      <p className="text-2xl font-bold text-orange-500">{stats.unread}</p>
                    </div>
                    <Bell className="w-8 h-8 text-orange-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#0D1F2D] border-slate-800">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Read</p>
                      <p className="text-2xl font-bold text-green-500">{stats.read}</p>
                    </div>
                    <Check className="w-8 h-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#0D1F2D] border-slate-800">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Archived</p>
                      <p className="text-2xl font-bold text-gray-500">{stats.archived}</p>
                    </div>
                    <Archive className="w-8 h-8 text-gray-500" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Filters and Actions */}
        <Card className="bg-[#0D1F2D] border-slate-800 mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              {/* Filter Tabs */}
              <div className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-gray-400" />
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => setFilter('all')}
                    variant={filter === 'all' ? 'default' : 'ghost'}
                    size="sm"
                  >
                    All
                  </Button>
                  <Button
                    onClick={() => setFilter('unread')}
                    variant={filter === 'unread' ? 'default' : 'ghost'}
                    size="sm"
                  >
                    Unread
                    {unreadCount > 0 && (
                      <Badge variant="destructive" className="ml-2">
                        {unreadCount}
                      </Badge>
                    )}
                  </Button>
                  <Button
                    onClick={() => setFilter('read')}
                    variant={filter === 'read' ? 'default' : 'ghost'}
                    size="sm"
                  >
                    Read
                  </Button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <Button
                    onClick={markAllAsRead}
                    variant="outline"
                    size="sm"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Mark all as read
                  </Button>
                )}
                
                {notifications.length > 0 && (
                  <Button
                    onClick={handleClearAll}
                    variant="outline"
                    size="sm"
                    className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear all
                  </Button>
                )}
              </div>
            </div>

            {/* Type Filter */}
            <div className="flex items-center gap-2 mt-4 flex-wrap">
              <span className="text-sm text-gray-400">Type:</span>
              <Button
                onClick={() => setTypeFilter('all')}
                variant={typeFilter === 'all' ? 'default' : 'ghost'}
                size="sm"
              >
                All
              </Button>
              <Button
                onClick={() => setTypeFilter(NotificationType.EVENT_REMINDER)}
                variant={typeFilter === NotificationType.EVENT_REMINDER ? 'default' : 'ghost'}
                size="sm"
              >
                Reminders
              </Button>
              <Button
                onClick={() => setTypeFilter(NotificationType.EVENT_UPDATE)}
                variant={typeFilter === NotificationType.EVENT_UPDATE ? 'default' : 'ghost'}
                size="sm"
              >
                Updates
              </Button>
              <Button
                onClick={() => setTypeFilter(NotificationType.REGISTRATION_CONFIRMED)}
                variant={typeFilter === NotificationType.REGISTRATION_CONFIRMED ? 'default' : 'ghost'}
                size="sm"
              >
                Confirmations
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Notifications List */}
        <Card className="bg-[#0D1F2D] border-slate-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-500" />
              {filter === 'all' ? 'All Notifications' : filter === 'unread' ? 'Unread Notifications' : 'Read Notifications'}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-12 text-center">
                <Bell className="w-16 h-16 text-gray-600 mb-4" />
                <h3 className="text-xl font-semibold text-gray-400 mb-2">
                  {filter === 'unread' ? 'No unread notifications' : 'No notifications'}
                </h3>
                <p className="text-gray-500">
                  {filter === 'unread' 
                    ? "You're all caught up! Check back later for updates."
                    : "You don't have any notifications yet."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-700">
                {notifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onClick={() => handleNotificationClick(
                      notification.id,
                      notification.metadata?.actionUrl
                    )}
                    onArchive={() => archive(notification.id)}
                    onDelete={() => deleteNotification(notification.id)}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default NotificationCenter;
