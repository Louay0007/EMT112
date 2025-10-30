import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Users, Heart, Share2, Clock } from 'lucide-react';
import { FeedEvent as Event } from '@/types/feed';
import { getImageUrl } from '@/utils/imageUtils';

interface EventCardProps {
  event: Event;
  viewMode: 'grid' | 'list';
  onClick: () => void;
  onSave: (eventId: string) => void;
  onShare: (eventId: string) => void;
}

export const EventCard: React.FC<EventCardProps> = ({ 
  event, 
  viewMode, 
  onClick, 
  onSave,
  onShare 
}) => {
  const navigate = useNavigate();
  const [isImageLoading, setIsImageLoading] = useState(true);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      day: date.toLocaleDateString('en-US', { day: 'numeric' }),
      month: date.toLocaleDateString('en-US', { month: 'short' }),
      time: date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
    };
  };

  const getFormatBadge = () => {
    if (event.location.isOnline && !event.location.isHybrid) return 'Online';
    if (event.location.isHybrid) return 'Hybrid';
    return 'In-person';
  };

  const startDate = formatDate(event.startDate);
  const registrationRate = Math.round((event.registered / event.capacity) * 100);

  if (viewMode === 'list') {
    return (
      <div 
        className="group bg-slate-900/95 backdrop-blur-sm border border-ieee-blue/30 rounded-2xl shadow-lg hover:shadow-ieee-blue/30 transition-all duration-500 cursor-pointer p-4 sm:p-6 hover:scale-[1.01] hover:border-ieee-blue/50"
        onClick={onClick}
      >
        <div className="flex flex-col sm:flex-row items-start space-y-4 sm:space-y-0 sm:space-x-8">
          <div className="relative flex-shrink-0 w-full sm:w-64">
            <div className="w-full h-40 sm:h-40 rounded-xl overflow-hidden bg-gradient-to-br from-ieee-blue/5 to-ieee-blue/10 border border-ieee-blue/20">
              {isImageLoading && (
                <div className="w-full h-full bg-gradient-to-br from-ieee-blue/10 to-ieee-blue/20 animate-pulse" />
              )}
              <img
                src={getImageUrl(event.image)}
                alt={event.title}
                className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
                  isImageLoading ? 'opacity-0' : 'opacity-100'
                }`}
                onLoad={() => setIsImageLoading(false)}
              />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-event font-bold text-xl sm:text-2xl md:text-3xl text-white group-hover:text-ieee-blue-light transition-colors line-clamp-1 mb-2 sm:mb-3">
                  {event.title}
                </h3>
                <p className="text-sm sm:text-base text-gray-300 line-clamp-2 leading-relaxed mb-4 sm:mb-6">
                  {event.description}
                </p>
              </div>
              
              <div className="flex items-center space-x-2 sm:space-x-4 ml-0 sm:ml-8 mt-4 sm:mt-0">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSave(event.id);
                  }}
                  className={`p-2 sm:p-3 rounded-full transition-all duration-300 shadow-lg border ${
                    event.isSaved 
                      ? 'bg-red-500/90 text-white border-red-500/50 hover:bg-red-600/90' 
                      : 'bg-slate-800/90 text-gray-300 border-slate-700/50 hover:bg-red-500/90 hover:text-white hover:border-red-500/50'
                  }`}
                >
                  <Heart className={`h-5 w-5 ${event.isSaved ? 'fill-current' : ''}`} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onShare(event.id);
                  }}
                  className="p-2 sm:p-3 bg-slate-800/90 text-gray-300 border border-slate-700/50 hover:bg-ieee-blue/20 hover:text-ieee-blue-light hover:border-ieee-blue/30 rounded-full transition-all duration-300 shadow-lg"
                >
                  <Share2 className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 sm:mt-6 text-sm sm:text-base text-gray-300">
              <div className="flex items-center">
                <Clock className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-ieee-blue-light" />
                <span className="font-bold text-base text-white">{startDate.day} {startDate.month}, {startDate.time}</span>
              </div>
              <div className="flex items-center">
                <MapPin className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-green-400" />
                <span className="font-bold text-base text-white">{event.location.isOnline ? 'Online' : event.location.city}</span>
              </div>
              <div className="flex items-center">
                <Users className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-ieee-blue-light" />
                <span className="font-bold text-base text-white">{event.registered}/{event.capacity}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mt-6 sm:mt-8 space-y-4 sm:space-y-0">
              <div className="flex flex-wrap gap-2">
                {event.tags.slice(0, 3).map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1.5 bg-ieee-blue/20 text-ieee-blue-light text-xs rounded-full font-bold border border-ieee-blue/30 hover:bg-ieee-blue/30 transition-colors"
                  >
                    {tag}
                  </span>
                ))}
                {event.tags.length > 3 && (
                  <span className="px-3 py-1.5 bg-slate-700 text-gray-300 text-xs rounded-full font-bold border border-slate-600">
                    +{event.tags.length - 3} more
                  </span>
                )}
              </div>
              
              <button className="px-6 py-3 text-sm font-bold text-white rounded-xl transition-all duration-300 
                bg-gradient-to-r from-ieee-blue to-ieee-blue-dark hover:from-ieee-blue-light hover:to-ieee-blue
                transform hover:scale-105 hover:shadow-lg hover:shadow-ieee-blue/25
                focus:ring-2 focus:ring-ieee-blue/50 focus:ring-offset-2 focus:ring-offset-slate-800">
                {event.price.isFree ? 'Register Free' : `Register - ${event.price.amount} DT`}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="group relative bg-slate-900/95 backdrop-blur-sm border border-ieee-blue/30 rounded-2xl shadow-lg hover:shadow-ieee-blue/30 transition-all duration-500 cursor-pointer overflow-hidden hover:scale-[1.02] hover:border-ieee-blue/50"
      onClick={onClick}
    >
      {/* Gradient overlay for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent z-10 pointer-events-none" />
      
      <div className="relative">
        <div className="w-full bg-gradient-to-br from-ieee-blue/5 to-ieee-blue/10 h-56 sm:h-72 md:h-80 overflow-hidden">
          {isImageLoading && (
            <div className="w-full h-full bg-gradient-to-br from-ieee-blue/10 to-ieee-blue/20 animate-pulse" />
          )}
          <img
            src={getImageUrl(event.image)}
            alt={event.title}
            className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
              isImageLoading ? 'opacity-0' : 'opacity-100'
            }`}
            onLoad={() => setIsImageLoading(false)}
          />
        </div>
        
        {/* Action Buttons */}
        <div className="absolute top-4 right-4 z-20 flex space-x-2">
          <span className="px-3 py-1.5 text-xs font-bold bg-slate-800/90 text-ieee-blue-light rounded-full backdrop-blur-sm border border-ieee-blue/30 shadow-lg">
            {getFormatBadge()}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSave(event.id);
            }}
            className={`p-2 rounded-full backdrop-blur-sm transition-all duration-300 shadow-lg border ${
              event.isSaved 
                ? 'bg-red-500/90 text-white border-red-500/50 hover:bg-red-600/90' 
                : 'bg-slate-800/90 text-gray-300 border-slate-700/50 hover:bg-red-500/90 hover:text-white hover:border-red-500/50'
            }`}
          >
            <Heart className={`h-4 w-4 ${event.isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Date Badge */}
        <div className="absolute bottom-4 left-4 z-20 bg-slate-800/95 backdrop-blur-sm rounded-xl p-3 text-center min-w-[70px] shadow-lg border border-ieee-blue/30">
          <div className="text-xl font-bold text-ieee-blue-light">{startDate.day}</div>
          <div className="text-xs font-semibold text-ieee-blue-light/70 uppercase tracking-wide">{startDate.month}</div>
        </div>

      </div>

      <div className="p-4 sm:p-6 bg-slate-800/95 backdrop-blur-sm">
        {/* Title */}
        <h3 className="font-event font-bold text-xl sm:text-2xl text-white group-hover:text-ieee-blue-light transition-colors mb-3 sm:mb-4 line-clamp-2 leading-tight">
          {event.title}
        </h3>

        {/* Event Details */}
        <div className="space-y-2 sm:space-y-3 mb-3 sm:mb-4">
          <div className="flex items-center text-sm sm:text-base text-gray-300">
            <Clock className="h-4 w-4 sm:h-5 sm:w-5 mr-3 text-ieee-blue-light" />
            <span className="font-semibold text-base text-white">{startDate.time}</span>
          </div>
          
          <div className="flex items-center text-sm sm:text-base text-gray-300">
            <MapPin className="h-4 w-4 sm:h-5 sm:w-5 mr-3 text-green-400" />
            <span className="truncate font-semibold text-base text-white">{event.location.isOnline ? 'Online Event' : event.location.name}</span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/user/${event.organizer.id}`);
            }}
            className="flex items-center text-sm sm:text-base text-gray-300 hover:text-white transition-colors group"
          >
            <img
              src={getImageUrl(event.organizer.avatar)}
              alt={event.organizer.name}
              className="h-6 w-6 sm:h-7 sm:w-7 rounded-full mr-3 border-2 border-ieee-blue/30 group-hover:border-ieee-blue transition-colors"
            />
            <span className="truncate font-semibold text-base text-white group-hover:text-ieee-blue transition-colors">{event.organizer.name}</span>
          </button>
        </div>

        {/* Description */}
        <p className="text-sm text-gray-300 mb-3 sm:mb-4 line-clamp-2 leading-relaxed">
          {event.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-3 sm:mb-4">
          {event.tags.slice(0, 2).map((tag, index) => (
            <span
              key={index}
              className="px-3 py-1.5 bg-ieee-blue/20 text-ieee-blue-light text-xs rounded-full font-bold border border-ieee-blue/30 hover:bg-ieee-blue/30 transition-colors"
            >
              {tag}
            </span>
          ))}
          {event.tags.length > 2 && (
            <span className="px-3 py-1.5 bg-slate-700 text-gray-300 text-xs rounded-full font-bold border border-slate-600">
              +{event.tags.length - 2}
            </span>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between text-sm sm:text-base mb-4 sm:mb-6">
          <div className="flex items-center text-gray-300">
            <Users className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-ieee-blue-light" />
            <span className="font-bold text-base text-white">{event.registered}/{event.capacity}</span>
          </div>
          <div className={`text-xs px-2 py-1 rounded-full font-bold border ${
            registrationRate >= 90 ? 'bg-red-900/50 text-red-300 border-red-700' :
            registrationRate >= 70 ? 'bg-yellow-900/50 text-yellow-300 border-yellow-700' :
            'bg-green-900/50 text-green-300 border-green-700'
          }`}>
            {registrationRate}% full
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-3">
          <button
            disabled={!event.registrationOpen}
            className={`flex-1 py-2.5 sm:py-3 px-4 text-sm font-bold text-white rounded-xl transition-all duration-300
            ${event.registrationOpen ? 'bg-gradient-to-r from-ieee-blue to-ieee-blue-dark hover:from-ieee-blue-light hover:to-ieee-blue transform hover:scale-105 hover:shadow-lg hover:shadow-ieee-blue/25' : 'bg-slate-600 cursor-not-allowed'}
            focus:ring-2 focus:ring-ieee-blue/50 focus:ring-offset-2 focus:ring-offset-slate-800`}
          >
            {event.registrationOpen ? (event.price.isFree ? 'Register Free' : `Register - ${event.price.amount} DT`) : 'Registration Coming Soon'}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onShare(event.id);
            }}
            className="p-2.5 sm:p-3 bg-slate-700 hover:bg-ieee-blue/20 text-gray-300 hover:text-ieee-blue-light rounded-xl border border-slate-600 hover:border-ieee-blue/30 transition-all duration-300"
          >
            <Share2 className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};