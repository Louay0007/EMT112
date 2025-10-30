import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { getImageUrl } from "@/utils/imageUtils";
import {
  User,
  Eye,
  MapPin,
  Users,
  Award,
  Mail,
  Calendar,
  Star,
  TrendingUp,
  Building,
  Globe,
  Image as ImageIcon,
  Link as LinkIcon,
  Facebook,
  Instagram,
  Phone,
  ArrowLeft,
  Share2,
  MoreVertical,
  ExternalLink
} from "lucide-react";
import ieeeLogoUrl from "/ieeelogo.png";
import { useQuery } from "@tanstack/react-query";
import publicApi, { type PublicOrganizerProfile, PublicEvent } from "@/services/publicApi";
import { toast } from "sonner";

export default function PublicOrganizerProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();


  const { data: profile, isLoading: profileLoading, error: profileError } = useQuery<PublicOrganizerProfile>({
    queryKey: ['publicOrganizerProfile', id],
    queryFn: () => publicApi.getOrganizerProfile(id!),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });

 
  const { data: events = [], isLoading: eventsLoading } = useQuery({
    queryKey: ['publicOrganizerEvents', id],
    queryFn: () => publicApi.getOrganizerEvents(id!),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, 
  });

  
  const stats = {
    totalEvents: events.length,
    totalAttendees: events.reduce((sum, event) => sum + (event.registrationsCount || 0), 0),
    averageRating: events.length > 0 ? events.reduce((sum, event) => sum + (event.rating || 0), 0) / events.length : 0
  };

  const recentEvents = events.slice(0, 6); 

  const handleEventClick = (event: PublicEvent) => {
    navigate(`/event/${event.slug || event._id}`);
  };

  const loading = profileLoading || eventsLoading;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50/50 flex items-center justify-center p-4">
        <div className="text-center max-w-sm mx-auto">
          <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-4 border-blue-900 border-t-transparent mx-auto mb-4 sm:mb-6"></div>
          <h3 className="text-lg sm:text-xl font-semibold text-blue-900 mb-2">Loading Profile</h3>
          <p className="text-sm sm:text-base text-blue-700">Please wait while we fetch the data...</p>
        </div>
      </div>
    );
  }

  if (profileError || !profile) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="text-center max-w-sm mx-auto">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
            <User className="w-6 h-6 sm:w-8 sm:h-8 text-red-600" />
          </div>
          <h3 className="text-lg sm:text-xl font-semibold text-red-600 mb-2">Profile Not Found</h3>
          <p className="text-sm sm:text-base text-gray-500 mb-4">The organizer profile you're looking for doesn't exist or is not available.</p>
          <button
            onClick={() => window.history.back()}
            className="px-4 py-2 text-sm sm:text-base bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50/50">
      <div className="max-w-6xl mx-auto">
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-2xl border-b border-blue-200/60 shadow-lg shadow-blue-900/5 md:hidden">
          <div className="px-4 py-4">
            <div className="flex items-center justify-between">
            
              <div className="flex items-center gap-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate(-1)}
                  className="p-3 hover:bg-blue-100/80 rounded-full transition-all duration-300 group backdrop-blur-sm"
                  aria-label="Go back"
                >
                  <ArrowLeft className="w-4 h-4 text-blue-700 group-hover:text-blue-900 transition-all duration-300 group-hover:scale-110" />
                </Button>

           
                <div className="relative">
                  <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-white shadow-xl bg-white ring-1 ring-blue-200/50 hover:ring-blue-300/70 transition-all duration-300">
                    {profile.logoUrl ? (
                      <img
                        src={profile.logoUrl}
                        alt={`${profile.name} logo`}
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                    ) : null}
                    <div className={`w-full h-full bg-gradient-to-br from-blue-800 via-blue-900 to-blue-900 flex items-center justify-center text-white font-bold shadow-inner ${profile.logoUrl ? 'hidden' : ''}`}>
                      <span className="text-base font-semibold tracking-wide">
                        {profile.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </span>
                    </div>
                  </div>
                
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 rounded-full border-2 border-white flex items-center justify-center shadow-lg shadow-amber-400/30 ring-1 ring-white/50">
                    <Award className="w-2 h-2 text-white drop-shadow-sm" />
                  </div>
                </div>
              </div>

  
              <div className="flex items-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: profile.name,
                        text: `Check out ${profile.name} - Event Organizer`,
                        url: window.location.href,
                      });
                    } else {
                      navigator.clipboard.writeText(window.location.href);
                      toast.success('Profile link copied to clipboard!');
                    }
                  }}
                  className="p-3 hover:bg-blue-100/80 rounded-full transition-all duration-300 group backdrop-blur-sm"
                  aria-label="Share profile"
                >
                  <Share2 className="w-4 h-4 text-blue-700 group-hover:text-blue-900 transition-all duration-300 group-hover:scale-110" />
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content - Mobile Optimized Width */}
        <div className="px-3 sm:px-4 lg:px-6 py-2 sm:py-3 lg:py-4 space-y-4 sm:space-y-5 lg:space-y-6">
        {/* Hero Section with Premium Design */}
        <div className="relative -mx-3 sm:-mx-4 lg:mx-0 mt-2 sm:mt-3 lg:mt-4">
          {/* Premium Background with Multiple Layers */}
          <div className="relative h-40 sm:h-48 md:h-56 lg:h-64 rounded-none sm:rounded-2xl lg:rounded-3xl overflow-hidden shadow-xl">
            {profile.bannerUrl ? (
              <img
                src={profile.bannerUrl}
                alt="Profile Banner"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 hover:scale-105"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900" />
            )}

            {/* Multi-layer gradient overlay for depth */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 via-blue-800/30 to-blue-900/50"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-blue-950/80 via-blue-900/30 to-transparent"></div>

            {/* Sophisticated decorative elements */}
            <div className="absolute top-6 right-6 w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 bg-gradient-to-br from-white/8 to-white/4 rounded-full blur-2xl animate-pulse"></div>
            <div className="absolute bottom-6 left-6 w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 bg-gradient-to-tr from-blue-400/10 to-indigo-400/8 rounded-full blur-xl"></div>
            <div className="absolute top-1/2 left-1/3 w-12 h-12 sm:w-16 sm:h-16 bg-white/5 rounded-full blur-lg"></div>

            {/* Subtle geometric pattern */}
            <div className="absolute inset-0 opacity-5">
              <div className="absolute top-8 left-8 w-32 h-32 border border-white/20 rotate-45"></div>
              <div className="absolute bottom-12 right-12 w-24 h-24 border border-white/15 -rotate-12"></div>
            </div>

            {/* Profile Info Overlay with Enhanced Typography */}
            <div className="absolute bottom-0 left-0 right-0 px-3 sm:px-4 md:px-6 lg:px-8 pt-4 sm:pt-6 md:pt-8 lg:pt-10 pb-4 sm:pb-6 md:pb-8 lg:pb-6">
              <div className="flex flex-col md:flex-row items-start md:items-end gap-3 sm:gap-4 lg:gap-6">
                {/* Premium Profile Image */}
                <div className="relative flex-shrink-0 group">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-32 lg:h-32 rounded-full overflow-hidden border-3 border-white/90 shadow-xl bg-white ring-2 ring-white/50 group-hover:ring-blue-200/50 transition-all duration-500">
                    {profile.logoUrl ? (
                      <img
                        src={profile.logoUrl}
                        alt={profile.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-800 via-blue-900 to-blue-900 flex items-center justify-center text-white text-lg sm:text-xl lg:text-2xl font-bold shadow-xl">
                        {profile.name.split(' ').map(n => n[0]).join('')}
                      </div>
                    )}
                  </div>
                  {/* Enhanced Premium badge */}
                  <div className="absolute -top-1.5 -right-1.5 w-6 h-6 sm:w-7 sm:h-7 bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 rounded-full border-2 border-white flex items-center justify-center shadow-xl shadow-amber-400/40 ring-2 ring-white/70 hover:scale-110 transition-transform duration-300">
                    <Award className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white drop-shadow-sm" />
                  </div>
                </div>

                {/* Enhanced Profile Details */}
                <div className="flex-1 text-white min-w-0">
                  <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 sm:gap-4">
                    <div className="min-w-0 flex-1">
                      <h1 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold mb-1 sm:mb-1.5 text-white drop-shadow-xl break-words leading-tight tracking-tight">
                        {profile.name}
                      </h1>
                      <p className="text-xs sm:text-sm md:text-base text-white/95 mb-1 drop-shadow-lg break-words font-medium leading-relaxed">
                        {profile.title || 'Professional Event Organizer'}
                      </p>
                      <div className="flex items-center gap-2.5 text-sm text-white/85 mb-3 sm:mb-4 drop-shadow-lg">
                        <div className="p-1.5 bg-white/20 backdrop-blur-sm rounded-full">
                          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                        </div>
                        <span className="break-words font-medium">{profile.location}</span>
                      </div>

                      {/* Premium Quick Stats with Glass Morphism */}
                      <div className="flex flex-wrap gap-2 sm:gap-2.5 text-xs sm:text-sm">
                        <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur-md rounded-full px-3 sm:px-4 py-1.5 sm:py-2 border border-white/20 hover:bg-white/20 transition-all duration-300 group cursor-pointer">
                          <div className="p-1 bg-white/20 rounded-full group-hover:bg-white/30 transition-colors">
                            <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          </div>
                          <span className="font-semibold tracking-wide">{stats.totalEvents} Events</span>
                        </div>
                        <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur-md rounded-full px-3 sm:px-4 py-1.5 sm:py-2 border border-white/20 hover:bg-white/20 transition-all duration-300 group cursor-pointer">
                          <div className="p-1 bg-white/20 rounded-full group-hover:bg-white/30 transition-colors">
                            <Users className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          </div>
                          <span className="font-semibold tracking-wide">{stats.totalAttendees.toLocaleString()} Attendees</span>
                        </div>
                        <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur-md rounded-full px-3 sm:px-4 py-1.5 sm:py-2 border border-white/20 hover:bg-white/20 transition-all duration-300 group cursor-pointer">
                          <div className="p-1 bg-white/20 rounded-full group-hover:bg-white/30 transition-colors">
                            <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
                          </div>
                          <div className="flex items-center gap-1">
                            {stats.averageRating > 0 ? (
                              <>
                                <span className="font-bold tracking-wide">{stats.averageRating.toFixed(1)}</span>
                                <span className="text-white/80 text-xs">({events.reduce((sum, e) => sum + (e.feedbackCount || 0), 0)} reviews)</span>
                              </>
                            ) : (
                              <span className="font-semibold tracking-wide">New Organizer</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Premium Stats Cards with Enhanced Styling */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          <Card className="bg-white/90 backdrop-blur-sm rounded-xl sm:rounded-2xl shadow-md hover:shadow-lg border border-blue-200/60 hover:border-blue-300/70 transition-all duration-300 group hover:-translate-y-1">
            <CardContent className="p-4 sm:p-5 lg:p-6 relative overflow-hidden">
              {/* Subtle background gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

              <div className="relative flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-bold text-blue-700 mb-2 truncate tracking-wide">Total Events</p>
                  <p className="text-lg sm:text-xl lg:text-2xl font-bold text-blue-900 leading-none mb-1">{stats.totalEvents}</p>
                  <p className="text-xs text-blue-600 font-medium">Professional Events</p>
                </div>
                <div className="p-2 sm:p-3 bg-gradient-to-br from-blue-900 to-blue-800 rounded-xl group-hover:scale-110 transition-all duration-300 flex-shrink-0 ml-3 shadow-lg shadow-blue-900/25">
                  <Calendar className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/90 backdrop-blur-sm rounded-xl sm:rounded-2xl shadow-md hover:shadow-lg border border-blue-200/60 hover:border-blue-300/70 transition-all duration-300 group hover:-translate-y-1">
            <CardContent className="p-4 sm:p-5 lg:p-6 relative overflow-hidden">
              {/* Subtle background gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

              <div className="relative flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-bold text-blue-700 mb-2 truncate tracking-wide">Total Attendees</p>
                  <p className="text-lg sm:text-xl lg:text-2xl font-bold text-blue-900 leading-none mb-1">{stats.totalAttendees.toLocaleString()}</p>
                  <p className="text-xs text-blue-600 font-medium">Community Members</p>
                </div>
                <div className="p-2 sm:p-3 bg-gradient-to-br from-blue-900 to-blue-800 rounded-xl group-hover:scale-110 transition-all duration-300 flex-shrink-0 ml-3 shadow-lg shadow-blue-900/25">
                  <Users className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/90 backdrop-blur-sm rounded-xl sm:rounded-2xl shadow-md hover:shadow-lg border border-blue-200/60 hover:border-blue-300/70 transition-all duration-300 group hover:-translate-y-1 col-span-1 sm:col-span-2">
            <CardContent className="p-4 sm:p-5 lg:p-6 relative overflow-hidden">
              {/* Subtle background gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

              <div className="relative flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-bold text-blue-700 mb-2 truncate tracking-wide">Average Rating</p>
                  <div className="flex items-center gap-2 mb-2">
                    <p className="text-lg sm:text-xl lg:text-2xl font-bold text-blue-900 leading-none">
                      {stats.averageRating > 0 ? `${stats.averageRating.toFixed(1)}` : 'N/A'}
                    </p>
                    {stats.averageRating > 0 && (
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3 h-3 sm:w-4 sm:h-4 ${
                              star <= Math.round(stats.averageRating)
                                ? 'text-blue-600 fill-current'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-blue-600 font-medium">
                    {stats.averageRating > 0 
                      ? `${events.reduce((sum, e) => sum + (e.feedbackCount || 0), 0)} total reviews` 
                      : 'No reviews yet'}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-gradient-to-br from-blue-900 to-blue-800 rounded-xl group-hover:scale-110 transition-all duration-300 flex-shrink-0 ml-3 shadow-lg shadow-blue-900/25">
                  <Star className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white fill-current" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Premium Content Grid - Mobile Optimized */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-5 lg:space-y-6">
            {/* About Section with Premium Styling */}
            <Card className="bg-white/95 backdrop-blur-sm rounded-xl sm:rounded-2xl shadow-md hover:shadow-lg border border-blue-200/60 hover:border-blue-300/70 transition-all duration-300 group hover:-translate-y-0.5">
              <CardHeader className="pb-3 sm:pb-4 relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-900/5 to-blue-800/5 rounded-t-xl sm:rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <CardTitle className="relative text-base sm:text-lg lg:text-xl font-bold text-blue-900 flex items-center gap-2 sm:gap-3">
                  <div className="p-1.5 sm:p-2 bg-gradient-to-br from-blue-900 to-blue-800 rounded-lg shadow-lg shadow-blue-900/25">
                    <User className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  About Me
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 sm:px-6">
                <p className="text-sm sm:text-base lg:text-lg text-blue-800 leading-relaxed font-medium">
                  {profile.bio || 'No bio available.'}
                </p>
              </CardContent>
            </Card>

            {/* Recent Events Section with Enhanced Design */}
            <Card className="bg-white/95 backdrop-blur-sm rounded-xl sm:rounded-2xl shadow-md hover:shadow-lg border border-blue-200/60 hover:border-blue-300/70 transition-all duration-300 group hover:-translate-y-0.5">
              <CardHeader className="pb-3 sm:pb-4 relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-900/5 to-blue-800/5 rounded-t-xl sm:rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <CardTitle className="relative text-base sm:text-lg lg:text-xl font-bold text-blue-900 flex items-center gap-2 sm:gap-3">
                  <div className="p-1.5 sm:p-2 bg-gradient-to-br from-blue-900 to-blue-800 rounded-lg shadow-lg shadow-blue-900/25">
                    <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  Recent Events
                </CardTitle>
                <CardDescription className="relative text-xs sm:text-sm text-blue-700 font-medium">Events organized by this organizer</CardDescription>
              </CardHeader>
              <CardContent className="px-4 sm:px-6">
                {recentEvents.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    {recentEvents.map((event: PublicEvent) => (
                      <div
                        key={event._id || event.id}
                        className="group cursor-pointer hover:scale-105 transition-all duration-300 active:scale-95 hover:-translate-y-1"
                        onClick={() => handleEventClick(event)}
                      >
                        <div className="aspect-video rounded-lg sm:rounded-xl mb-3 sm:mb-4 overflow-hidden relative shadow-lg group-hover:shadow-xl transition-all duration-500 border border-slate-200/50 group-hover:border-slate-300/70">
                          {event.bannerUrl ? (
                            <>
                              <img
                                src={getImageUrl(event.bannerUrl)}
                                alt={event.title}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                            </>
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-slate-600 via-blue-600 to-indigo-700 flex items-center justify-center relative">
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                              <div className="absolute inset-0 flex items-center justify-center">
                                <img src={ieeeLogoUrl} alt="IEEE" className="w-12 h-12 sm:w-16 sm:h-16 opacity-90 group-hover:opacity-100 transition-opacity duration-300" />
                              </div>
                            </div>
                          )}
                          <div className="absolute top-2 right-2 sm:top-3 sm:right-3">
                            <Badge
                              variant={event.status === 'COMPLETED' ? 'secondary' : 'default'}
                              className="text-xs bg-white/95 backdrop-blur-sm text-slate-800 shadow-lg border-0 font-semibold"
                            >
                              {event.status}
                            </Badge>
                          </div>
                          <div className="absolute bottom-2 left-2 right-2 sm:bottom-3 sm:left-3 sm:right-3 text-white">
                            <h4 className="font-bold text-xs sm:text-sm group-hover:text-blue-200 transition-colors leading-tight line-clamp-2 mb-1">
                              {event.title}
                            </h4>
                            <p className="text-xs text-white/90 font-medium">
                              {event.date ? new Date(event.date).toLocaleDateString() : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-xs text-blue-800 bg-blue-50 rounded-lg px-3 py-2 border border-blue-200">
                          <span className="flex items-center gap-1.5 font-medium">
                            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                            <Users className="w-3 h-3" />
                            {event.registrationsCount || 0}
                          </span>
                          <span className="flex items-center gap-1.5 font-medium">
                            <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
                            <Star className="w-3 h-3 text-amber-500" />
                            {event.rating ? event.rating.toFixed(1) : 'N/A'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 sm:py-10">
                    <div className="p-3 sm:p-4 bg-blue-100 rounded-full mb-3 sm:mb-4 mx-auto w-fit">
                      <Calendar className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600" />
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-blue-900 mb-2">No Events Yet</h3>
                    <p className="text-xs sm:text-sm text-blue-700">This organizer hasn't organized any public events yet.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Premium Sidebar */}
          <div className="space-y-4 sm:space-y-5 lg:space-y-6">
            {/* Contact Information with Enhanced Styling */}
            <Card className="bg-white/95 backdrop-blur-sm rounded-xl sm:rounded-2xl shadow-md hover:shadow-lg border border-blue-200/60 hover:border-blue-300/70 transition-all duration-300 group hover:-translate-y-0.5">
              <CardHeader className="pb-3 sm:pb-4 relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-900/5 to-blue-800/5 rounded-t-xl sm:rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <CardTitle className="relative text-base sm:text-lg lg:text-xl font-bold text-blue-900 flex items-center gap-2 sm:gap-3">
                  <div className="p-1.5 sm:p-2 bg-gradient-to-br from-blue-900 to-blue-800 rounded-lg shadow-lg shadow-blue-900/25">
                    <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4 px-4 sm:px-6">
                <div className="flex items-center gap-3 sm:gap-4 p-2 sm:p-3 bg-gradient-to-r from-blue-50 to-white rounded-lg sm:rounded-xl border border-blue-200/50 hover:border-blue-300/50 transition-all duration-300">
                  <div className="p-1.5 sm:p-2 bg-gradient-to-br from-blue-900 to-blue-800 rounded-md sm:rounded-lg flex-shrink-0 shadow-lg shadow-blue-900/25">
                    <Mail className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-semibold text-blue-900 truncate">Contact via email</p>
                    <p className="text-xs text-blue-700 font-medium">Email Address</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-gradient-to-r from-blue-50 to-white rounded-lg border border-blue-200/50 hover:border-blue-300/50 transition-all duration-300">
                  <div className="p-1.5 sm:p-2 bg-gradient-to-br from-blue-900 to-blue-800 rounded-md flex-shrink-0 shadow-md shadow-blue-900/25">
                    <Building className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-semibold text-blue-900 break-words">{profile.location}</p>
                    <p className="text-xs text-blue-700 font-medium">Location</p>
                  </div>
                </div>

                {profile.mobilePhone && (
                  <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-gradient-to-r from-blue-50 to-white rounded-lg border border-blue-200/50 hover:border-blue-300/50 transition-all duration-300">
                    <div className="p-1.5 sm:p-2 bg-gradient-to-br from-blue-900 to-blue-800 rounded-md flex-shrink-0 shadow-md shadow-blue-900/25">
                      <Phone className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-semibold text-blue-900 break-words">{profile.mobilePhone}</p>
                      <p className="text-xs text-blue-700 font-medium">Mobile Phone</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Achievements with Premium Design */}
            <Card className="bg-white/90 backdrop-blur-sm rounded-xl sm:rounded-2xl shadow-md hover:shadow-lg border border-blue-200/60 hover:border-blue-300/70 transition-all duration-300 group hover:-translate-y-0.5">
              <CardHeader className="pb-3 sm:pb-4 relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-900/10 to-blue-800/10 rounded-t-xl sm:rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <CardTitle className="relative text-base sm:text-lg lg:text-xl font-bold text-blue-900 flex items-center gap-2 sm:gap-3">
                  <div className="p-1.5 sm:p-2 bg-gradient-to-br from-blue-900 to-blue-800 rounded-lg shadow-lg shadow-blue-900/25">
                    <Award className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  Achievements
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 sm:space-y-3 px-4 sm:px-6">
                {profile.achievements && profile.achievements.length > 0 ? (
                  profile.achievements.map((ach, idx) => (
                    <div key={idx} className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-gradient-to-r from-blue-50 via-blue-50 to-white rounded-lg border border-blue-200/50 hover:border-blue-300/70 transition-all duration-300 group hover:shadow-md hover:-translate-y-0.5">
                      <div className="p-1.5 sm:p-2 bg-gradient-to-br from-blue-900 to-blue-800 rounded-md flex-shrink-0 shadow-md shadow-blue-900/25 group-hover:scale-110 transition-transform duration-300">
                        <Award className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-blue-900 leading-tight flex-1">{ach}</span>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-6 sm:py-8 text-center">
                    <div className="p-3 sm:p-4 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full mb-3 sm:mb-4 shadow-inner">
                      <Award className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" />
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-blue-900 mb-2">No Achievements Yet</h3>
                    <p className="text-xs sm:text-sm text-blue-700">Great organizers build their legacy over time</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Social Media Footer - Mobile Optimized */}
        {(profile.facebookLink || profile.instagramLink || profile.websiteLink) && (
          <div className="mt-6 sm:mt-8 lg:mt-10">
            <Card className="bg-gradient-to-r from-blue-50 to-white rounded-2xl sm:rounded-3xl shadow-lg border border-blue-200/60 overflow-hidden">
              <div className="bg-gradient-to-r p-0.5 sm:p-1">
                <div className="bg-gradient-to-r from-blue-50 to-white rounded-xl sm:rounded-2xl">
                  <CardHeader className="pb-4 sm:pb-5 pt-5 sm:pt-6 text-center px-4 sm:px-6 lg:px-8">
                    <CardTitle className="text-base sm:text-lg lg:text-xl font-bold text-blue-900 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3">
                      <div className="p-1.5 sm:p-2 bg-gradient-to-r from-blue-900 to-blue-800 rounded-lg sm:rounded-xl shadow-md">
                        <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                      </div>
                      <div>
                        <span className="text-blue-900">
                          Connect With Us
                        </span>
                        <p className="text-xs text-blue-700 font-normal mt-0.5">Follow us on social media</p>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 sm:px-6 lg:px-8 pb-5 sm:pb-6">
                    <div className="flex flex-col sm:flex-row justify-center items-center gap-3 sm:gap-4">
                      {profile.facebookLink && (
                        <a
                          href={profile.facebookLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-center gap-3 sm:gap-4 bg-white hover:bg-blue-50 rounded-xl sm:rounded-2xl border border-blue-200 hover:border-blue-300 px-4 sm:px-6 py-3 sm:py-4 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/20 hover:-translate-y-1 min-w-[140px] sm:min-w-[180px] w-full sm:w-auto"
                        >
                          <div className="p-2 sm:p-3 bg-blue-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300 flex-shrink-0">
                            <Facebook className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                          </div>
                          <div className="text-left min-w-0 flex-1">
                            <p className="font-bold text-blue-900 text-sm sm:text-base group-hover:text-blue-800 truncate">Facebook</p>
                            <p className="text-xs sm:text-sm text-blue-700 font-medium">Visit our page</p>
                          </div>
                        </a>
                      )}

                      {profile.instagramLink && (
                        <a
                          href={profile.instagramLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-center gap-3 sm:gap-4 bg-white hover:bg-purple-50 rounded-xl sm:rounded-2xl border border-purple-200 hover:border-purple-300 px-4 sm:px-6 py-3 sm:py-4 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/20 hover:-translate-y-1 min-w-[140px] sm:min-w-[180px] w-full sm:w-auto"
                        >
                          <div className="p-2 sm:p-3 bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300 flex-shrink-0">
                            <Instagram className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                          </div>
                          <div className="text-left min-w-0 flex-1">
                            <p className="font-bold text-purple-900 text-sm sm:text-base group-hover:text-purple-800 truncate">Instagram</p>
                            <p className="text-xs sm:text-sm text-purple-700 font-medium">Follow us</p>
                          </div>
                        </a>
                      )}

                      {profile.websiteLink && (
                        <a
                          href={profile.websiteLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-center gap-3 sm:gap-4 bg-white hover:bg-blue-50 rounded-xl sm:rounded-2xl border border-blue-200 hover:border-blue-300 px-4 sm:px-6 py-3 sm:py-4 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/20 hover:-translate-y-1 min-w-[140px] sm:min-w-[180px] w-full sm:w-auto"
                        >
                          <div className="p-2 sm:p-3 bg-gradient-to-br from-blue-900 to-blue-800 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300 flex-shrink-0">
                            <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                          </div>
                          <div className="text-left min-w-0 flex-1">
                            <p className="font-bold text-blue-900 text-sm sm:text-base group-hover:text-blue-800 truncate">Website</p>
                            <p className="text-xs sm:text-sm text-blue-700 font-medium">Visit our site</p>
                          </div>
                        </a>
                      )}
                    </div>
                  </CardContent>
                </div>
              </div>
            </Card>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
