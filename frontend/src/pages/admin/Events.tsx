import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Edit, Trash2, Eye, Calendar, MapPin, Users, Tag, Star, Globe, 
  ExternalLink, UserCircle2, Mic2, CalendarDays, TrendingUp, CheckCircle2, 
  FileText, BarChart3, Clock, Target
} from 'lucide-react';

import { CreateEventForm } from '@/components/admin/CreateEventForm';
import { EditEventForm } from '@/components/admin/EditEventForm';
import { adminApi, AdminEvent, AdminUser } from '@/services/adminApi';
import { getImageUrl } from '@/utils/imageUtils';
type EventFormData = Omit<AdminEvent, '_id' | 'id' | 'createdAt' | 'updatedAt' | 'slug' | 'popularityScore' | 'organizersCount' | 'registrationsCount' | 'speakersCount' | 'resources' | 'pageContent' | 'pageSettings'>;

const Events = () => {
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [organizers, setOrganizers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<AdminEvent | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const filteredEvents = events.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    Promise.all([
      adminApi.getEvents(),
      adminApi.getOrganizers()
    ])
      .then(([eventsData, organizersData]) => {
        setEvents(eventsData);
        setOrganizers(organizersData);
      })
      .finally(() => setLoading(false));
  }, []);

  // Helper function to get organizer names
  const getOrganizerNames = (organizerIds: any[]) => {
    if (!organizerIds || organizerIds.length === 0) return 'No organizers';
    
    const names = organizerIds
      .map(item => {
        // If item is already a populated object with name, use it directly
        if (typeof item === 'object' && item?.name) {
          return item.name;
        }
        
        // Otherwise, treat it as an ID string and look it up
        if (typeof item === 'string') {
          const organizer = organizers.find(org => 
            org._id === item || (org as any).id === item
          );
          return organizer?.name || null;
        }
        
        return null;
      })
      .filter(name => name !== null); // Filter out null values
    
    // If no names found, return 'Unknown organizers'
    if (names.length === 0) {
      console.warn('Organizer data:', organizerIds);
      console.log('Available organizers:', organizers.map(o => ({ id: o._id, name: o.name })));
      return 'Unknown organizers';
    }
    
    return names.join(', ');
  };

  // Helper to sanitize event data for backend
  const sanitizeEventPayload = (data: EventFormData) => {
    const payload: any = {};
    if (data.title) payload.title = data.title;
    if (data.description) payload.description = data.description;
    if (data.date) payload.date = new Date(data.date).toISOString();
    if (data.location) payload.location = data.location;
    if (data.capacity !== undefined && data.capacity !== null && !isNaN(Number(data.capacity))) payload.capacity = Number(data.capacity);
    if (data.status) payload.status = data.status;
    if (data.category) payload.category = data.category;
    if (data.type) payload.type = data.type;
    if (data.eventTag) payload.eventTag = data.eventTag;
    if (data.facebookLink) payload.facebookLink = data.facebookLink;
    if (data.websiteLink) payload.websiteLink = data.websiteLink;
    if (data.bannerUrl) payload.bannerUrl = data.bannerUrl;
    if (data.logoUrl) payload.logoUrl = data.logoUrl;
    if (data.programImageUrl) payload.programImageUrl = data.programImageUrl;
    if (data.priceAmount !== undefined && data.priceAmount !== null) payload.priceAmount = Number(data.priceAmount);
    if (data.priceCurrency) payload.priceCurrency = data.priceCurrency;
    if (typeof data.isFree === 'boolean') payload.isFree = data.isFree;
    if (Array.isArray(data.sponsors) && data.sponsors.length) payload.sponsors = data.sponsors;
    if (Array.isArray(data.speakers) && data.speakers.length) payload.speakers = data.speakers;
    if (Array.isArray(data.organizerIds) && data.organizerIds.length) payload.organizerIds = data.organizerIds;
    return payload;
  };

  const handleCreateEvent = async (eventData: EventFormData) => {
    try {
      const payload = sanitizeEventPayload(eventData);
      const created = await adminApi.createEvent(payload);
      setEvents(prev => [...prev, created]);
    } catch (err) {
      // handle error (show toast, etc.)
    }
  };

  const handleEditEvent = (event: AdminEvent) => {
    setEditingEvent(event);
    setIsEditModalOpen(true);
  };


  const handleDeleteEvent = async (event: AdminEvent) => {
    if (!confirm(`Are you sure you want to delete "${event.title}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await adminApi.deleteEvent(event.id || event._id);
      setEvents(prev => prev.filter(e => (e.id !== event.id && e._id !== event._id)));
    } catch (err) {
      // handle error (show toast, etc.)
    }
  };



  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'bg-blue-100 text-blue-800';
      case 'PUBLISHED': return 'bg-green-100 text-green-800';
      case 'CANCELLED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header - Enhanced with Icon */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 sm:p-3 bg-blue-900 rounded-xl shadow-lg">
              <CalendarDays className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold text-blue-900">Events Management</h1>
          </div>
          <p className="text-gray-600 mt-1 sm:mt-2 text-base sm:text-lg pl-0 sm:pl-14">Manage all IEEE events and activities</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-900 hover:bg-blue-800 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-bold transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-95 w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
          <span>Add New Event</span>
        </button>
      </div>

      {/* Search and Stats - Enhanced */}
      <div className="bg-white rounded-2xl p-4 sm:p-8 shadow-lg border-2 border-gray-200">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-6">
          <div className="relative flex-1 max-w-md w-full lg:w-auto">
            <Search className="w-5 h-5 absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-900" />
            <input
              type="text"
              placeholder="Search events by title, location, type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white text-gray-900 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-900 shadow-sm text-base"
            />
          </div>
        </div>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white rounded-xl p-3 sm:p-4 border-2 border-gray-200">
            <div className="flex items-center justify-between mb-1">
              <CalendarDays className="w-5 h-5 sm:w-6 sm:h-6 text-blue-900" />
              <div className="text-xl sm:text-2xl font-bold text-blue-900">{events.length}</div>
            </div>
            <div className="text-xs sm:text-sm font-semibold text-blue-900">Total Events</div>
          </div>
          <div className="bg-white rounded-xl p-3 sm:p-4 border-2 border-gray-200">
            <div className="flex items-center justify-between mb-1">
              <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-blue-900" />
              <div className="text-xl sm:text-2xl font-bold text-blue-900">{events.filter(e => e.status === 'PUBLISHED').length}</div>
            </div>
            <div className="text-xs sm:text-sm font-semibold text-blue-900">Published</div>
          </div>
          <div className="bg-white rounded-xl p-3 sm:p-4 border-2 border-gray-200">
            <div className="flex items-center justify-between mb-1">
              <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-blue-900" />
              <div className="text-xl sm:text-2xl font-bold text-blue-900">{events.filter(e => e.status === 'DRAFT').length}</div>
            </div>
            <div className="text-xs sm:text-sm font-semibold text-blue-900">Drafts</div>
          </div>
          <div className="bg-white rounded-xl p-3 sm:p-4 border-2 border-gray-200">
            <div className="flex items-center justify-between mb-1">
              <Users className="w-5 h-5 sm:w-6 sm:h-6 text-blue-900" />
              <div className="text-xl sm:text-2xl font-bold text-blue-900">{events.reduce((sum, e) => sum + (e.registrationsCount ?? 0), 0)}</div>
            </div>
            <div className="text-xs sm:text-sm font-semibold text-blue-900">Total Registrations</div>
          </div>
        </div>

        {/* Events List - Desktop Table Enhanced */}
        <div className="hidden lg:block overflow-x-auto mt-6 rounded-xl border-2 border-gray-200">
          <table className="w-full">
            <thead className="bg-blue-900">
              <tr>
                <th className="text-left py-4 px-6 font-bold text-white">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="w-4 h-4" />
                    Event Details
                  </div>
                </th>
                <th className="text-left py-4 px-6 font-bold text-white">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Date
                  </div>
                </th>
                <th className="text-left py-4 px-6 font-bold text-white">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Location
                  </div>
                </th>
                <th className="text-left py-4 px-6 font-bold text-white">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Registration
                  </div>
                </th>
                <th className="text-left py-4 px-6 font-bold text-white">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    Status
                  </div>
                </th>
                <th className="text-left py-4 px-6 font-bold text-white">
                  <div className="flex items-center gap-2">
                    <Edit className="w-4 h-4" />
                    Actions
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredEvents.map((event, index) => (
                <tr key={event.id || event._id} className={`border-b-2 border-gray-100 hover:bg-blue-50 transition-all duration-200 ${
                  index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                }`}>
                  <td className="py-4 px-6">
                    <div className="flex items-start gap-3">
                      {event.logoUrl && (
                        <img src={getImageUrl(event.logoUrl)} alt={`${event.title} logo`} className="w-10 h-10 rounded object-contain border border-border" />
                      )}
                      <div>
                        <h3 className="font-semibold text-card-foreground">{event.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{event.description}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <span className="inline-flex items-center gap-1 bg-primary/10 text-primary text-xs px-2 py-1 rounded-full">
                            {event.type}
                          </span>
                          <span className="inline-flex items-center gap-1 bg-secondary text-xs px-2 py-1 rounded-full">
                            <Tag className="w-3 h-3" /> {event.category}
                          </span>
                          {event.eventTag && (
                            <span className="inline-flex items-center gap-1 bg-accent text-accent-foreground text-xs px-2 py-1 rounded-full">
                              #{event.eventTag}
                            </span>
                          )}
                        </div>
                        {event.organizerIds && event.organizerIds.length > 0 && (
                          <div className="mt-2 flex items-center gap-1 text-xs text-gray-600">
                            <UserCircle2 className="w-3 h-3" />
                            <span className="font-medium">Organizers:</span>
                            <span className="truncate">{getOrganizerNames(event.organizerIds)}</span>
                            {event.organizerIds.length > 1 && (
                              <span className="bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded-full text-[10px] font-medium">
                                +{event.organizerIds.length}
                              </span>
                            )}
                          </div>
                        )}
                        <div className="mt-2 flex flex-wrap items-center gap-3">
                          {event.registrationLink && (
                            <a href={event.registrationLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline text-xs">
                              <ExternalLink className="w-3 h-3" /> Register
                            </a>
                          )}
                          {event.websiteLink && (
                            <a href={event.websiteLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline text-xs">
                              <Globe className="w-3 h-3" /> Website
                            </a>
                          )}
                          {event.facebookLink && (
                            <a href={event.facebookLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline text-xs">
                              <ExternalLink className="w-3 h-3" /> Facebook
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-2 text-sm text-gray-700">
                      <Calendar className="w-4 h-4 text-blue-900" />
                      <div>
                        <p className="font-medium">{new Date(event.date).toLocaleDateString()}</p>
                        {/* No time field in new model */}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-2 text-sm text-gray-700">
                      <MapPin className="w-4 h-4 text-blue-900" />
                      <span>{event.location}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-2 text-sm text-gray-700">
                      <Users className="w-4 h-4 text-blue-900" />
                      <span>{event.registrationsCount ?? 0}/{event.capacity ?? 0}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${((event.registrationsCount ?? 0) / (event.capacity ?? 1)) * 100}%` }}
                      ></div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${getStatusColor(event.status)}`}>
                      {event.status}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEditEvent(event)}
                        className="p-2.5 text-blue-900 hover:bg-blue-100 rounded-lg transition-all active:scale-95"
                        title="Edit event"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteEvent(event)}
                        className="p-2.5 text-red-600 hover:bg-red-100 rounded-lg transition-all active:scale-95"
                        title="Delete event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards - Enhanced */}
        <div className="lg:hidden space-y-4 mt-6">
          {filteredEvents.map((event) => (
            <div key={event.id || event._id} className="bg-white border-2 border-gray-200 rounded-xl p-4 shadow-md hover:shadow-lg hover:border-blue-900 transition-all duration-200">
              <div className="flex items-start gap-3 mb-3">
                {event.logoUrl && (
                  <img src={getImageUrl(event.logoUrl)} alt={`${event.title} logo`} className="w-12 h-12 rounded object-contain border border-border flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-blue-900 text-lg mb-1">{event.title}</h3>
                  <p className="text-sm text-gray-600 line-clamp-2 mb-2">{event.description}</p>
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-900 text-xs px-2 py-1 rounded-full font-semibold">
                      {event.type}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">
                      <Tag className="w-3 h-3" /> {event.category}
                    </span>
                    {event.eventTag && (
                      <span className="inline-flex items-center gap-1 bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">
                        #{event.eventTag}
                      </span>
                    )}
                  </div>
                  {event.organizerIds && event.organizerIds.length > 0 && (
                    <div className="flex items-center gap-1 text-xs text-gray-600">
                      <UserCircle2 className="w-3 h-3" />
                      <span className="font-medium">Organizers:</span>
                      <span className="truncate">{getOrganizerNames(event.organizerIds)}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <div className="p-1.5 bg-blue-100 rounded">
                    <Calendar className="w-4 h-4 text-blue-900" />
                  </div>
                  <span>{new Date(event.date).toLocaleDateString()}</span>
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <div className="p-1.5 bg-blue-100 rounded">
                    <MapPin className="w-4 h-4 text-blue-900" />
                  </div>
                  <span>{event.location}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <div className="p-1.5 bg-blue-100 rounded">
                      <Users className="w-4 h-4 text-blue-900" />
                    </div>
                    <span>{event.registrationsCount ?? 0}/{event.capacity ?? 0}</span>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(event.status)}`}>
                    {event.status}
                  </span>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${((event.registrationsCount ?? 0) / (event.capacity ?? 1)) * 100}%` }}
                  ></div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-3 border-t-2 border-gray-100">
                  <button
                    onClick={() => handleEditEvent(event)}
                    className="flex-1 flex items-center justify-center gap-2 bg-blue-900 text-white px-3 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-800 transition-all active:scale-95 shadow-sm"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteEvent(event)}
                    className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white px-3 py-2.5 rounded-xl text-sm font-bold hover:bg-red-700 transition-all active:scale-95 shadow-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>

                {(event.registrationLink || event.websiteLink || event.facebookLink) && (
                  <div className="flex flex-wrap gap-3 pt-2 border-t border-gray-100">
                    {event.registrationLink && (
                      <a href={event.registrationLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-blue-600 hover:underline text-sm">
                        <ExternalLink className="w-3 h-3" /> Register
                      </a>
                    )}
                    {event.websiteLink && (
                      <a href={event.websiteLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-blue-600 hover:underline text-sm">
                        <Globe className="w-3 h-3" /> Website
                      </a>
                    )}
                    {event.facebookLink && (
                      <a href={event.facebookLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-blue-600 hover:underline text-sm">
                        <ExternalLink className="w-3 h-3" /> Facebook
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Modal */}
      <div className="fixed inset-0 z-50 sm:static sm:z-auto">
        <CreateEventForm
          open={isModalOpen}
          onOpenChange={setIsModalOpen}
          onEventCreated={(event) => {
            setEvents(prev => [...prev, event]);
            setIsModalOpen(false);
          }}
        />
      </div>

      {/* Edit Modal */}
      <div className="fixed inset-0 z-50 sm:static sm:z-auto">
        {editingEvent && (
          <EditEventForm
            open={isEditModalOpen}
            onOpenChange={setIsEditModalOpen}
            event={editingEvent}
            onEventUpdated={(updatedEvent) => {
              setEvents(prev => prev.map(e => (e.id === updatedEvent.id || e._id === updatedEvent._id) ? updatedEvent : e));
              setIsEditModalOpen(false);
              setEditingEvent(null);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default Events;
