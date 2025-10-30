export interface FeedEventLocation {
  name: string;
  address?: string;
  city?: string;
  isOnline: boolean;
  isHybrid: boolean;
}

export interface FeedEventOrganizer {
  id: string;
  name: string;
  avatar: string;
  organization?: string;
}

export interface FeedEventPrice {
  isFree: boolean;
  amount?: number;
  currency?: string;
}

export interface FeedEventSpeaker {
  name: string;
  title?: string;
  avatar?: string;
}

export interface FeedEventAgendaItem {
  time?: string;
  title?: string;
  speaker?: string;
}

export interface FeedEvent {
  id: string;
  slug?: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  image: string;
  location: FeedEventLocation;
  organizer: FeedEventOrganizer;
  tags: string[];
  capacity: number;
  registered: number;
  status: 'live' | 'upcoming' | 'ended' | 'cancelled' | string;
  price: FeedEventPrice;
  speakers: FeedEventSpeaker[];
  agenda: FeedEventAgendaItem[];
  likes: number;
  isSaved: boolean;
  registrationOpen?: boolean;
}


