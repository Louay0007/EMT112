import { api } from './api';

export type EventPostVisibility = 'public' | 'organizers' | 'attendees';

export type EventPost = {
  _id: string;
  eventId: string;
  content: string;
  imageUrl: string;
  pinned: boolean;
  visibility: EventPostVisibility;
  likes: number;
  liked?: boolean;
  author?: {
    _id: string;
    name: string;
    photo?: string;
    organization?: string;
  } | null;
  createdAt: string;
};

export const eventPostsApi = {
  async listPublic(eventId: string, params?: { before?: string; limit?: number }) {
    const { data } = await api.get<EventPost[]>(`/public/events/${eventId}/posts`, {
      params,
    });
    return data;
  },

  async like(eventId: string, postId: string) {
    const { data } = await api.post<{ likes: number; liked: boolean }>(`/public/events/${eventId}/posts/${postId}/like`);
    return data;
  },

  async unlike(eventId: string, postId: string) {
    const { data } = await api.post<{ likes: number; liked: boolean }>(`/public/events/${eventId}/posts/${postId}/unlike`);
    return data;
  },

  async create(eventId: string, body: { content?: string; imageUrl: string; pinned?: boolean; visibility?: EventPostVisibility }) {
    const { data } = await api.post<EventPost>(`/organizer/events/${eventId}/posts`, body);
    return data;
  },

  async update(eventId: string, postId: string, body: { content?: string; imageUrl?: string; pinned?: boolean; visibility?: EventPostVisibility }) {
    const { data } = await api.patch<EventPost>(`/organizer/events/${eventId}/posts/${postId}`, body);
    return data;
  },

  async remove(eventId: string, postId: string) {
    const { data } = await api.delete<{ ok: true }>(`/organizer/events/${eventId}/posts/${postId}`);
    return data;
  },

  async pin(eventId: string, postId: string, pinned: boolean) {
    const { data } = await api.patch<EventPost>(`/organizer/events/${eventId}/posts/${postId}/pin`, { pinned });
    return data;
  },
};


