import api from '@/services/api'

export type SpeakerProfile = {
	_id: string;
	userId: string;
	name: string;
	title: string;
	organization: string;
	location?: string;
	email: string;
	website?: string;
	photo?: string; // avatar
	bio: string;
	expertise: string[];
	topics?: string[];
	speakingTopics?: string[];
	achievements?: string[];
	awards?: string[];
	createdAt: string;
	updatedAt: string;
};

export type SpeakerEvent = {
	_id: string
	title: string
	description: string
	date: string
	location: string
	capacity?: number
	status: 'DRAFT' | 'PUBLISHED' | 'CANCELLED'
	category: 'CS' | 'RAS' | 'IAS' | 'WIE' | 'CONGRESS'
	type: 'CONGRESS' | 'CONFERENCE' | 'HACKATHON' | 'NORMAL' | 'ONLINE'
	bannerUrl?: string
	logoUrl?: string
	[extra: string]: any
}

export type SpeakerEventsResponse = {
	eventLinks: SpeakerEvent[]
	acceptedRequests: SpeakerEvent[]
}

export type SpeakerRequest = {
	_id: string
	eventId: string
	speakerId: string
	workshopId?: string
	topic: string
	workshopDescription: string
	message: string
	proposedDate?: string
	panelTitle: string
	expectedAudience?: number
	status: 'pending' | 'accepted' | 'rejected'
	createdAt: string
	updatedAt: string
	event?: SpeakerEvent
}

export const speakerApi = {
	async getProfile() {
		const { data } = await api.get<SpeakerProfile>('/speaker/profile');
		return data;
	},
	async updateProfile(data: Partial<SpeakerProfile>) {
		const res = await api.patch<SpeakerProfile>('/speaker/profile', data);
		return res.data;
	},
	async uploadPhoto(photoUrl: string) {
		const res = await api.post<{ id: number; photo: string }>('/speaker/profile/upload-photo', { photoUrl });
		return res.data;
	},
	async getEvents() {
		const { data } = await api.get<SpeakerEventsResponse>('/speaker/events');
		return data;
	},
	async getRequests() {
		const { data } = await api.get<SpeakerRequest[]>('/speaker/requests');
		return data;
	},
	async acceptRequest(id: string) {
		const res = await api.post(`/speaker/requests/${id}/accept`, {});
		return res.data;
	},
	async rejectRequest(id: string) {
		const res = await api.post(`/speaker/requests/${id}/reject`, {});
		return res.data;
	},
	async uploadSpeakerImage(file: File) {
		const form = new FormData();
		form.append('file', file);
		const res = await api.post<{ url: string }>('/file-upload/speaker-image', form, {
			headers: { 'Content-Type': 'multipart/form-data' },
		});
		return res.data;
	},
	async getAnalytics() {
		const { data } = await api.get('/speaker/analytics');
		return data;
	},
	async getDashboardStats() {
		const { data } = await api.get('/speaker/dashboard/stats');
		return data;
	},
};

export default speakerApi


