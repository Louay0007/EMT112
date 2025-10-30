import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getImageUrl } from '@/utils/imageUtils';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  Settings,
  Eye,
  Clock,
  BookOpen,
  Bed,
  FileText,
  BarChart3,
  Image,
  QrCode,
  MessageSquare
} from 'lucide-react';
import organizerApi from '@/services/organizerApi';
import { WorkshopsDashboard } from '@/components/eventdetails/workshops/WorkshopsDashboard';
import { RoomingDashboard } from '@/components/eventdetails/Rooming/RoomingDashboard';
import { ManualAssignBoard } from '@/components/eventdetails/Rooming/ManualAssignBoard';
import { FormBuilder } from '@/components/eventdetails/Registration/FormBuilder';
import { WorkshopForm } from '@/components/eventdetails/workshops/WorkshopForm';
import { RegistrationList } from '@/components/organizer/RegistrationList';
import { RegistrationDetails } from '@/components/organizer/RegistrationDetails';
import { QrScannerComponent } from '@/components/organizer/QrScannerComponent';
import { toast } from 'sonner';
import { PostsManager } from '@/components/eventdetails/post';
import { FeedbackDashboard } from '@/components/eventdetails/feedback/FeedbackDashboard';

export default function EventDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'overview';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [registrationViewMode, setRegistrationViewMode] = useState<'list' | 'details'>('list');
  const workshopAction = searchParams.get('action');
  const roomAction = searchParams.get('room');
  const editWorkshopId = searchParams.get('edit') || undefined;

  // Registration stats for Overview
  const [regTotal, setRegTotal] = useState(0);
  const [regConfirmed, setRegConfirmed] = useState(0);
  const [regCheckedIn, setRegCheckedIn] = useState(0);

  useEffect(() => {
    const loadEvent = async () => {
      if (!id) return;
      
      try {
        // Pass the id as string to handle both numeric IDs and slugs
        const eventData = await organizerApi.getEvent(id);
        
        // Check if event date has passed and automatically mark as completed
        const eventDate = new Date(eventData.date);
        const now = new Date();
        const hasPassedDate = eventDate < now;
        
        // Update event data with completion status if date has passed
        if (hasPassedDate && eventData.status === 'PUBLISHED') {
          eventData.status = 'COMPLETED';
          (eventData as any).registrationOpen = false;
        }
        
        // Add computed properties
        (eventData as any).hasPassedDate = hasPassedDate;
        (eventData as any).isCompleted = eventData.status === 'COMPLETED' || hasPassedDate;
        
        setEvent(eventData);
        
        // Load registrations to compute accurate counters
        try {
          const regData = await organizerApi.getEventRegistrations(id);
          const regs = regData?.registrations || [];
          setRegTotal(regs.length);
          setRegConfirmed(regs.filter((r: any) => r?.status === 'CONFIRMED').length);
          setRegCheckedIn(regs.filter((r: any) => r?.checkedIn).length);
        } catch {}
      } catch (error: any) {
        toast.error('Failed to load event details');
        console.error('Error loading event:', error);
      } finally {
        setLoading(false);
      }
    };

    loadEvent();
  }, [id]);

  useEffect(() => {
    // sync tab to query param
    const current = searchParams.get('tab') || 'overview';
    if (current !== activeTab) {
      setActiveTab(current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    params.set('tab', activeTab);
    setSearchParams(params, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading event details...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-lg font-semibold text-destructive mb-2">Event Not Found</h2>
          <p className="text-muted-foreground mb-4">The requested event could not be found.</p>
          <Button onClick={() => navigate('/organizer/events')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Events
          </Button>
        </div>
      </div>
    );
  }

  // Determine if event supports workshops and rooming based on type
  const supportsWorkshopsAndRooming = event?.type === 'CONFERENCE' || event?.type === 'CONGRESS';
  
  // Calculate grid columns for tab layout based on features
  const tabGridCols = supportsWorkshopsAndRooming 
    ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-8' 
    : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6';

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PUBLISHED': return 'bg-green-100 text-green-800';
      case 'LIVE': return 'bg-blue-100 text-blue-800';
      case 'DRAFT': return 'bg-yellow-100 text-yellow-800';
      case 'COMPLETED': return 'bg-gray-100 text-gray-700 border-gray-300';
      case 'CANCELLED': return 'bg-red-100 text-red-700 border-red-300';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-background bg-card relative">
      {/* Clean Simple Header */}
      <div className="bg-card border-b border-border sticky top-0 z-40 shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Navigation Bar */}
          <div className="py-6">
            <div className="flex items-center justify-between gap-6">
              {/* Back Button */}
              <Button
                variant="ghost"
                onClick={() => navigate('/organizer/events')}
                className="hover:bg-accent transition-colors"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Events
              </Button>

              {/* Event Status */}
              <div className="flex items-center gap-4">
                <Badge 
                  variant="outline" 
                  className={`text-sm font-medium ${
                    (event as any).isCompleted || (event as any).hasPassedDate || event.status === 'COMPLETED'
                      ? 'bg-gray-100 text-gray-700 border-gray-300' 
                      : event.status === 'PUBLISHED' 
                      ? 'bg-green-100 text-green-700 border-green-300'
                      : 'bg-yellow-100 text-yellow-700 border-yellow-300'
                  }`}
                >
                  {(event as any).isCompleted || (event as any).hasPassedDate || event.status === 'COMPLETED' ? '✅ COMPLETED' : event.status}
                </Badge>
                {((event as any).isCompleted || (event as any).hasPassedDate || event.status === 'COMPLETED') && (
                  <Badge variant="secondary" className="text-xs bg-red-100 text-red-700">
                    📅 Event Ended
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 lg:flex lg:justify-center">
        <div className="max-w-4xl space-y-12 lg:justify-items-center">
          {/* Event Header Section */}
          <div className="space-y-8">
            <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
              {/* Event Logo */}
              <div className="flex justify-center lg:justify-start lg:flex-shrink-0">
                {event.logoUrl ? (
                  <div className="w-24 h-24 lg:w-32 lg:h-32 border-4 border-border rounded-lg overflow-hidden bg-white">
                    <img
                      src={getImageUrl(event.logoUrl)}
                      alt={event.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        // Hide image and show fallback on error
                        const img = e.currentTarget as HTMLImageElement;
                        const fallback = img.nextElementSibling as HTMLElement;
                        img.style.display = 'none';
                        if (fallback) fallback.style.display = 'flex';
                      }}
                    />
                    <div className="w-full h-full items-center justify-center bg-muted/50 text-2xl lg:text-3xl font-bold hidden">
                      {event.title.charAt(0).toUpperCase()}
                    </div>
                  </div>
                ) : (
                  <div className="w-24 h-24 lg:w-32 lg:h-32 border-4 border-border rounded-lg flex items-center justify-center bg-muted/50">
                    <Image className="w-12 h-12 lg:w-16 lg:h-16 text-muted-foreground" />
                  </div>
                )}
              </div>

              {/* Event Details */}
              <div className="flex-1 space-y-6">
                {/* Event Title */}
                <div>
                  <h1 className="text-3xl lg:text-4xl font-bold mb-3 text-black">
                    {event.title}
                  </h1>

                  {/* Event Badges */}
                  <div className="flex flex-wrap gap-3">
                    {event.category && (
                      <Badge variant="secondary" className="text-sm font-medium">
                        {event.category}
                      </Badge>
                    )}
                    {event.type && (
                      <Badge variant="outline" className="text-sm font-medium">
                        {event.type}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Event Information Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-black">
                      <Calendar className="w-4 h-4" />
                      Date
                      {(event as any).hasPassedDate && (
                        <Badge variant="secondary" className="text-xs bg-red-100 text-red-600">
                          PAST
                        </Badge>
                      )}
                    </div>
                    <div className={`font-medium ${
                      (event as any).hasPassedDate ? 'text-red-600 line-through' : 'text-black'
                    }`}>
                      {new Date(event.date).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-black">
                      <MapPin className="w-4 h-4" />
                      Location
                    </div>
                    <div className="font-medium text-black">
                      {event.location}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-black">
                      <Users className="w-4 h-4" />
                      Capacity
                    </div>
                    <div className="font-medium text-black">
                      {event.capacity || 'Unlimited'}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-black">
                      <BarChart3 className="w-4 h-4" />
                      Registrations
                    </div>
                    <div className="font-medium text-black">
                      {regTotal} total
                    </div>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-4 gap-4 pt-4 border-t border-border">
                  <div className="text-center">
                    <div className="text-2xl lg:text-3xl font-bold text-black">
                      {regTotal}
                    </div>
                    <div className="text-sm text-black">
                      Total
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl lg:text-3xl font-bold text-black">
                      {regConfirmed}
                    </div>
                    <div className="text-sm text-black">
                      Confirmed
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl lg:text-3xl font-bold text-black">
                      {event.speakersCount || (event.speakers?.length || 0)}
                    </div>
                    <div className="text-sm text-black">
                      Speakers
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl lg:text-3xl font-bold text-black">
                      {regCheckedIn}
                    </div>
                    <div className="text-sm text-black">
                      Checked In
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 lg:flex-col lg:min-w-[150px]">
                <Button
                  onClick={() => navigate(`/event/${event.slug}`)}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Public View
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content - Clean Tabbed Section */}
          <div className="pt-8 relative z-10">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 sm:space-y-6 relative">
          {/* Mobile-Optimized Tabs - Conditional based on event type */}
          <div className="relative">
            <TabsList className={`w-full h-auto p-1 grid ${tabGridCols} bg-muted/50 gap-1 sm:gap-2 rounded-xl overflow-hidden`}>
              {/* Overview Tab - Always shown */}
              <TabsTrigger
                value="overview"
                className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 sm:py-3 px-2 sm:px-3 text-xs sm:text-sm font-medium rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all duration-200"
              >
                <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="text-center">Overview</span>
              </TabsTrigger>

              {/* Workshops Tab - Only for CONFERENCE and CONGRESS */}
              {supportsWorkshopsAndRooming && (
                <TabsTrigger
                  value="workshops"
                  className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 sm:py-3 px-2 sm:px-3 text-xs sm:text-sm font-medium rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all duration-200"
                >
                  <BookOpen className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                  <span className="text-center">Workshops</span>
                </TabsTrigger>
              )}

              {/* Rooming Tab - Only for CONFERENCE and CONGRESS */}
              {supportsWorkshopsAndRooming && (
                <TabsTrigger
                  value="rooming"
                  className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 sm:py-3 px-2 sm:px-3 text-xs sm:text-sm font-medium rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all duration-200"
                >
                  <Bed className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                  <span className="text-center">Rooming</span>
                </TabsTrigger>
              )}

              {/* Enrollment Tab - Always shown */}
              <TabsTrigger
                value="registration"
                className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 sm:py-3 px-2 sm:px-3 text-xs sm:text-sm font-medium rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all duration-200"
              >
                <FileText className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="text-center">Enrollment</span>
              </TabsTrigger>

              {/* Registrations Tab - Always shown */}
              <TabsTrigger
                value="registrations"
                className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 sm:py-3 px-2 sm:px-3 text-xs sm:text-sm font-medium rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all duration-200"
              >
                <Users className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="text-center">Registrations</span>
              </TabsTrigger>

              {/* Check-in Tab - Always shown */}
              <TabsTrigger
                value="checkin"
                className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 sm:py-3 px-2 sm:px-3 text-xs sm:text-sm font-medium rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all duration-200"
              >
                <QrCode className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="text-center">Check-in</span>
              </TabsTrigger>

              {/* Posts Tab - Always shown */}
              <TabsTrigger
                value="posts"
                className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 sm:py-3 px-2 sm:px-3 text-xs sm:text-sm font-medium rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all duration-200"
              >
                <Image className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="text-center">Posts</span>
              </TabsTrigger>

              {/* Feedback Tab - Always shown */}
              <TabsTrigger
                value="feedback"
                className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 sm:py-3 px-2 sm:px-3 text-xs sm:text-sm font-medium rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all duration-200"
              >
                <MessageSquare className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="text-center">Feedback</span>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="overview" className="space-y-4 sm:space-y-6">
            {/* Enhanced Mobile-First Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
              {/* Total Registrations - Priority Mobile Layout */}
              <Card className="shadow-sm border-l-4 border-l-blue-500 hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold text-blue-700">Registrations</CardTitle>
                  <Users className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 flex-shrink-0" />
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-blue-600 mb-1">{regTotal}</div>
                  <p className="text-xs text-muted-foreground mb-2">of {event.capacity || 0} capacity</p>
                  {/* Mobile-optimized progress bar */}
                  <div className="h-2 w-full rounded-full bg-blue-100 overflow-hidden">
                    {(() => {
                      const cap = Number(event.capacity) || 0;
                      const pct = cap ? (regTotal / cap) * 100 : 0;
                      const width = cap ? Math.min(100, Math.max(pct, regTotal > 0 ? 2 : 0)) : 0;
                      return <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-300" style={{ width: `${width}%` }} />;
                    })()}
                  </div>
                </CardContent>
              </Card>

              {/* Registration Rate */}
              <Card className="shadow-sm border-l-4 border-l-green-500 hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold text-green-700">Reg Rate</CardTitle>
                  <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-green-600 mb-1">
                    {(() => {
                      const cap = Number(event.capacity) || 0;
                      const pct = cap ? (regTotal / cap) * 100 : 0;
                      const display = cap ? (regTotal > 0 && pct < 0.1 ? 0.1 : Math.round(pct * 10) / 10) : 0;
                      return `${display}%`;
                    })()}
                  </div>
                  <p className="text-xs text-muted-foreground">capacity utilization</p>
                </CardContent>
              </Card>

              {/* Event Type - Mobile optimized */}
              <Card className="shadow-sm border-l-4 border-l-purple-500 hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold text-purple-700">Type</CardTitle>
                  <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600 flex-shrink-0" />
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="text-lg sm:text-xl lg:text-2xl font-bold text-black mb-1 truncate">
                    {event.type || 'Event'}
                  </div>
                  <p className="text-xs text-black truncate">
                    {event.category || 'General'}
                  </p>
                </CardContent>
              </Card>

              {/* Status Card - Mobile priority */}
              <Card className={`shadow-sm border-l-4 hover:shadow-md transition-shadow ${
                (event as any).isCompleted || (event as any).hasPassedDate 
                  ? 'border-l-gray-400 bg-gray-50' 
                  : 'border-l-orange-500'
              }`}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className={`text-sm font-semibold ${
                    (event as any).isCompleted || (event as any).hasPassedDate 
                      ? 'text-gray-600' 
                      : 'text-orange-700'
                  }`}>
                    Status
                  </CardTitle>
                  <Settings className={`h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 ${
                    (event as any).isCompleted || (event as any).hasPassedDate 
                      ? 'text-gray-500' 
                      : 'text-orange-600'
                  }`} />
                </CardHeader>
                <CardContent className="pt-0">
                  <Badge className={`${getStatusColor(event.status)} mb-1 px-2 py-1 text-xs font-semibold`}>
                    {(event as any).isCompleted || (event as any).hasPassedDate ? 'COMPLETED' : event.status}
                  </Badge>
                  <p className="text-xs text-muted-foreground leading-tight">
                    {(event as any).isCompleted || (event as any).hasPassedDate
                      ? '🏁 Event finished - Registration closed'
                      : event.status === 'PUBLISHED'
                      ? '🟢 Live & accepting registrations'
                      : event.status === 'DRAFT'
                      ? '📝 Not published yet'
                      : 'Event status'}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Description & meta */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2 shadow-sm">
                <CardHeader>
                  <CardTitle>Event Description</CardTitle>
                </CardHeader>
                <CardContent>
                  {((event as any).isCompleted || (event as any).hasPassedDate) && (
                    <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-400 rounded">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="w-5 h-5 text-red-400">🏁</div>
                        </div>
                        <div className="ml-3">
                          <p className="text-sm text-red-700">
                            <strong>This event has ended.</strong> Registration is now closed and no new attendees can register.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  <p className="text-black leading-relaxed">
                    {event.description || 'No description provided for this event.'}
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle>Event Details</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-black space-y-3">
                  <div className="flex items-center gap-2"><Calendar className="h-4 w-4" /> {new Date(event.date).toLocaleDateString()}</div>
                  <div className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {event.location}</div>
                  <div className="flex items-center gap-2"><Users className="h-4 w-4" /> {regTotal} registrations</div>
                </CardContent>
              </Card>
            </div>

            {/* Speakers Section */}
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Event Speakers
                </CardTitle>
              </CardHeader>
              <CardContent>
                {event.speakers && event.speakers.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {event.speakers.map((speaker: any, index: number) => (
                      <div key={index} className="flex items-center gap-3 p-3 border rounded-lg bg-muted/30">
                        <div className="flex-shrink-0">
                          {speaker.photo ? (
                            <img
                              src={speaker.photo}
                              alt={speaker.name}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-sm font-medium text-primary">
                                {speaker.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-sm text-black truncate">{speaker.name}</p>
                            {!speaker.speakerId && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                Manual
                              </span>
                            )}
                            {speaker.speakerId && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                Registered
                              </span>
                            )}
                          </div>
                          {speaker.title && (
                            <p className="text-xs text-black truncate">{speaker.title}</p>
                          )}
                          {speaker.bio && (
                            <p className="text-xs text-black truncate">{speaker.bio}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-black">
                    <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No speakers assigned to this event yet.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Workshops Content - Only for CONFERENCE and CONGRESS */}
          {supportsWorkshopsAndRooming && (
            <TabsContent value="workshops">
              {workshopAction === 'new' || editWorkshopId ? (
                <WorkshopForm
                  eventId={id! as any}
                  workshopId={editWorkshopId || undefined}
                  onSaved={() => {
                    const params = new URLSearchParams(searchParams);
                    params.delete('action');
                    params.delete('edit');
                    setSearchParams(params, { replace: true });
                  }}
                />
              ) : (
                <WorkshopsDashboard eventId={id!} eventData={event} />
              )}
            </TabsContent>
          )}

          {/* Rooming Content - Only for CONFERENCE and CONGRESS */}
          {supportsWorkshopsAndRooming && (
            <TabsContent value="rooming">
              {roomAction === 'manual' ? (
                <ManualAssignBoard />
              ) : (
                <RoomingDashboard eventId={id!} congressId={id!} eventData={event} />
              )}
            </TabsContent>
          )}

          <TabsContent value="registration">
            <FormBuilder eventId={id!} eventData={event} />
          </TabsContent>

          <TabsContent value="registrations">
            {registrationViewMode === 'list' ? (
              <RegistrationList 
                eventId={id!} 
                onViewDetails={() => setRegistrationViewMode('details')}
              />
            ) : (
              <RegistrationDetails 
                eventId={id!} 
                onBack={() => setRegistrationViewMode('list')}
              />
            )}
          </TabsContent>

          <TabsContent value="checkin">
            <QrScannerComponent 
              eventId={id!} 
              eventTitle={event?.title || 'Event'} 
            />
          </TabsContent>

          <TabsContent value="posts">
            <PostsManager eventId={id!} canManage={true} eventData={event} />
          </TabsContent>

          <TabsContent value="feedback">
            <FeedbackDashboard eventId={id!} eventData={event} />
          </TabsContent>
        </Tabs>
        </div>
        </div>
      </div>
    </div>
  );
}
