import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import OrganizerLayout from "@/components/organizer/OrganizerLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getImageUrl } from "@/utils/imageUtils";
import {
  User,
  Edit,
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
  Share2,
  Download,
  Settings,
  Facebook,
  Instagram,
  Phone
} from "lucide-react";
import ieeeLogoUrl from "/ieeelogo.png";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import organizerApi, { OrganizerProfile } from "@/services/organizerApi";
import { toast } from "sonner";
import EditProfileFormLive from "@/components/organizer/EditProfileFormLive";

export default function Profile() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("private");

  // Fetch profile data with React Query
  const { data: profile, isLoading: profileLoading, error: profileError } = useQuery<OrganizerProfile>({
    queryKey: ['organizerProfile'],
    queryFn: organizerApi.getProfile,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch events data
  const { data: events = [], isLoading: eventsLoading } = useQuery({
    queryKey: ['organizerEvents'],
    queryFn: organizerApi.getEvents,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Calculate stats from events data
  const stats = {
    totalEvents: events.length,
    totalAttendees: events.reduce((sum, event) => sum + (event.registrationsCount || 0), 0),
    averageRating: events.length > 0 ? events.reduce((sum, event) => sum + (event.rating || 0), 0) / events.length : 0
  };

  const recentEvents = events.slice(0, 6); // Get first 6 events as recent

  // Check for edit parameter and enable editing mode automatically
  useEffect(() => {
    const editParam = searchParams.get('edit');
    if (editParam === 'true') {
      setIsEditing(true);
      searchParams.delete('edit');
      setSearchParams(searchParams);
    }
  }, [searchParams, setSearchParams]);

  const handleProfileSave = (updatedProfile: OrganizerProfile) => {
    setIsEditing(false);
    toast.success("Profile updated successfully!");
  };

  const handleProfileCancel = () => {
    setIsEditing(false);
  };

  const ProfileView = ({ isPublicView = false }: { isPublicView?: boolean }) => {
    const navigate = useNavigate();
    
    if (!profile) return null;

    const handleEventClick = (event: any) => {
      navigate(`/event/${event.slug || event._id}`);
    };

    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 sm:space-y-8">
          {/* Hero Section with Enhanced Design */}
          <div className="relative -mx-4 sm:mx-0 mt-4 sm:mt-6">
            {/* Background Banner */}
            <div className="relative h-64 sm:h-72 lg:h-96 rounded-none sm:rounded-3xl overflow-hidden sm:shadow-2xl">
              {profile.bannerUrl ? (
                <img 
                  src={profile.bannerUrl} 
                  alt="Profile Banner" 
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-blue-800" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
              
              {/* Floating Elements */}
              <div className="absolute top-3 right-3 hidden sm:flex gap-2 md:gap-3">
                {!isPublicView && !isEditing && (
                  <>
                    <Button 
                      variant="secondary" 
                      size="sm"
                      className="bg-white/30 backdrop-blur-sm border-white/40 text-white hover:bg-white/40 font-medium"
                    >
                      <Share2 className="w-4 h-4 mr-2" />
                      Share
                    </Button>
                    <Button 
                      variant="secondary" 
                      size="sm"
                      className="bg-white/30 backdrop-blur-sm border-white/40 text-white hover:bg-white/40 font-medium"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                    <Button 
                      onClick={() => setIsEditing(true)}
                      className="bg-white text-blue-600 hover:bg-blue-50 shadow-lg border border-blue-200"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Profile
                    </Button>
                  </>
                )}
              </div>

              {/* Mobile action bar moved outside of card (removed from overlay) */}

              {/* Profile Info Overlay */}
              <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-8 pt-8 sm:pt-12 pb-16 sm:pb-10">
                <div className="flex flex-col lg:flex-row items-start lg:items-end gap-6 lg:gap-8">
                  {/* Profile Image */}
                  <div className="relative">
                    <div className="w-28 h-28 sm:w-36 sm:h-36 lg:w-48 lg:h-48 rounded-full overflow-hidden border-4 border-white shadow-2xl">
                      {profile.logoUrl ? (
                        <img 
                          src={profile.logoUrl} 
                          alt={profile.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-blue-600 flex items-center justify-center text-white text-6xl font-bold">
                {profile.name.split(' ').map(n => n[0]).join('')}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Profile Details */}
                  <div className="flex-1 text-white">
                    <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                      <div>
                        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-1 sm:mb-2 text-white drop-shadow-lg break-words">{profile.name}</h1>
                        <p className="text-base sm:text-lg text-white mb-1 drop-shadow-md break-words">{profile.title}</p>
                        <p className="text-sm sm:text-lg text-white mb-2 drop-shadow-md break-words">{profile.location}</p>
                        {profile.mobilePhone && (
                          <p className="text-sm sm:text-lg text-white mb-4 drop-shadow-md">{profile.mobilePhone}</p>
                        )}
                        
                        {/* Quick Stats */}
                        <div className="flex flex-nowrap sm:flex-wrap gap-2 sm:gap-4 text-xs sm:text-sm overflow-x-auto no-scrollbar pr-2">
                          <div className="flex items-center gap-2 bg-white/30 backdrop-blur-sm rounded-full px-2 py-1 sm:px-3 text-white">
                            <Calendar className="w-4 h-4" />
                            <span className="font-medium">{stats.totalEvents} Events</span>
                          </div>
                          <div className="flex items-center gap-2 bg-white/30 backdrop-blur-sm rounded-full px-2 py-1 sm:px-3 text-white">
                            <Users className="w-4 h-4" />
                            <span className="font-medium">{stats.totalAttendees.toLocaleString()} Attendees</span>
                          </div>
                          <div className="flex items-center gap-2 bg-white/30 backdrop-blur-sm rounded-full px-2 py-1 sm:px-3 text-white">
                            <Star className="w-4 h-4" />
                            <span className="font-medium">{stats.averageRating > 0 ? `${stats.averageRating.toFixed(1)} Rating` : 'No ratings'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Actions (under the hero) */}
          {!isPublicView && !isEditing && (
            <div className="sm:hidden -mt-8 px-2">
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" className="flex-1">
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </Button>
                <Button variant="secondary" size="sm" className="flex-1">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
                <Button size="sm" onClick={() => setIsEditing(true)} className="flex-1 bg-blue-600 text-white hover:bg-blue-700">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              </div>
            </div>
          )}

          {/* Enhanced Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 group">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Total Events</p>
                    <p className="text-3xl font-bold text-blue-600">{stats.totalEvents}</p>
                    <p className="text-xs text-green-600 mt-1">+12% from last month</p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-full group-hover:bg-blue-200 transition-colors">
                    <Calendar className="w-6 h-6 text-blue-600" />
        </div>
      </div>
          </CardContent>
        </Card>

            <Card className="bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 group">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Total Attendees</p>
                    <p className="text-3xl font-bold text-blue-700">{stats.totalAttendees.toLocaleString()}</p>
                    <p className="text-xs text-blue-600 mt-1">+8% from last month</p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-full group-hover:bg-blue-100 transition-colors">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
          </CardContent>
        </Card>

            <Card className="bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 group">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Average Rating</p>
                    <p className="text-3xl font-bold text-blue-800">
                      {stats.averageRating > 0 ? `${stats.averageRating.toFixed(1)}` : 'N/A'}
                    </p>
                    <p className="text-xs text-blue-600 mt-1">Based on feedback</p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-full group-hover:bg-blue-100 transition-colors">
                    <Star className="w-6 h-6 text-blue-600" />
                  </div>
            </div>
          </CardContent>
        </Card>

        
      </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* About Section */}
              <Card className="bg-white rounded-2xl shadow-lg border border-gray-100">
                <CardHeader className="pb-4">
                  <CardTitle className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                    <User className="w-6 h-6 text-blue-600" />
                    About Me
                  </CardTitle>
            </CardHeader>
            <CardContent>
                  <p className="text-gray-700 leading-relaxed text-lg">
                    {profile.bio || 'No bio available. Click edit to add your professional bio and tell others about your experience and expertise.'}
                  </p>
            </CardContent>
          </Card>

              {/* Recent Events Section */}
              <Card className="bg-white rounded-2xl shadow-lg border border-gray-100">
                <CardHeader className="pb-4">
                  <CardTitle className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                    <Calendar className="w-6 h-6 text-blue-600" />
                    Recent Events
                  </CardTitle>
                  <CardDescription className="text-gray-600">Your latest organized events and their performance</CardDescription>
            </CardHeader>
            <CardContent>
                  {recentEvents.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {recentEvents.map((event: any) => (
                        <div
                          key={event._id || event.id}
                          className="group cursor-pointer hover:scale-105 transition-transform duration-200"
                          onClick={() => handleEventClick(event)}
                        >
                          <div className="aspect-video rounded-xl mb-4 overflow-hidden relative shadow-lg group-hover:shadow-xl transition-all duration-300">
                            {event.bannerUrl ? (
                              <>
                                <img 
                                  src={getImageUrl(event.bannerUrl)} 
                                  alt={event.title} 
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-black/20" />
                              </>
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                                <div className="absolute inset-0 bg-black/20" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <img src={ieeeLogoUrl} alt="IEEE" className="w-16 h-16 opacity-80" />
                                </div>
                      </div>
                            )}
                            <div className="absolute top-3 right-3">
                              <Badge 
                                variant={event.status === 'COMPLETED' ? 'secondary' : 'default'} 
                                className="text-xs bg-white/90 text-gray-800"
                              >
                          {event.status}
                        </Badge>
                      </div>
                            <div className="absolute bottom-3 left-3 right-3 text-white">
                              <h4 className="font-semibold text-sm group-hover:text-blue-200 transition-colors">
                                {event.title}
                              </h4>
                              <p className="text-xs text-white/80">
                                {event.date ? new Date(event.date).toLocaleDateString() : ''}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-sm text-gray-600">
                            <span>{event.registrationsCount || 0} attendees</span>
                            <span className="flex items-center gap-1">
                              <Star className="w-3 h-3 text-yellow-500" />
                              {event.rating ? event.rating.toFixed(1) : 'N/A'}
                            </span>
                    </div>
                  </div>
                ))}
              </div>
                  ) : (
                    <div className="text-center py-12">
                      <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-500 mb-2">No Events Yet</h3>
                      <p className="text-gray-400">Start organizing your first event to see it here!</p>
                    </div>
                  )}
            </CardContent>
          </Card>
        </div>

            {/* Right Column - Sidebar */}
        <div className="space-y-6">
              {/* Contact Information */}
              <Card className="bg-white rounded-2xl shadow-lg border border-gray-100">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl font-bold text-gray-900 flex items-center gap-3">
                    <Mail className="w-5 h-5 text-blue-600" />
                    Contact Information
                  </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                  <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Mail className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{profile.email}</p>
                      <p className="text-xs text-gray-500">Email Address</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Building className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{profile.location}</p>
                      <p className="text-xs text-gray-500">Location</p>
                    </div>
                  </div>
                  
                  {profile.mobilePhone && (
                    <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Phone className="w-4 h-4 text-blue-600" />
              </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{profile.mobilePhone}</p>
                        <p className="text-xs text-gray-500">Mobile Phone</p>
              </div>
              </div>
                  )}
                  
            </CardContent>
          </Card>

              {/* Achievements */}
              <Card className="bg-white rounded-2xl shadow-lg border border-gray-100">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl font-bold text-gray-900 flex items-center gap-3">
                    <Award className="w-5 h-5 text-blue-600" />
                    Achievements
                  </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                  {profile.achievements && profile.achievements.length > 0 ? (
                    profile.achievements.map((ach, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl border border-blue-200">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <Award className="w-4 h-4 text-blue-600" />
                        </div>
                        <span className="text-sm font-medium text-gray-800">{ach}</span>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <div className="p-4 bg-gray-100 rounded-full mb-4">
                        <Award className="w-8 h-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-600 mb-2">No Achievements Yet</h3>
                    </div>
                  )}
                </CardContent>
              </Card>

            </div>
          </div>

          {/* Social Media Footer */}
          {(profile.facebookLink || profile.instagramLink || profile.websiteLink) && (
            <div className="mt-12">
              <Card className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-3xl shadow-xl border-0 overflow-hidden">
                <div className="bg-gradient-to-r  p-1">
                  <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl">
                    <CardHeader className="pb-6 pt-8 text-center">
                      <CardTitle className="text-2xl font-bold text-gray-900 flex items-center justify-center gap-4">
                        <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl shadow-lg">
                          <Share2 className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                            Connect With Us
                          </span>
                          <p className="text-sm text-gray-600 font-normal mt-1">Follow us on social media for updates and news</p>
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-8 pb-8">
                      <div className="flex flex-col md:flex-row justify-center items-center gap-6">
                        {profile.facebookLink && (
                          <a 
                            href={profile.facebookLink} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="group flex items-center gap-4 bg-white hover:bg-blue-50 rounded-2xl border border-blue-200 px-6 py-4 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/20 hover:-translate-y-1 min-w-[200px]"
                          >
                            <div className="p-3 bg-blue-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                              <Facebook className="w-6 h-6 text-white" />
                            </div>
                            <div className="text-left">
                              <p className="font-bold text-blue-900 text-lg group-hover:text-blue-800">Facebook</p>
                              <p className="text-sm text-blue-600 font-medium">Visit our page</p>
                            </div>
                          </a>
                        )}
                        
                        {profile.instagramLink && (
                          <a 
                            href={profile.instagramLink} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="group flex items-center gap-4 bg-white hover:bg-purple-50 rounded-2xl border border-purple-200 px-6 py-4 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/20 hover:-translate-y-1 min-w-[200px]"
                          >
                            <div className="p-3 bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                              <Instagram className="w-6 h-6 text-white" />
                            </div>
                            <div className="text-left">
                              <p className="font-bold text-purple-900 text-lg group-hover:text-purple-800">Instagram</p>
                              <p className="text-sm text-purple-600 font-medium">Follow us</p>
                            </div>
                          </a>
                        )}
                        
                        {profile.websiteLink && (
                          <a 
                            href={profile.websiteLink} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="group flex items-center gap-4 bg-white hover:bg-gray-50 rounded-2xl border border-gray-200 px-6 py-4 transition-all duration-300 hover:shadow-lg hover:shadow-gray-500/20 hover:-translate-y-1 min-w-[200px]"
                          >
                            <div className="p-3 bg-gradient-to-br from-gray-600 to-slate-700 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                              <Globe className="w-6 h-6 text-white" />
                            </div>
                            <div className="text-left">
                              <p className="font-bold text-gray-900 text-lg group-hover:text-gray-800">Website</p>
                              <p className="text-sm text-gray-600 font-medium">Visit our site</p>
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
  );
  };

  const loading = profileLoading || eventsLoading;

  if (loading) {
    return (
      <OrganizerLayout title="My Profile">
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto mb-6"></div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Loading Profile</h3>
            <p className="text-gray-500">Please wait while we fetch your data...</p>
          </div>
        </div>
      </OrganizerLayout>
    );
  }

  if (profileError) {
    return (
      <OrganizerLayout title="My Profile">
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <User className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-xl font-semibold text-red-600 mb-2">Failed to Load Profile</h3>
            <p className="text-gray-500 mb-4">There was an error loading your profile data.</p>
            <Button onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </div>
        </div>
      </OrganizerLayout>
    );
  }

  if (!profile) {
    return (
      <OrganizerLayout title="My Profile">
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <User className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No Profile Data</h3>
            <p className="text-gray-500">No profile information available.</p>
          </div>
        </div>
      </OrganizerLayout>
    );
  }

  return (
    <OrganizerLayout title="My Profile">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <div className="flex justify-center">
          <TabsList className="grid w-full max-w-md grid-cols-2 bg-white shadow-lg border border-gray-200">
            <TabsTrigger 
              value="private" 
              className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white"
            >
            <User className="w-4 h-4" />
            Private View
          </TabsTrigger>
            <TabsTrigger 
              value="public" 
              className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white"
            >
            <Eye className="w-4 h-4" />
            Public View
          </TabsTrigger>
        </TabsList>
        </div>

        <TabsContent value="private">
          {isEditing ? (
            <EditProfileFormLive
              profile={profile}
              onSave={handleProfileSave}
              onCancel={handleProfileCancel}
            />
          ) : (
            <ProfileView />
          )}
        </TabsContent>

        <TabsContent value="public">
          <ProfileView isPublicView />
        </TabsContent>
      </Tabs>
    </OrganizerLayout>
  );
}