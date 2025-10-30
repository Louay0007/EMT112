import { useMemo, useState } from "react";
import { Calendar, Clock, MapPin, Users, Search, CalendarDays, List } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SpeakerCalendar } from "@/components/speaker/SpeakerCalendar";
import { useQuery } from "@tanstack/react-query";
import { speakerApi } from "@/services/speakerApi";
import { useNavigate } from "react-router-dom";

type AgendaEvent = {
	id: number;
	title: string;
	conference: string;
	date: string; // ISO
	time: string;
	location: string;
	type: string;
	audience: number;
	status: string;
	description: string;
};

const statusColors: Record<string, string> = {
	confirmed: "bg-green-100 text-green-800 border-green-200",
	pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
	cancelled: "bg-red-100 text-red-800 border-red-200",
};

const typeColors: Record<string, string> = {
	KEYNOTE: "bg-primary/10 text-primary border-primary/20",
	WORKSHOP: "bg-blue-100 text-blue-800 border-blue-200",
	"TECHNICAL TALK": "bg-purple-100 text-purple-800 border-purple-200",
	"PANEL DISCUSSION": "bg-orange-100 text-orange-800 border-orange-200",
	CONGRESS: "bg-red-100 text-red-800 border-red-200",
	CONFERENCE: "bg-indigo-100 text-indigo-800 border-indigo-200",
	HACKATHON: "bg-green-100 text-green-800 border-green-200",
	NORMAL: "bg-gray-100 text-gray-800 border-gray-200",
	ONLINE: "bg-cyan-100 text-cyan-800 border-cyan-200",
};

export default function SpeakerAgenda() {
	const [searchTerm, setSearchTerm] = useState("");
	const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
	const navigate = useNavigate();


	// Use real API data with React Query
	const { data: eventsData, isLoading, error } = useQuery({
		queryKey: ["speakerEvents"],
		queryFn: () => speakerApi.getEvents(),
		retry: false
	});

	// Handle the events data structure from backend
	const apiEvents = useMemo(() => {
		if (isLoading || error || !eventsData) return [];
		
		// Backend returns { eventLinks: [], acceptedRequests: [] }
		if (eventsData.eventLinks && eventsData.acceptedRequests) {
			return [...eventsData.eventLinks, ...eventsData.acceptedRequests];
		}
		
		// Fallback if it's already an array
		return Array.isArray(eventsData) ? eventsData : [];
	}, [eventsData, isLoading, error]);

	const normalizedEvents: AgendaEvent[] = useMemo(
		() =>
			apiEvents.map((e: any) => {
				// Handle different date formats
				let eventDate = e.date;
				if (e.date && typeof e.date === 'string') {
					eventDate = new Date(e.date).toISOString();
				} else if (e.createdAt) {
					eventDate = new Date(e.createdAt).toISOString();
				}

				// Handle audience count from multiple possible fields
				let audience = 0;
				if (e.capacity && typeof e.capacity === 'number') {
					audience = e.capacity;
				} else if (e.registrationsCount && typeof e.registrationsCount === 'number') {
					audience = e.registrationsCount;
				} else if (e._count?.registrations && typeof e._count.registrations === 'number') {
					audience = e._count.registrations;
				}

				// Handle status mapping
				let status = "pending";
				if (e.status) {
					const statusStr = e.status.toString().toLowerCase();
					if (statusStr === "published" || statusStr === "confirmed") {
						status = "confirmed";
					} else if (statusStr === "cancelled" || statusStr === "canceled") {
						status = "cancelled";
					} else {
						status = statusStr;
					}
				}

				// Handle event type
				let eventType = "NORMAL";
				if (e.type) {
					eventType = e.type.toString().toUpperCase();
				}

				return {
					id: e._id ?? e.id ?? Math.random(),
					title: e.title ?? e.name ?? "Untitled Event",
					conference: e.category ?? e.conference ?? "General Event",
					date: eventDate,
					time: e.time ?? "",
					location: e.location ?? "TBD",
					type: eventType,
					audience: audience,
					status: status,
					description: e.description ?? e.bio ?? "No description available",
				};
			}),
		[apiEvents]
	);

	const filteredEvents = useMemo(() => {
		const q = searchTerm.toLowerCase();
		return normalizedEvents.filter(
			(ev) =>
				(ev.title || "").toLowerCase().includes(q) ||
				(ev.conference || "").toLowerCase().includes(q)
		);
	}, [normalizedEvents, searchTerm]);

	const upcomingEvents = useMemo(
		() =>
			filteredEvents
				.filter((ev) => ev.date && new Date(ev.date) >= new Date())
				.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
		[filteredEvents]
	);

	const pastEvents = useMemo(
		() =>
			filteredEvents
				.filter((ev) => ev.date && new Date(ev.date) < new Date())
				.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
		[filteredEvents]
	);

	const handleEventClick = (event: AgendaEvent) => {
		navigate(`/speaker/events/${event.id}`);
	};

	const EventCard = ({ event, isPast = false }: { event: AgendaEvent; isPast?: boolean }) => {
		const eventDate = new Date(event.date);
		const isToday = eventDate.toDateString() === new Date().toDateString();
		const isUpcoming = eventDate > new Date();
		
		return (
			<Card
				className={`group hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] cursor-pointer
					bg-gradient-to-br from-white via-blue-50/30 to-indigo-50/20 
					border-2 border-transparent hover:border-blue-200
					${isPast ? "opacity-75 hover:opacity-100" : ""}
					${isToday ? "ring-2 ring-blue-300 ring-opacity-50" : ""}
					${isUpcoming ? "shadow-lg" : "shadow-md"}`}
				onClick={() => handleEventClick(event)}
			>
				<CardHeader className="pb-4">
					<div className="flex justify-between items-start gap-4">
						<div className="space-y-3 flex-1">
							<div>
								<CardTitle className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-900 transition-colors">
									{event.title}
								</CardTitle>
								<div className="flex items-center gap-2 flex-wrap">
									<Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 font-medium">
										{event.conference}
									</Badge>
									{event.type && (
										<Badge 
											variant="outline" 
											className={`${typeColors[event.type] || "bg-gray-50 text-gray-700 border-gray-200"} font-medium`}
										>
											{event.type}
										</Badge>
									)}
								</div>
							</div>
						</div>
						<div className="flex flex-col items-end gap-2">
							<Badge 
								className={`${statusColors[event.status] || "bg-gray-100 text-gray-800 border-gray-200"} 
									px-3 py-1 font-semibold capitalize text-xs`}
							>
								{event.status === 'confirmed' ? '✅ Confirmed' : 
								 event.status === 'pending' ? '⏳ Pending' : 
								 event.status === 'cancelled' ? '❌ Cancelled' : event.status}
							</Badge>
							{isToday && (
								<Badge className="bg-green-100 text-green-800 border-green-200 px-2 py-1 text-xs font-semibold">
									Today
								</Badge>
							)}
						</div>
					</div>
				</CardHeader>

				<CardContent className="space-y-5">
					{event.description && (
						<p className="text-sm text-gray-600 line-clamp-3 leading-relaxed">
							{event.description}
						</p>
					)}

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						{/* Date & Time */}
						<div className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-200/50">
							<div className="flex items-center gap-3 text-blue-700 mb-2">
								<div className="p-2 rounded-lg bg-blue-200/50">
									<Calendar className="h-4 w-4" />
								</div>
								<span className="text-sm font-semibold">Date & Time</span>
							</div>
							<p className="text-sm text-gray-700 font-medium">
								{eventDate.toLocaleDateString("en-US", {
									weekday: "long",
									month: "long",
									day: "numeric",
									year: "numeric"
								})}
							</p>
							{event.time && (
								<p className="text-sm text-gray-600 mt-1">
									{event.time}
								</p>
							)}
						</div>

						{/* Location */}
						<div className="p-4 rounded-xl bg-gradient-to-br from-green-50 to-green-100/50 border border-green-200/50">
							<div className="flex items-center gap-3 text-green-700 mb-2">
								<div className="p-2 rounded-lg bg-green-200/50">
									<MapPin className="h-4 w-4" />
								</div>
								<span className="text-sm font-semibold">Location</span>
							</div>
							<p className="text-sm text-gray-700 font-medium">
								{event.location}
							</p>
						</div>

						{/* Audience */}
						<div className="p-4 rounded-xl bg-gradient-to-br from-purple-50 to-purple-100/50 border border-purple-200/50 md:col-span-2">
							<div className="flex items-center gap-3 text-purple-700 mb-2">
								<div className="p-2 rounded-lg bg-purple-200/50">
									<Users className="h-4 w-4" />
								</div>
								<span className="text-sm font-semibold">Expected Audience</span>
							</div>
							<div className="flex items-center justify-between">
								<p className="text-sm text-gray-700 font-medium">
									{event.audience.toLocaleString()} registered attendees
								</p>
								{event.audience > 500 && (
									<Badge className="bg-purple-100 text-purple-800 border-purple-200 text-xs">
										Large Event
									</Badge>
								)}
							</div>
						</div>
					</div>

					{/* Action Button */}
					<div className="pt-2">
						<Button 
							variant="outline" 
							size="sm" 
							className="w-full group-hover:bg-blue-50 group-hover:border-blue-300 group-hover:text-blue-700 transition-all duration-200"
						>
							View Event Details
						</Button>
					</div>
				</CardContent>
			</Card>
		);
	};

	return (
		<div className="p-6">
			<div className="max-w-7xl mx-auto space-y-6">
				{/* Header */}
				<div className="space-y-4">
					<div className="flex justify-between items-start">
						<div>
							<h1 className="text-3xl font-bold ieee-gradient-text">Event Agenda</h1>
							<p className="text-black">Manage your speaking schedule and event details</p>
						</div>

						{/* View Mode Toggle */}
						<div className="flex gap-2">
							<Button
								variant={viewMode === "calendar" ? "default" : "outline"}
								size="sm"
								onClick={() => setViewMode("calendar")}
								className={viewMode === "calendar" ? "bg-primary" : "border-primary/20"}
							>
								<CalendarDays className="h-4 w-4 mr-2" />
								Calendar
							</Button>
							<Button
								variant={viewMode === "list" ? "default" : "outline"}
								size="sm"
								onClick={() => setViewMode("list")}
								className={viewMode === "list" ? "bg-primary" : "border-primary/20"}
							>
								<List className="h-4 w-4 mr-2" />
								List
							</Button>
						</div>
					</div>

					{/* Search */}
					<div className="flex flex-col sm:flex-row gap-4">
						<div className="relative flex-1">
							<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-black" />
							<Input
								placeholder="Search events or conferences..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="pl-9"
							/>
						</div>
					</div>
				</div>

				{/* Content based on view mode */}
				{viewMode === "calendar" ? (
					<div className="animate-fade-in">
						{isLoading ? (
							<Card className="p-12 text-center shadow-card gradient-card border-0">
								<div className="animate-pulse">
									<Calendar className="h-12 w-12 mx-auto text-gray-400 mb-4" />
									<h3 className="text-lg font-semibold mb-2 text-gray-400">Loading calendar...</h3>
									<p className="text-gray-400">Fetching your speaking schedule</p>
								</div>
							</Card>
						) : error ? (
							<Card className="p-12 text-center shadow-card gradient-card border-0">
								<Calendar className="h-12 w-12 mx-auto text-red-400 mb-4" />
								<h3 className="text-lg font-semibold mb-2 text-red-600">Error loading calendar</h3>
								<p className="text-gray-600">Unable to fetch your speaking schedule. Please try again later.</p>
							</Card>
						) : (
							<SpeakerCalendar events={filteredEvents} onEventClick={handleEventClick} />
						)}
					</div>
				) : (
					/* Events Tabs for List View */
					<Tabs defaultValue="upcoming" className="space-y-6 animate-fade-in">
						<TabsList className="grid w-full max-w-md grid-cols-2">
							<TabsTrigger value="upcoming">Upcoming ({upcomingEvents.length})</TabsTrigger>
							<TabsTrigger value="past">Past Events ({pastEvents.length})</TabsTrigger>
						</TabsList>

						<TabsContent value="upcoming" className="space-y-6">
							{isLoading ? (
								<Card className="p-12 text-center shadow-card gradient-card border-0">
									<div className="animate-pulse">
										<Calendar className="h-12 w-12 mx-auto text-gray-400 mb-4" />
										<h3 className="text-lg font-semibold mb-2 text-gray-400">Loading events...</h3>
										<p className="text-gray-400">Fetching your speaking schedule</p>
									</div>
								</Card>
							) : error ? (
								<Card className="p-12 text-center shadow-card gradient-card border-0">
									<Calendar className="h-12 w-12 mx-auto text-red-400 mb-4" />
									<h3 className="text-lg font-semibold mb-2 text-red-600">Error loading events</h3>
									<p className="text-gray-600">Unable to fetch your speaking schedule. Please try again later.</p>
								</Card>
							) : upcomingEvents.length > 0 ? (
								<div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
									{upcomingEvents.map((event, index) => (
										<div key={event.id} className="animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
											<EventCard event={event} />
										</div>
									))}
								</div>
							) : (
								<Card className="p-12 text-center shadow-card gradient-card border-0">
									<Calendar className="h-12 w-12 mx-auto text-gray-400 mb-4" />
									<h3 className="text-lg font-semibold mb-2">No upcoming events</h3>
									<p className="text-gray-600">Your calendar is clear. Accept speaking requests to see your events here!</p>
								</Card>
							)}
						</TabsContent>

						<TabsContent value="past" className="space-y-6">
							{isLoading ? (
								<Card className="p-12 text-center shadow-card gradient-card border-0">
									<div className="animate-pulse">
										<Calendar className="h-12 w-12 mx-auto text-gray-400 mb-4" />
										<h3 className="text-lg font-semibold mb-2 text-gray-400">Loading events...</h3>
										<p className="text-gray-400">Fetching your event history</p>
									</div>
								</Card>
							) : error ? (
								<Card className="p-12 text-center shadow-card gradient-card border-0">
									<Calendar className="h-12 w-12 mx-auto text-red-400 mb-4" />
									<h3 className="text-lg font-semibold mb-2 text-red-600">Error loading events</h3>
									<p className="text-gray-600">Unable to fetch your event history. Please try again later.</p>
								</Card>
							) : pastEvents.length > 0 ? (
								<div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
									{pastEvents.map((event, index) => (
										<div key={event.id} className="animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
											<EventCard event={event} isPast />
										</div>
									))}
								</div>
							) : (
								<Card className="p-12 text-center shadow-card gradient-card border-0">
									<Calendar className="h-12 w-12 mx-auto text-gray-400 mb-4" />
									<h3 className="text-lg font-semibold mb-2">No past events</h3>
									<p className="text-gray-600">Your event history will appear here once you complete your first speaking engagement.</p>
								</Card>
							)}
						</TabsContent>
					</Tabs>
				)}
			</div>
		</div>
	);
}

