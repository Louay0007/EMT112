import React from "react";
import { Calendar, MessageSquare, Users, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import heroImage from "/hero.jpg";
import { useQuery } from "@tanstack/react-query";
import { speakerApi } from "@/services/speakerApi";
import { useNavigate } from "react-router-dom";

export default function SpeakerDashboard() {
  const navigate = useNavigate();
  

  // Using real API data with React Query
  const { data: profile, isLoading: profileLoading } = useQuery({ 
    queryKey: ['speakerProfile'], 
    queryFn: () => speakerApi.getProfile(),
    retry: false
  });
  
  const { data: eventsData, isLoading: eventsLoading, error: eventsError } = useQuery({ 
    queryKey: ['speakerEvents'], 
    queryFn: () => speakerApi.getEvents(),
    retry: false
  });

  // Handle the events data structure from backend
  const events = React.useMemo(() => {
    if (eventsLoading || eventsError || !eventsData) return [];
    
    // Backend returns { eventLinks: [], acceptedRequests: [] }
    if (eventsData.eventLinks && eventsData.acceptedRequests) {
      return [...eventsData.eventLinks, ...eventsData.acceptedRequests];
    }
    
    // Fallback if it's already an array
    return Array.isArray(eventsData) ? eventsData : [];
  }, [eventsData, eventsLoading, eventsError]);
  
  const { data: requestsData, isLoading: requestsLoading, error: requestsError } = useQuery({ 
    queryKey: ['speakerRequests'], 
    queryFn: () => speakerApi.getRequests(),
    retry: false
  });

  // Handle the requests data structure
  const requests = React.useMemo(() => {
    if (requestsLoading || requestsError || !requestsData) return [];
    return Array.isArray(requestsData) ? requestsData : [];
  }, [requestsData, requestsLoading, requestsError]);

  // Get dashboard analytics
  const { data: dashboardStats, isLoading: statsLoading, error: statsError } = useQuery({ 
    queryKey: ['speakerDashboardStats'], 
    queryFn: () => speakerApi.getDashboardStats(),
    retry: false
  });

  const upcomingEvents = React.useMemo(() => {
    return events
      .filter(e => e.date && new Date(e.date) >= new Date())
      .sort((a, b) => new Date(a.date || 0).getTime() - new Date(b.date || 0).getTime())
      .slice(0, 5);
  }, [events]);

  // Calculate stats from real data
  const totalEvents = React.useMemo(() => {
    if (statsLoading) return '...';
    if (dashboardStats?.totalEvents?.value !== undefined) {
      return String(dashboardStats.totalEvents.value);
    }
    // Calculate from events data
    const acceptedEvents = events.filter(e => e.status === 'PUBLISHED' || e.status === 'confirmed');
    return String(acceptedEvents.length);
  }, [dashboardStats, events, statsLoading]);

  const pendingRequests = React.useMemo(() => {
    if (statsLoading) return '...';
    if (dashboardStats?.speakingRequests?.value !== undefined) {
      return String(dashboardStats.speakingRequests.value);
    }
    // Calculate from requests data
    const pending = requests.filter(r => r.status === 'pending');
    return String(pending.length);
  }, [dashboardStats, requests, statsLoading]);

  const acceptanceRate = React.useMemo(() => {
    if (statsLoading) return '...';
    if (dashboardStats?.acceptanceRate?.value !== undefined) {
      return `${dashboardStats.acceptanceRate.value}%`;
    }
    // Calculate from requests data
    if (requests.length === 0) return '0%';
    const accepted = requests.filter(r => r.status === 'accepted');
    const rate = Math.round((accepted.length / requests.length) * 100);
    return `${rate}%`;
  }, [dashboardStats, requests, statsLoading]);

  // Calculate audience reached from events
  const audienceReached = React.useMemo(() => {
    let total = 0;
    for (const event of events) {
      const audience = event.capacity || 0;
      total += (typeof audience === 'number' ? audience : 0);
    }
    return total;
  }, [events]);

  const stats = [
    { 
      title: 'Total Events', 
      value: totalEvents, 
      icon: Calendar, 
      trend: dashboardStats?.totalEvents?.trend || (totalEvents === '0' ? 'Start by accepting requests' : 'No events yet') 
    },
    { 
      title: 'Speaking Requests', 
      value: pendingRequests, 
      icon: MessageSquare, 
      trend: dashboardStats?.speakingRequests?.trend || (pendingRequests === '0' ? 'Organizers will send you requests' : 'No pending requests') 
    },
    { 
      title: 'Acceptance Rate', 
      value: acceptanceRate, 
      icon: TrendingUp, 
      trend: dashboardStats?.acceptanceRate?.trend || (acceptanceRate === '0%' ? 'Accept requests to build your rate' : 'No data available') 
    },
  ];

  return (
      <div className="space-y-6">
        
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-xl shadow-soft">
          <div className="absolute inset-0">
            <img
              src={heroImage}
              alt="IEEE Speaker Portal"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-blue-900/90 via-blue-800/85 to-indigo-900/90"></div>
          </div>
          <div className="relative z-10 p-8 text-white">
            <div className="max-w-3xl animate-fade-in">
              <h1 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">
                Welcome back{profile?.name ? `, ${profile.name}` : profileLoading ? '...' : ''}
              </h1>
              <p className="text-lg text-white/90 mb-6 leading-relaxed">
                {events.length === 0 && requests.length === 0 
                  ? "Welcome to your speaker dashboard! Organizers will send you speaking requests that you can review and accept here."
                  : "Manage your speaking engagements, review event requests, and connect with organizers worldwide."
                }
              </p>
              <div className="flex flex-wrap gap-4">
                <Button
                  size="default"
                  className="bg-white/20 text-white border border-white/30 hover:bg-white/30 backdrop-blur-sm transition-all duration-300 hover:scale-105 shadow-lg"
                  onClick={() => navigate('/speaker/agenda')}
                >
                  View Calendar
                </Button>
                <Button
                  variant="outline"
                  size="default"
                  className="bg-transparent text-white border-white/30 hover:bg-white/10 backdrop-blur-sm transition-all duration-300 hover:scale-105 shadow-lg"
                  onClick={() => navigate('/speaker/profile')}
                >
                  Update Profile
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <Card key={stat.title} className="bg-card rounded-2xl shadow-xl border border-border hover:shadow-2xl transition-all duration-300 hover:scale-105" style={{ animationDelay: `${index * 0.1}s` }}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-card-foreground">
                  {stat.title}
                </CardTitle>
                <div className="p-2 rounded-lg bg-primary">
                  <stat.icon className="h-4 w-4 text-primary-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.trend}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions & Recent Events */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upcoming Events */}
          <Card className="lg:col-span-2 bg-card rounded-2xl shadow-xl border border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-card-foreground">
                <Calendar className="h-5 w-5 text-primary" />
                Upcoming Events
              </CardTitle>
              <CardDescription className="text-card-foreground">Your confirmed and pending speaking engagements</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {eventsLoading ? (
                <div className="text-center py-4">
                  <p className="text-muted-foreground">Loading events...</p>
                </div>
              ) : upcomingEvents.length > 0 ? (
                upcomingEvents.map((event: any, index: number) => (
                  <div
                    key={event._id ?? event.id ?? event.title ?? index}
                    className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-all duration-300"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="space-y-1">
                      <h4 className="font-semibold text-card-foreground">{event.title ?? 'Untitled Event'}</h4>
                      <p className="text-sm text-muted-foreground">
                        {event.date ? new Date(event.date).toLocaleDateString() : 'TBD'} • {event.location ?? 'TBD'}
                      </p>
                      {event.capacity && (
                        <p className="text-xs text-muted-foreground">
                          Capacity: {event.capacity} attendees
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        event.status === 'PUBLISHED' || event.status === 'confirmed'
                          ? 'bg-green-100 text-green-800'
                          : event.status === 'DRAFT'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {event.status === 'PUBLISHED' ? 'Confirmed' : event.status ?? 'Pending'}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-2">No upcoming events</p>
                  <p className="text-sm text-muted-foreground">Accept speaking requests to see your events here</p>
                </div>
              )}
              <Button 
                variant="ghost" 
                className="w-full text-primary hover:text-primary hover:bg-accent/50"
                onClick={() => navigate('/speaker/agenda')}
              >
                View All Events
              </Button>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="bg-card rounded-2xl shadow-xl border border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-card-foreground">
                <MessageSquare className="h-5 w-5 text-primary" />
                Quick Actions
              </CardTitle>
              <CardDescription className="text-card-foreground">Manage your speaker activities</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full justify-start bg-primary hover:bg-primary/90 text-primary-foreground"
                onClick={() => navigate('/speaker/requests')}
              >
                <MessageSquare className="h-4 w-4 mr-3" />
                Review Requests
                {requests.filter(r => r.status === 'pending').length > 0 ? (
                  <span className="ml-auto bg-white/20 text-xs px-2 py-1 rounded-full">
                    {requests.filter(r => r.status === 'pending').length}
                  </span>
                ) : (
                  <span className="ml-auto text-xs opacity-70">
                    {requests.length === 0 ? 'No requests yet' : 'All reviewed'}
                  </span>
                )}
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start border-border hover:border-primary hover:bg-accent/50 text-card-foreground"
                onClick={() => navigate('/speaker/agenda')}
              >
                <Calendar className="h-4 w-4 mr-3" />
                View Agenda
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start border-border hover:border-primary hover:bg-accent/50 text-card-foreground"
                onClick={() => navigate('/speaker/profile')}
              >
                <Users className="h-4 w-4 mr-3" />
                Edit Profile
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
  );
}