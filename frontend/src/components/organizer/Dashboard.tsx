import { getDashboardConfig } from '@/config/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  Users, 
  TrendingUp, 
  Clock,
  Plus,
  Eye,
  Edit,
  MoreVertical
} from "lucide-react";
import heroBannerUrl from "/ieeelogo.png";
import { useQuery } from "@tanstack/react-query";
import organizerApi, { OrganizerEvent, OrganizerProfile, SpeakerRequest, DashboardStats, RecentEvent } from "@/services/organizerApi";
import type { OrganizerDashboard } from "@/services/organizerApi";
import { getAuthToken } from "@/services/api";
import { useNavigate } from "react-router-dom";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";

// Helper function to parse JWT and get user ID
function parseJwt(token: string): any {
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

// Helper function to get current user ID
function getCurrentUserId(): number | null {
  const token = getAuthToken();
  if (!token) return null;
  const payload = parseJwt(token);
  return payload?.id || null;
}

// Helper function to format date
function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

// Helper function to get event status badge variant
function getStatusBadgeVariant(status: string) {
  switch (status?.toLowerCase()) {
    case 'published':
    case 'live':
      return 'destructive';
    case 'draft':
    case 'pending':
      return 'secondary';
    case 'completed':
      return 'default';
    default:
      return 'secondary';
  }
}

// Helper function to validate event data
function validateEventData(event: any): event is OrganizerEvent {
  // More lenient validation - don't require _count to be present
  return (
    event &&
    typeof event.id === 'number' &&
    typeof event.title === 'string' &&
    typeof event.date === 'string' &&
    typeof event.status === 'string'
  );
}

const config = getDashboardConfig('organizer');

export default function OrganizerDashboard() {
  const userId = getCurrentUserId();
  const navigate = useNavigate();
  
  // Fetch events with proper typing
  const { data: events = [], isLoading: eventsLoading, error: eventsError } = useQuery<OrganizerEvent[]>({
    queryKey: ['organizerEvents'],
    queryFn: organizerApi.getEvents,
    enabled: !!userId,
    retry: 3,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch profile with proper typing
  const { data: profile, isLoading: profileLoading, error: profileError } = useQuery<OrganizerProfile>({
    queryKey: ['organizerProfile'],
    queryFn: organizerApi.getProfile,
    enabled: !!userId,
    retry: 3,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Fetch speaker requests with proper typing
  const { data: speakerRequests = [], isLoading: speakerRequestsLoading } = useQuery<SpeakerRequest[]>({
    queryKey: ['organizerSpeakerRequests'],
    queryFn: organizerApi.getSpeakerRequests,
    enabled: !!userId,
    retry: 3,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Fetch dashboard data with live API
  const { data: dashboardData, isLoading: dashboardLoading, error: dashboardError } = useQuery<OrganizerDashboard>({
    queryKey: ['organizerDashboard'],
    queryFn: organizerApi.getDashboard,
    enabled: !!userId,
    retry: 3,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Transform dashboard stats for display
  const stats = dashboardData ? [
    {
      title: "Total Events",
      value: dashboardData.stats.totalEvents.toString(),
      change: `${dashboardData.stats.totalEventsChange >= 0 ? '+' : ''}${dashboardData.stats.totalEventsChange}%`,
      trend: dashboardData.stats.totalEventsChange >= 0 ? "up" as const : "down" as const,
      icon: Calendar,
      color: "bg-primary"
    },
    {
      title: "Speaker Requests",
      value: dashboardData.stats.speakerRequests.toString(),
      change: `${dashboardData.stats.speakerRequestsChange >= 0 ? '+' : ''}${dashboardData.stats.speakerRequestsChange}%`,
      trend: dashboardData.stats.speakerRequestsChange >= 0 ? "up" as const : "down" as const,
      icon: Users,
      color: "bg-success"
    },
    {
      title: "This Month",
      value: dashboardData.stats.thisMonthEvents.toString(),
      change: `${dashboardData.stats.thisMonthEventsChange >= 0 ? '+' : ''}${dashboardData.stats.thisMonthEventsChange}%`,
      trend: dashboardData.stats.thisMonthEventsChange >= 0 ? "up" as const : "down" as const,
      icon: TrendingUp,
      color: "bg-warning"
    },
    {
      title: "Total Registrations",
      value: dashboardData.stats.totalRegistrations.toLocaleString(),
      change: `${dashboardData.stats.totalRegistrationsChange >= 0 ? '+' : ''}${dashboardData.stats.totalRegistrationsChange}%`,
      trend: dashboardData.stats.totalRegistrationsChange >= 0 ? "up" as const : "down" as const,
      icon: Clock,
      color: "bg-blue-500"
    }
  ] : [];

  // Use live recent events data
  const recentEvents = dashboardData?.recentEvents || [];

  if (!userId) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <p className="text-foreground">Please log in to view your dashboard.</p>
        </div>
      </div>
    );
  }

  // Show error state if there are critical errors
  if (eventsError || profileError || dashboardError) {
    return (
      <div className="p-6">
        <div className="space-y-6">
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6">
            <div className="flex items-center gap-2 text-destructive mb-4">
              <Clock className="w-5 h-5" />
              <h3 className="font-semibold">Unable to load dashboard data</h3>
            </div>
            <p className="text-destructive/80 mb-4">
              There was an error loading your dashboard information. Please try refreshing the page.
            </p>
            <Button 
              variant="outline" 
              onClick={() => window.location.reload()}
              className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
            >
              Refresh Page
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    
      <div className="space-y-6">
        {/* Hero Section (no duplicate Dashboard heading) */}
        <div 
          className="relative bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-8 text-white overflow-hidden"
          style={{
            backgroundImage: `linear-gradient(135deg, rgba(59, 130, 246, 0.9), rgba(37, 99, 235, 0.9)), url(${heroBannerUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <div className="relative z-10">
            <h2 className="text-3xl font-bold mb-2">
              Welcome back, {profileLoading ? "Organizer" : profile?.name || "Organizer"}!
            </h2>
            <p className="text-white/90 mb-6">Manage your IEEE events efficiently and track your success.</p>
            <Button variant="secondary" size="lg" onClick={() => navigate('/organizer/events?create=true')} className="bg-white text-blue-600 hover:bg-gray-100">
              <Plus className="w-4 h-4 mr-2" />
              Create New Event
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {dashboardLoading ? (
            // Loading skeleton for stats
            Array.from({ length: 4 }).map((_, index) => (
              <Card key={index} className="bg-card rounded-2xl shadow-xl border border-border">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="h-4 bg-muted rounded w-20 animate-pulse"></div>
                  <div className="w-8 h-8 bg-muted rounded-lg animate-pulse"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-8 bg-muted rounded w-16 mb-2 animate-pulse"></div>
                  <div className="h-3 bg-muted rounded w-24 animate-pulse"></div>
                </CardContent>
              </Card>
            ))
          ) : (
            stats.map((stat, index) => (
              <Card key={index} className="bg-card rounded-2xl shadow-xl border border-border hover:shadow-2xl transition-all duration-300">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-card-foreground">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${stat.color} text-white`}>
                    <stat.icon className="w-4 h-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-card-foreground">{stat.value}</div>
                  <p className={`text-xs ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                    {stat.change} from last month
                  </p>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Recent Events */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-card rounded-2xl shadow-xl border border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">Recent Events</CardTitle>
              <CardDescription className="text-card-foreground">Your latest organized events</CardDescription>
            </CardHeader>
            <CardContent>
              {dashboardLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center justify-between p-4 rounded-lg border border-border">
                      <div className="flex-1">
                        <div className="h-4 bg-muted rounded w-3/4 mb-2 animate-pulse"></div>
                        <div className="h-3 bg-muted rounded w-1/2 mb-2 animate-pulse"></div>
                        <div className="flex gap-4">
                          <div className="h-3 bg-muted rounded w-20 animate-pulse"></div>
                          <div className="h-3 bg-muted rounded w-20 animate-pulse"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : recentEvents.length > 0 ? (
                <div className="space-y-4">
                  {recentEvents.map((event) => (
                    <div key={event._id} className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-all duration-200 hover:shadow-sm">
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground">{event.title}</h4>
                        <p className="text-sm text-muted-foreground">{formatDate(event.date)} • {event.location}</p>
                        <p className="text-xs text-muted-foreground">{event.registrationsCount} registrations</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={getStatusBadgeVariant(event.status)}>
                          {event.status}
                        </Badge>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => navigate(`/organizer/events/${event._id}`)}>
                              View Event
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => navigate(`/organizer/events?edit=${event._id}`)}>
                              Edit Event
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => alert('Delete functionality coming soon!')} className="text-destructive focus:text-destructive">
                              Delete Event
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="w-12 h-12 mx-auto mb-4" />
                  <p>No events yet</p>
                  <p className="text-sm">Create your first event to get started</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="bg-card rounded-2xl shadow-xl border border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">Quick Actions</CardTitle>
              <CardDescription className="text-card-foreground">Frequently used tools</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <Button 
                  variant="outline" 
                  className="h-20 flex-col hover:bg-primary hover:text-primary-foreground transition-all duration-200 hover:scale-105 border-border hover:border-primary" 
                  onClick={() => navigate('/organizer/events?create=true')}
                >
                  <Plus className="w-6 h-6 mb-2" />
                  <span>New Event</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-20 flex-col hover:bg-primary hover:text-primary-foreground transition-all duration-200 hover:scale-105 border-border hover:border-primary" 
                  onClick={() => navigate('/organizer/speakers?request=true')}
                >
                  <Users className="w-6 h-6 mb-2" />
                  <span>Invite Speaker</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-20 flex-col hover:bg-primary hover:text-primary-foreground transition-all duration-200 hover:scale-105 border-border hover:border-primary" 
                  onClick={() => navigate('/organizer/analytics')}
                >
                  <Eye className="w-6 h-6 mb-2" />
                  <span>View Analytics</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-20 flex-col hover:scale-105 border-border hover:border-primary hover:bg-primary hover:text-primary-foreground transition-all duration-200" 
                  onClick={() => navigate('/organizer/profile?edit=true')}
                >
                  <Edit className="w-6 h-6 mb-2" />
                  <span>Edit Profile</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
   
  );
}