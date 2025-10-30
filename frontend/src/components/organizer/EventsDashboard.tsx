import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { 
  Plus, 
  Search, 
  Filter, 
  Grid, 
  List, 
  Calendar,
  TrendingUp,
  Users,
  Eye,
  BarChart3,
  RefreshCw,
  Download,
  Share2,
  MoreHorizontal
} from "lucide-react";
import { EventCard } from "./EventCard";
import { CreateEventForm } from "./CreateEventForm";
import { EditEventForm } from "./EditEventForm";
import { EventAnalytics } from "./EventAnalytics";
import { OrganizerEvent } from "@/services/organizerApi";
import { toast } from "sonner";
import organizerApi from "@/services/organizerApi";

interface EventsDashboardProps {
  className?: string;
}

export const EventsDashboard: React.FC<EventsDashboardProps> = ({ className }) => {
  const [events, setEvents] = useState<OrganizerEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState<string>("date");
  
  // Dialog states
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [analyticsDialogOpen, setAnalyticsDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<OrganizerEvent | null>(null);

  // Fetch events on component mount
  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      // Simulate API call with mock data
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockEvents: OrganizerEvent[] = [
        {
          _id: "1",
          title: "IEEE AI Conference 2024",
          description: "Join us for the biggest AI conference in Tunisia featuring top speakers and cutting-edge research.",
          date: "2024-03-15T09:00:00Z",
          location: "Tunis Convention Center",
          capacity: 500,
          status: "Published",
          category: "CS",
          type: "Conference",
          eventTag: "#AI2024",
          bannerUrl: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800",
          logoUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=200",
          eventLogoUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=200",
          registrationLink: "https://register.example.com/ai2024",
          facebookLink: "https://facebook.com/ai2024",
          websiteLink: "https://ai2024.example.com",
          priceAmount: 50,
          priceCurrency: "Dt",
          isFree: false,
          sponsors: [
            { name: "Microsoft", tier: "Gold" },
            { name: "Google", tier: "Silver" }
          ],
          agenda: [
            { time: "09:00 AM", title: "Opening Ceremony" },
            { time: "10:00 AM", title: "Keynote Speech" },
            { time: "11:30 AM", title: "Panel Discussion" }
          ],
          organizerIds: [],
          registrationsCount: 156,
          speakersCount: 12
        },
        {
          _id: "2",
          title: "IEEE Student Branch Workshop",
          description: "A hands-on workshop for IEEE student branch members to learn about project management.",
          date: "2024-02-20T14:00:00Z",
          location: "ENIT Campus",
          capacity: 100,
          status: "Live",
          category: "WIE",
          type: "Workshop",
          eventTag: "#StudentWorkshop",
          bannerUrl: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800",
          logoUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=200",
          eventLogoUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=200",
          registrationLink: "https://register.example.com/workshop",
          facebookLink: "https://facebook.com/workshop",
          websiteLink: "https://workshop.example.com",
          priceAmount: 0,
          priceCurrency: "Dt",
          isFree: true,
          sponsors: [
            { name: "IEEE Tunisia", tier: "Platinum" }
          ],
          agenda: [
            { time: "02:00 PM", title: "Introduction" },
            { time: "02:30 PM", title: "Hands-on Session" },
            { time: "04:00 PM", title: "Q&A Session" }
          ],
          organizerIds: [],
          registrationsCount: 89,
          speakersCount: 3
        },
        {
          _id: "3",
          title: "IEEE Robotics Competition",
          description: "Annual robotics competition for engineering students across Tunisia.",
          date: "2024-04-10T08:00:00Z",
          location: "INSAT Campus",
          capacity: 200,
          status: "Draft",
          category: "RAS",
          type: "Event",
          eventTag: "#Robotics2024",
          bannerUrl: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800",
          logoUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=200",
          eventLogoUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=200",
          registrationLink: "https://register.example.com/robotics",
          facebookLink: "https://facebook.com/robotics",
          websiteLink: "https://robotics.example.com",
          priceAmount: 25,
          priceCurrency: "Dt",
          isFree: false,
          sponsors: [
            { name: "Tunisia Telecom", tier: "Gold" },
            { name: "Orange Tunisia", tier: "Silver" },
            { name: "Ooredoo", tier: "Bronze" }
          ],
          agenda: [
            { time: "08:00 AM", title: "Registration" },
            { time: "09:00 AM", title: "Competition Start" },
            { time: "05:00 PM", title: "Awards Ceremony" }
          ],
          organizerIds: [],
          registrationsCount: 45,
          speakersCount: 8
        }
      ];
      
      setEvents(mockEvents);
    } catch (error) {
      console.error('Error fetching events:', error);
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort events
  const filteredEvents = events
    .filter(event => {
      const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           event.location.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "all" || event.status.toLowerCase() === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "date":
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case "title":
          return a.title.localeCompare(b.title);
        case "registrations":
          return (b.registrationsCount || 0) - (a.registrationsCount || 0);
        case "status":
          return a.status.localeCompare(b.status);
        default:
          return 0;
      }
    });

  // Event handlers
  const handleCreateEvent = (event: OrganizerEvent) => {
    setEvents(prev => [event, ...prev]);
    toast.success('Event created successfully!');
  };

  const handleEditEvent = async (event: OrganizerEvent) => {
    console.log('🔄 Handling event update:', event);
    // Fetch the latest event data from backend
    const updatedEvent = await organizerApi.getEvent(event._id);
    console.log('📥 Fetched updated event:', updatedEvent);
    setEvents(prev => prev.map(e => e._id === event._id ? updatedEvent : e));
    setSelectedEvent(updatedEvent);
    toast.success('Event updated successfully!');
  };

  const handleDeleteEvent = async (eventId: string) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      setEvents(prev => prev.filter(e => e._id !== eventId));
      toast.success('Event deleted successfully!');
    } catch (error) {
      toast.error('Failed to delete event');
    }
  };

  const handleShareEvent = (event: OrganizerEvent) => {
    const shareUrl = `${window.location.origin}/event/${event._id}`;
    navigator.clipboard.writeText(shareUrl);
    toast.success('Event link copied to clipboard!');
  };

  const handleViewAnalytics = (event: OrganizerEvent) => {
    setSelectedEvent(event);
    setAnalyticsDialogOpen(true);
  };

  const handleEditEventClick = (event: OrganizerEvent) => {
    console.log('🖱️ Edit button clicked for event:', event);
    console.log('🆔 Event ID:', event._id);
    setSelectedEvent(event);
    setEditDialogOpen(true);
    console.log('📝 Edit dialog should open now');
  };

  // Calculate dashboard stats
  const totalEvents = events.length;
  const publishedEvents = events.filter(e => e.status === "Published").length;
  const liveEvents = events.filter(e => e.status === "Live").length;
  const draftEvents = events.filter(e => e.status === "Draft").length;
  const totalRegistrations = events.reduce((sum, e) => sum + (e.registrationsCount || 0), 0);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Events Dashboard</h1>
          <p className="text-gray-600">Manage and track your events</p>
        </div>
        <Button 
          onClick={() => setCreateDialogOpen(true)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Event
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">Total Events</p>
                <p className="text-2xl font-bold text-blue-900">{totalEvents}</p>
              </div>
              <Calendar className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">Published</p>
                <p className="text-2xl font-bold text-green-900">{publishedEvents}</p>
              </div>
              <Eye className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-600">Live Events</p>
                <p className="text-2xl font-bold text-purple-900">{liveEvents}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-600">Total Registrations</p>
                <p className="text-2xl font-bold text-orange-900">{totalRegistrations}</p>
              </div>
              <Users className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="live">Live</option>
                <option value="completed">Completed</option>
              </select>
              
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="date">Sort by Date</option>
                <option value="title">Sort by Title</option>
                <option value="registrations">Sort by Registrations</option>
                <option value="status">Sort by Status</option>
              </select>
              
              <div className="flex border border-gray-300 rounded-md">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="rounded-r-none"
                >
                  <Grid className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className="rounded-l-none"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
              
              <Button
                onClick={fetchEvents}
                variant="outline"
                size="sm"
                disabled={loading}
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Events Grid/List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-gray-400" />
            <p className="text-gray-600">Loading events...</p>
          </div>
        </div>
      ) : filteredEvents.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Calendar className="w-12 h-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
            <p className="text-gray-600 text-center mb-4">
              {searchTerm || statusFilter !== "all" 
                ? "Try adjusting your search or filters"
                : "Get started by creating your first event"
              }
            </p>
            {!searchTerm && statusFilter === "all" && (
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Event
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className={viewMode === "grid" 
          ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" 
          : "space-y-4"
        }>
          {filteredEvents.map((event) => (
            <EventCard
              key={event._id}
              event={event}
              onEdit={handleEditEventClick}
              onView={() => window.open(`/event/${event._id}`, '_blank')}
              onDelete={handleDeleteEvent}
              onShare={handleShareEvent}
              onAnalytics={handleViewAnalytics}
            />
          ))}
        </div>
      )}

      {/* Create Event Dialog */}
      <CreateEventForm
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onEventCreated={handleCreateEvent}
      />

      {/* Edit Event Dialog */}
      {selectedEvent && (
        <EditEventForm
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          eventId={selectedEvent._id}
          eventData={selectedEvent}
          onEventUpdated={handleEditEvent}
        />
      )}

      {/* Analytics Dialog */}
      {selectedEvent && (
        <Dialog open={analyticsDialogOpen} onOpenChange={setAnalyticsDialogOpen}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <EventAnalytics
              event={selectedEvent}
              onClose={() => setAnalyticsDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
