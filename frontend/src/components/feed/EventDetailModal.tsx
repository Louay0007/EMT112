import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  X, 
  Calendar, 
  MapPin, 
  Users, 
  Heart, 
  Share2, 
  Clock,
  ExternalLink,
  Download,
  Edit,
  BarChart
} from 'lucide-react';
import { FeedEvent as Event } from '@/types/feed';

interface EventDetailModalProps {
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (eventId: string) => void;
  onShare: (eventId: string) => void;
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({ 
  event, 
  isOpen, 
  onClose, 
  onSave,
  onShare 
}) => {
  const navigate = useNavigate();
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'agenda' | 'speakers'>('overview');

  if (!isOpen || !event) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return 'bg-green-500';
      case 'upcoming': return 'bg-blue-500';
      case 'ended': return 'bg-gray-500';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const registrationRate = Math.round((event.registered / event.capacity) * 100);
  const isNearCapacity = registrationRate >= 90;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-80 backdrop-blur-sm" onClick={onClose} />
      
      <div className="fixed inset-0 sm:inset-y-0 sm:right-0 max-w-full sm:max-w-2xl w-full bg-gray-900 shadow-2xl animate-slide-in-right overflow-hidden flex flex-col border-l border-gray-700">
        {/* Header */}
        <div className="relative">
          <div className="aspect-video w-full bg-gray-800 h-48 sm:h-64 md:h-72">
            {isImageLoading && (
              <div className="w-full h-full skeleton" />
            )}
            <img
              src={event.image}
              alt={event.title}
              className={`w-full h-full object-cover transition-opacity duration-300 ${
                isImageLoading ? 'opacity-0' : 'opacity-100'
              }`}
              onLoad={() => setIsImageLoading(false)}
            />
          </div>
          
          <div className="absolute top-3 left-3">
            <span className={`px-3 py-1.5 text-xs font-semibold text-white rounded-full ${getStatusColor(event.status)}`}>
              {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
            </span>
          </div>
          
          <div className="absolute top-3 right-3 flex space-x-1">
            <button
              onClick={() => onSave(event.id)}
              className={`p-2 rounded-full bg-black bg-opacity-60 backdrop-blur-sm transition-all duration-300 ${
                event.isSaved 
                  ? 'text-red-400 hover:text-red-300' 
                  : 'text-white hover:text-red-400'
              }`}
            >
              <Heart className={`h-4 w-4 ${event.isSaved ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={() => onShare(event.id)}
              className="p-2 rounded-full bg-black bg-opacity-60 backdrop-blur-sm text-white hover:text-blue-400 transition-all duration-300"
            >
              <Share2 className="h-4 w-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-black bg-opacity-60 backdrop-blur-sm text-white hover:text-gray-300 transition-all duration-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Organizer actions (shown only to organizers) */}
          <div className="absolute bottom-3 right-3 flex space-x-1">
            <button className="flex items-center px-3 py-1.5 bg-black bg-opacity-60 backdrop-blur-sm text-white rounded-md text-xs font-semibold hover:bg-black hover:bg-opacity-80 transition-all duration-300">
              <Edit className="h-3 w-3 mr-1" />
              Edit
            </button>
            <button className="flex items-center px-3 py-1.5 bg-black bg-opacity-60 backdrop-blur-sm text-white rounded-md text-xs font-semibold hover:bg-black hover:bg-opacity-80 transition-all duration-300">
              <BarChart className="h-3 w-3 mr-1" />
              Analytics
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="p-4 sm:p-6">
            {/* Title and basic info */}
            <div className="mb-4 sm:mb-6">
              <h1 className="font-event font-bold text-2xl sm:text-3xl text-white mb-4 sm:mb-6 leading-tight">
                {event.title}
              </h1>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                <div className="flex items-start space-x-3">
                  <Calendar className="h-4 w-4 text-blue-400 mt-1" />
                  <div>
                    <div className="font-semibold text-white text-sm">{formatDate(event.startDate)}</div>
                    <div className="text-xs text-gray-400">
                      {formatTime(event.startDate)} - {formatTime(event.endDate)}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <MapPin className="h-4 w-4 text-green-400 mt-1" />
                  <div>
                    <div className="font-semibold text-white text-sm">
                      {event.location.isOnline ? 'Online Event' : event.location.name}
                    </div>
                    {!event.location.isOnline && (
                      <div className="text-xs text-gray-400">{event.location.address}</div>
                    )}
                    <div className="text-xs text-blue-400 mt-1">
                      {event.location.isHybrid && '🔗 Hybrid Event'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-gray-800 rounded-xl border border-gray-700">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/user/${event.organizer.id}`);
                    onClose();
                  }}
                  className="flex items-center space-x-3 hover:bg-gray-700/50 -m-2 p-2 rounded-lg transition-colors group"
                >
                  <img
                    src={event.organizer.avatar}
                    alt={event.organizer.name}
                    className="h-10 w-10 rounded-full border-2 border-gray-600 group-hover:border-ieee-blue transition-colors"
                  />
                  <div className="text-left">
                    <div className="font-semibold text-white text-sm group-hover:text-ieee-blue transition-colors">{event.organizer.name}</div>
                    <div className="text-xs text-gray-400">{event.organizer.organization}</div>
                  </div>
                </button>
                
                <div className="text-right mt-3 sm:mt-0">
                  <div className="flex items-center justify-end text-gray-400">
                    <Users className="h-3 w-3 mr-1 text-purple-400" />
                    <span className="text-xs">{event.registered} / {event.capacity}</span>
                  </div>
                  <div className={`text-xs mt-1 px-2 py-0.5 rounded-full ${
                    isNearCapacity ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-green-500/20 text-green-400 border border-green-500/30'
                  }`}>
                    {registrationRate}% full
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-700 mb-6">
              <nav className="-mb-px flex space-x-8">
                {[
                  { id: 'overview', label: 'Overview' },
                  { id: 'agenda', label: 'Agenda' },
                  { id: 'speakers', label: 'Speakers' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === tab.id
                        ? 'border-blue-400 text-blue-400'
                        : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-600'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
              <div className="space-y-4 sm:space-y-6">
                <div>
                  <h3 className="font-event font-semibold text-lg sm:text-xl text-white mb-3 sm:mb-4">About this event</h3>
                  <p className="text-gray-300 leading-relaxed text-sm sm:text-base">{event.description}</p>
                </div>
                
                <div>
                  <h3 className="font-event font-semibold text-lg sm:text-xl text-white mb-3 sm:mb-4">Topics</h3>
                  <div className="flex flex-wrap gap-2">
                    {event.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="tag-premium px-3 py-1.5 text-xs rounded-full font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-event font-semibold text-lg sm:text-xl text-white mb-3 sm:mb-4">Event Stats</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-gray-800 rounded-xl border border-gray-700">
                      <div className="text-2xl sm:text-3xl font-bold text-blue-400">{event.registered}</div>
                      <div className="text-xs sm:text-sm text-gray-400 mt-1">Registered</div>
                    </div>
                    <div className="text-center p-4 bg-gray-800 rounded-xl border border-gray-700">
                      <div className="text-2xl sm:text-3xl font-bold text-red-400">{event.likes}</div>
                      <div className="text-xs sm:text-sm text-gray-400 mt-1">Likes</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'agenda' && (
              <div className="space-y-3 sm:space-y-4">
                <h3 className="font-event font-semibold text-lg sm:text-xl text-white mb-3 sm:mb-4">Event Agenda</h3>
                {event.agenda.map((item, index) => (
                  <div key={index} className="flex items-start space-x-3 p-4 bg-gray-800 border border-gray-700 rounded-xl">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center border border-blue-500/30">
                        <Clock className="h-5 w-5 text-blue-400" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-blue-400 text-xs sm:text-sm">{item.time}</div>
                      <div className="font-semibold text-white mt-1 text-base sm:text-lg">{item.title}</div>
                      {item.speaker && (
                        <div className="text-xs sm:text-sm text-gray-400 mt-1">Speaker: {item.speaker}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'speakers' && (
              <div className="space-y-3 sm:space-y-4">
                <h3 className="font-event font-semibold text-lg sm:text-xl text-white mb-3 sm:mb-4">Featured Speakers</h3>
                {event.speakers.map((speaker, index) => (
                  <div key={index} className="flex items-start space-x-3 p-4 bg-gray-800 border border-gray-700 rounded-xl hover:bg-gray-750 transition-colors">
                    <img
                      src={speaker.avatar}
                      alt={speaker.name}
                      className="h-10 w-10 rounded-full border-2 border-gray-600"
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-white text-base sm:text-lg">{speaker.name}</div>
                      <div className="text-xs sm:text-sm text-gray-400 mt-1">{speaker.title}</div>
                    </div>
                    <button className="text-blue-400 hover:text-blue-300 transition-colors">
                      <ExternalLink className="h-3 w-3 sm:h-4 sm:w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-gray-700 p-4 bg-gray-900">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button className="flex items-center text-xs text-gray-400 hover:text-white transition-colors">
                <Download className="h-3 w-3 mr-1" />
                Add to Calendar
              </button>
            </div>
            
            <div className="flex items-center space-x-2">
              {isNearCapacity && (
                <span className="text-xs text-red-400 font-semibold">Almost full!</span>
              )}
              <button className="btn-primary px-4 py-2.5 font-bold text-sm">
                {event.price.isFree 
                  ? 'Register Free' 
                  : `Register - DT${event.price.amount} ${event.price.currency}`
                }
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};