import { useEffect, useMemo, useState } from 'react';
import adminApi, { AdminEvent } from '@/services/adminApi';
import { FeedEvent } from '@/types/feed';
import { getImageUrl } from '@/utils/imageUtils';

// Extend AdminEvent with optional fields that may be returned from backend
type ExtendedAdminEvent = AdminEvent & {
  slug?: string;
  online?: boolean;
  organizersCount?: number;
  popularityScore?: number;
  _count?: { registrations?: number };
};

interface UseEventsReturn {
  events: FeedEvent[];
  loading: boolean;
  error: string | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortBy: 'newest' | 'soonest' | 'popular';
  setSortBy: (sort: 'newest' | 'soonest' | 'popular') => void;
  filters: any;
  setFilters: (filters: any) => void;
  toggleSave: (eventId: string) => void;
  shareEvent: (eventId: string) => void;
}

export const useEvents = (): UseEventsReturn => {
  const [events, setEvents] = useState<FeedEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'soonest' | 'popular'>('newest');
  const [filters, setFilters] = useState({
    dateRange: 'all',
    format: [], // online, in-person
    location: '',
    category: '', // CS, RAS, IAS, WIE, CONGRESS
    type: '', // CONGRESS, CONFERENCE, HACKATHON, NORMAL, ONLINE
    tags: [],
    price: 'all',
    availability: 'all',
    liked: false, // Show only liked/saved events
    status: 'PUBLISHED', // Only show published events by default
  });
  const [page, setPage] = useState(1);

  const mapAdminEventToFeedEvent = (e: ExtendedAdminEvent): FeedEvent => {
    // Extract organizer info from populated organizerIds
    const getOrganizerInfo = () => {
      const organizers = (e as any).organizerIds || [];
      if (Array.isArray(organizers) && organizers.length > 0) {
        const firstOrganizer = organizers[0];
        // Handle if organizer is populated object
        if (typeof firstOrganizer === 'object' && firstOrganizer !== null) {
          const org = firstOrganizer.organizer || firstOrganizer;
          return {
            id: org._id?.toString() || org.id || '',
            name: org.name || 'Organizer',
            avatar: getImageUrl(org.photo || org.logoUrl || org.avatar),
            organization: org.organization || org.company || '',
          };
        }
      }
      // Fallback - use event creator ID if available
      return {
        id: (e as any).createdBy || '',
        name: e?.organizersCount ? `${e.organizersCount} organizers` : 'Organizer',
        avatar: '',
        organization: e.eventTag || '',
      };
    };

    return {
      id: String((e as any)._id || e.id),
      slug: e.slug,
      title: e.title,
      startDate: e.date,
      endDate: e.date,
      location: {
        name: e.location,
        address: e.location,
        city: e.location,
        isOnline: !!e.online,
        isHybrid: false,
      },
      organizer: getOrganizerInfo(),
      tags: [e.eventTag || e.category || e.type].filter(Boolean) as string[],
      image: getImageUrl(e.bannerUrl || e.logoUrl),
      capacity: e.capacity ?? 0,
      registered: (e as any)?._count?.registrations ?? 0,
      status: 'upcoming',
      description: e.description,
      price: {
        isFree: !!e.isFree,
        amount: e.priceAmount,
        currency: e.priceCurrency,
      },
      speakers: [],
      agenda: Array.isArray((e as any).agenda) ? ((e as any).agenda as any[]) : [],
      likes: Math.round((e.popularityScore || 0) * 10),
      isSaved: false,
      // surfaced from backend feed service
      registrationOpen: !!(e as any).registrationOpen,
    };
  };

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const params: any = {
        page,
        limit: 12,
        search: searchQuery || undefined,
        category: filters.category || undefined,
        type: filters.type || undefined,
        status: filters.status || 'PUBLISHED', // Filter by status
        location: filters.location || undefined,
        sortBy,
      };
      const data = await adminApi.getFeedEvents(params);
      const mapped = data.items.map((item) => mapAdminEventToFeedEvent(item as ExtendedAdminEvent));
      setEvents(mapped);
    } catch (e: any) {
      setError(e?.message || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, sortBy, filters.category, filters.type, filters.status, filters.location, page]);

  const filteredAndSortedEvents = useMemo(() => {
    // Frontend-only filters (optional extras like price/availability/format/date/tags)
    let filtered = [...events];
    
    // Price filter
    if (filters.price !== 'all') {
      filtered = filtered.filter(ev => (filters.price === 'free' ? ev.price.isFree : !ev.price.isFree));
    }
    
    // Availability filter
    if (filters.availability !== 'all') {
      filtered = filtered.filter(ev => {
        const rate = ev.capacity ? (ev.registered / ev.capacity) * 100 : 0;
        if (filters.availability === 'open') return rate < 70;
        if (filters.availability === 'limited') return rate >= 70 && rate < 100;
        if (filters.availability === 'full') return rate >= 100;
        return true;
      });
    }
    
    // Format filter (online/in-person)
    if (filters.format.length > 0) {
      filtered = filtered.filter(ev => {
        if (filters.format.includes('online') && ev.location.isOnline) return true;
        if (filters.format.includes('in-person') && !ev.location.isOnline) return true;
        return false;
      });
    }
    
    // Date range filter
    if (filters.dateRange !== 'all') {
      const now = new Date();
      filtered = filtered.filter(ev => {
        const eventDate = new Date(ev.startDate);
        if (filters.dateRange === 'today') {
          return eventDate.toDateString() === now.toDateString();
        }
        if (filters.dateRange === 'thisweek') {
          const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
          return eventDate >= now && eventDate <= weekFromNow;
        }
        if (filters.dateRange === 'thismonth') {
          return eventDate.getMonth() === now.getMonth() && eventDate.getFullYear() === now.getFullYear();
        }
        return true;
      });
    }
    
    // Tags filter (eventTag matching)
    if (filters.tags.length > 0) {
      filtered = filtered.filter(ev => {
        return filters.tags.some(tag => 
          ev.tags.some(eventTag => 
            eventTag.toLowerCase().includes(tag.toLowerCase())
          )
        );
      });
    }
    
    // Liked filter - show only saved/liked events
    if (filters.liked) {
      filtered = filtered.filter(ev => ev.isSaved);
    }
    
    return filtered;
  }, [events, filters]);

  const toggleSave = (eventId: string) => {
    setEvents(prevEvents => prevEvents.map(e => (e.id === eventId ? { ...e, isSaved: !e.isSaved } : e)));
  };

  const shareEvent = (eventId: string) => {
    const event = events.find(e => e.id === eventId);
    if (event && navigator.share) {
      navigator.share({ title: event.title, text: event.description, url: window.location.href + `?event=${eventId}` });
    } else {
      const url = window.location.href + `?event=${eventId}`;
      navigator.clipboard.writeText(url);
    }
  };

  return {
    events: filteredAndSortedEvents,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    filters,
    setFilters,
    toggleSave,
    shareEvent,
  };
};