import { useEffect, useState } from "react";
import OrganizerLayout from "@/components/organizer/OrganizerLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EventCard } from "@/components/organizer/EventCard";
import { CreateEventForm } from "@/components/organizer/CreateEventForm";
import { EditEventForm } from "@/components/organizer/EditEventForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Plus,
  Search,
  Filter,
  Calendar,
  MapPin,
  Users,
  Edit,
  Trash2,
  Eye,
  MoreVertical,
  Loader2,
  CheckCircle,
  AlertCircle,
  Clock,
  Play
} from "lucide-react";
import organizerApi from "@/services/organizerApi";
import { toast } from "sonner";
import { useSearchParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";

const statusOptions = [
  { value: "all", label: "All Status" },
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
  { value: "LIVE", label: "Live" },
  { value: "COMPLETED", label: "Completed" },
];

const categoryOptions = [
  { value: "CS", label: "Computer Society" },
  { value: "RAS", label: "Robotics & Automation" },
  { value: "IAS", label: "Industry Applications" },
  { value: "WIE", label: "Women in Engineering" },
  { value: "PES", label: "Power & Energy" },
  { value: "COMM", label: "Communications" },
];

const typeOptions = [
  { value: "NORMAL", label: "Event" },
  { value: "CONGRESS", label: "Congress" },
  { value: "CONFERENCE", label: "Conference" },
  { value: "HACKATHON", label: "Hackathon" },
  { value: "WORKSHOP", label: "Workshop" },
  { value: "ONLINE", label: "Online Event" },
];

export default function Events() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentEvent, setCurrentEvent] = useState<any | null>(null);
  const [form, setForm] = useState<any>({
    title: "",
    description: "",
    date: "",
    location: "",
    capacity: 100,
    status: "DRAFT",
    category: "CS",
    type: "NORMAL",
    eventTag: "",
    bannerUrl: "",
    logoUrl: "",
    eventLogoUrl: "",
    registrationLink: "",
    facebookLink: "",
    websiteLink: "",
    // New fields
    priceAmount: undefined,
    priceCurrency: "Dt",
    isFree: false,
    rating: undefined,
    reviews: undefined,
    sponsors: [],
    agenda: [],
  });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  // Fetch events with query parameters
  const fetchEvents = async () => {
    setLoading(true);
    setError(null);
    try {
      const query: any = {};
      if (selectedStatus !== "all") query.status = selectedStatus;
      if (selectedCategory !== "all") query.category = selectedCategory;
      if (searchTerm) query.search = searchTerm;
      
      const response = await organizerApi.getEvents(query);
      setEvents(response || []);
    } catch (e: any) {
      setError(e.response?.data?.message || e.message || "Failed to load events");
      toast.error("Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [selectedStatus, selectedCategory]);

  // Check for create parameter and open dialog automatically
  useEffect(() => {
    const createParam = searchParams.get('create');
    if (createParam === 'true') {
      openDialog();
      // Clear the parameter from URL
      searchParams.delete('create');
      setSearchParams(searchParams);
    }
    // Check for edit parameter and open dialog for that event
    const editParam = searchParams.get('edit');
    if (editParam && events.length > 0) {
      const eventToEdit = events.find(e => String(e._id) === String(editParam));
      if (eventToEdit) {
        openDialog(eventToEdit);
        searchParams.delete('edit');
        setSearchParams(searchParams);
      }
    }
  }, [searchParams, setSearchParams, events]);

  // Filtered events (client-side filtering for search)
  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'secondary';
      case 'PUBLISHED': return 'default';
      case 'LIVE': return 'destructive';
      case 'COMPLETED': return 'outline';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'DRAFT': return <Clock className="w-4 h-4" />;
      case 'PUBLISHED': return <CheckCircle className="w-4 h-4" />;
      case 'LIVE': return <Play className="w-4 h-4" />;
      case 'COMPLETED': return <CheckCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'secondary';
      case 'PUBLISHED': return 'default';
      case 'LIVE': return 'destructive';
      case 'COMPLETED': return 'outline';
      default: return 'secondary';
    }
  };

  // Open dialog for create or edit
  const openDialog = (event?: any) => {
    if (event) {
      setIsEdit(true);
      setCurrentEvent(event);
      // EditEventForm will handle loading the event data
    } else {
      setIsEdit(false);
      setCurrentEvent(null);
      // Reset form for creation
      setForm({
        title: "",
        description: "",
        date: "",
        location: "",
        capacity: 100,
        status: "DRAFT",
        category: "CS",
        type: "NORMAL",
        eventTag: "",
        bannerUrl: "",
        logoUrl: "",
        eventLogoUrl: "",
        registrationLink: "",
        facebookLink: "",
        websiteLink: "",
        priceAmount: undefined,
        priceCurrency: "Dt",
        isFree: false,
        rating: undefined,
        reviews: undefined,
        sponsors: [],
        agenda: [],
      });
    }
    setIsDialogOpen(true);
  };

  // Create or update event
  const handleSubmit = async () => {
    if (!form.title || !form.description || !form.date || !form.location) {
      toast.error("Please fill in all required fields");
      return;
    }

    setSubmitting(true);
    try {
      const payload: any = {
        title: form.title,
        description: form.description,
        location: form.location,
        status: form.status,
        category: form.category,
        type: form.type,
        capacity: Number(form.capacity),
      };

      // Add optional fields if they have values
      if (form.eventTag) payload.eventTag = form.eventTag;
      if (form.bannerUrl) payload.bannerUrl = form.bannerUrl;
      if (form.logoUrl) payload.logoUrl = form.logoUrl;
      if (form.eventLogoUrl) payload.eventLogoUrl = form.eventLogoUrl;
      if (form.facebookLink) payload.facebookLink = form.facebookLink;
      if (form.websiteLink) payload.websiteLink = form.websiteLink;
      if (form.priceAmount !== undefined && form.priceAmount !== null) payload.priceAmount = Number(form.priceAmount);
      if (form.priceCurrency) payload.priceCurrency = form.priceCurrency;
      if (typeof form.isFree === 'boolean') payload.isFree = form.isFree;
      if (form.rating !== undefined && form.rating !== null) payload.rating = Number(form.rating);
      if (form.reviews !== undefined && form.reviews !== null) payload.reviews = Number(form.reviews);
      if (Array.isArray(form.sponsors) && form.sponsors.length > 0) payload.sponsors = form.sponsors;
      if (Array.isArray(form.agenda) && form.agenda.length > 0) payload.agenda = form.agenda;

      if (form.date) {
        payload.date = new Date(form.date).toISOString();
      }

      if (isEdit && currentEvent) {
        await organizerApi.updateEvent(currentEvent._id, payload);
        toast.success("Event updated successfully");
      } else {
        await organizerApi.createEvent(payload);
        toast.success("Event created successfully");
      }
      
      setIsDialogOpen(false);
      fetchEvents();
    } catch (e: any) {
      const errorMessage = e.response?.data?.message || e.message || "Failed to save event";
      toast.error(errorMessage);
      setError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete event
  const handleDeleteEvent = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this event? This action cannot be undone.")) return;
    
    setSubmitting(true);
    try {
      await organizerApi.deleteEvent(id);
      toast.success("Event deleted successfully");
      fetchEvents();
    } catch (e: any) {
      const errorMessage = e.response?.data?.message || e.message || "Failed to delete event";
      toast.error(errorMessage);
      setError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  // Confirm/publish event
  const handleConfirmEvent = async (id: string) => {
    try {
      await organizerApi.confirmEvent(id);
      toast.success("Event published successfully");
      fetchEvents();
    } catch (e: any) {
      const errorMessage = e.response?.data?.message || e.message || "Failed to publish event";
      toast.error(errorMessage);
    }
  };

  // View event details
  const handleViewEvent = (event: any) => {
    // TODO: Navigate to event details page or open detailed view modal
    console.log("View event:", event);
  };

  // Navigate to event dashboard
  const handleDashboard = (event: any) => {
    navigate(`/organizer/events/${event._id || event.slug}`);
  };

  return (
    <OrganizerLayout title="Events Management">
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-900 to-blue-700 bg-clip-text text-transparent">Manage Your Events</h2>
            <p className="text-black">Create, edit, and track your IEEE events</p>
          </div>
          <Button variant="default" size="lg" onClick={() => openDialog()} className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-4 rounded-xl font-semibold transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-xl hover:-translate-y-1">
            <Plus className="w-5 h-5 mr-2" />
            Create Event
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="bg-card rounded-2xl p-8 shadow-xl border border-border">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search events by title or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-input rounded-xl focus:ring-2 focus:ring-ring focus:border-transparent shadow-sm"
              />
            </div>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map(opt => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categoryOptions.map(opt => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Loading/Error */}
        {loading && (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin w-8 h-8 text-primary" />
          </div>
        )}
        {error && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Events Grid - Responsive Layout */}
        {!loading && !error && filteredEvents.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-8">
            {filteredEvents.map((event) => (
              <EventCard
                key={event._id}
                event={{
                  ...event,
                  registrations: event.registrationsCount,
                  // Keep location as string for OrganizerEvent interface compatibility
                  location: event.location || 'Online Event',
                  // Pass organizer info
                  organizer: {
                    name: 'IEEE Tunisia Section',
                    avatar: '/ieeelogo.png'
                  },
                  tags: event.tags || [event.category || 'Event'],
                  // Pricing structure
                  price: {
                    isFree: event.isFree || true,
                    amount: event.priceAmount || 0
                  },
                  registrationOpen: event.status === 'DRAFT' || event.status === 'PUBLISHED',
                  isSaved: false // Could be enhanced later
                }}
                onEdit={() => openDialog(event)}
                onView={handleViewEvent}
                onDelete={handleDeleteEvent}
                onAnalytics={() => {/* TODO: Navigate to analytics */}}
                onShare={() => {/* TODO: Share functionality */}}
                onDashboard={handleDashboard}
              />
            ))}
          </div>
        )}

        {/* No Events State */}
        {!loading && !error && filteredEvents.length === 0 && (
          <Card className="bg-card rounded-2xl shadow-xl border border-border">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Calendar className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold text-card-foreground mb-2">No events found</h3>
              <p className="text-muted-foreground text-center max-w-md">
                {searchTerm || selectedStatus !== "all" || selectedCategory !== "all"
                  ? "Try adjusting your search or filter criteria"
                  : "You haven't created any events yet. Click 'Create Event' to get started!"}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Create/Edit Dialog */}
        {isEdit ? (
          <EditEventForm
            open={isDialogOpen}
            onOpenChange={setIsDialogOpen}
            eventId={currentEvent?._id || ""}
            eventData={currentEvent}
            onEventUpdated={(event) => {
              setIsDialogOpen(false);
              fetchEvents();
            }}
          />
        ) : (
          <CreateEventForm
            open={isDialogOpen}
            onOpenChange={setIsDialogOpen}
            onEventCreated={(event) => {
              setIsDialogOpen(false);
              fetchEvents();
            }}
          />
        )}
      </div>
    </OrganizerLayout>
  );
}
