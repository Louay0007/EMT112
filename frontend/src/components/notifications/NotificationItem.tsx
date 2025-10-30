import React from 'react';
import { 
  Calendar, 
  AlertCircle, 
  CheckCircle, 
  XCircle, 
  Bell, 
  Clock,
  Trash2,
  Archive,
  Sparkles
} from 'lucide-react';
import { Notification, NotificationType, NotificationPriority } from '../../types/notification';
import { formatDistanceToNow } from 'date-fns';

interface NotificationItemProps {
  notification: Notification;
  onClick?: () => void;
  onDelete?: () => void;
  onArchive?: () => void;
  compact?: boolean;
}

export const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onClick,
  onDelete,
  onArchive,
  compact = false,
}) => {
  // Get icon based on notification type
  const getIcon = () => {
    switch (notification.type) {
      case NotificationType.EVENT_REMINDER:
        return <Calendar className="w-5 h-5 text-blue-500" />;
      case NotificationType.EVENT_STARTING_SOON:
        return <Clock className="w-5 h-5 text-orange-500" />;
      case NotificationType.EVENT_CANCELLED:
        return <XCircle className="w-5 h-5 text-red-500" />;
      case NotificationType.REGISTRATION_CONFIRMED:
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case NotificationType.EVENT_UPDATE:
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case NotificationType.NEW_EVENT:
        return <Sparkles className="w-5 h-5 text-purple-500" />;
      default:
        return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  // Get priority color
  const getPriorityColor = () => {
    switch (notification.priority) {
      case NotificationPriority.URGENT:
        return 'border-l-red-500';
      case NotificationPriority.HIGH:
        return 'border-l-orange-500';
      case NotificationPriority.MEDIUM:
        return 'border-l-blue-500';
      case NotificationPriority.LOW:
        return 'border-l-gray-500';
      default:
        return 'border-l-gray-600';
    }
  };

  // Format time
  const timeAgo = formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true });

  return (
    <div
      className={`
        relative border-l-4 ${getPriorityColor()}
        ${!notification.isRead ? 'bg-gray-750' : 'bg-gray-800'}
        hover:bg-gray-700 transition-colors
        ${compact ? 'p-3' : 'p-4'}
        cursor-pointer group
      `}
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className="flex-shrink-0 mt-0.5">
          {getIcon()}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Title */}
          <div className="flex items-start justify-between gap-2 mb-1">
            <h4 className={`
              ${!notification.isRead ? 'font-semibold text-white' : 'font-medium text-gray-300'}
              ${compact ? 'text-sm' : 'text-base'}
              line-clamp-1
            `}>
              {notification.title}
            </h4>
            
            {!notification.isRead && (
              <span className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-1.5"></span>
            )}
          </div>

          {/* Message */}
          <p className={`
            text-gray-400 
            ${compact ? 'text-xs line-clamp-2' : 'text-sm line-clamp-3'}
            mb-2
          `}>
            {notification.message}
          </p>

          {/* Event Info */}
          {notification.eventName && !compact && (
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
              <Calendar className="w-3 h-3" />
              <span>{notification.eventName}</span>
              {notification.eventDate && (
                <>
                  <span>•</span>
                  <span>{new Date(notification.eventDate).toLocaleDateString()}</span>
                </>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">{timeAgo}</span>

            {/* Actions */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {onArchive && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onArchive();
                  }}
                  className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-gray-600 rounded transition-colors"
                  title="Archive"
                >
                  <Archive className="w-4 h-4" />
                </button>
              )}
              
              {onDelete && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete();
                  }}
                  className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-gray-600 rounded transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationItem;
