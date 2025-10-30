import React from 'react';
import { Search, Calendar, Filter } from 'lucide-react';

interface EmptyStateProps {
  type: 'no-results' | 'no-events' | 'error';
  searchQuery?: string;
  onClearFilters?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ 
  type, 
  searchQuery, 
  onClearFilters 
}) => {
  const getContent = () => {
    switch (type) {
      case 'no-results':
        return {
          icon: Search,
          title: 'No events found',
          message: searchQuery 
            ? `No events match "${searchQuery}". Try adjusting your search or filters.`
            : 'No events match your current filters. Try adjusting your criteria.',
          action: onClearFilters && (
            <button
              onClick={onClearFilters}
              className="btn-primary px-4 py-2 text-sm"
            >
              Clear all filters
            </button>
          )
        };
      case 'no-events':
        return {
          icon: Calendar,
          title: 'No events available',
          message: 'There are no events scheduled at the moment. Check back later for updates.',
          action: (
            <button className="btn-primary px-4 py-2 text-sm">
              Create Event
            </button>
          )
        };
      case 'error':
        return {
          icon: Filter,
          title: 'Something went wrong',
          message: 'We encountered an error loading events. Please try again.',
          action: (
            <button className="btn-primary px-4 py-2 text-sm">
              Retry
            </button>
          )
        };
      default:
        return null;
    }
  };

  const content = getContent();
  if (!content) return null;

  const { icon: Icon, title, message, action } = content;

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-6 border border-gray-700">
        <Icon className="h-10 w-10 text-gray-500" />
      </div>
      <h3 className="font-event font-semibold text-xl text-white mb-3">
        {title}
      </h3>
      <p className="text-gray-400 mb-8 max-w-md leading-relaxed">
        {message}
      </p>
      {action}
    </div>
  );
};