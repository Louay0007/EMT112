import React, { useMemo, useState } from "react";
import { MessageSquare, Calendar, MapPin, Users, Clock, CheckCircle, XCircle, Eye } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { speakerApi } from "@/services/speakerApi";

// Mock data for speaker requests
const mockRequests = [
  {
    id: 1,
    status: "pending",
    event: {
      id: 1,
      title: "TSYP 11.0 Opening Ceremony",
      category: "Keynote",
      type: "Conference",
      organizerName: "IEEE TSYP Team",
      organization: "IEEE Tunisia Section",
      description: "Join us as a keynote speaker for TSYP 11.0, Tunisia's largest student conference. Share your insights on technology leadership and innovation.",
      requirements: "Prepare a 45-minute keynote on emerging technologies and their impact on student professional development.",
      date: "2025-09-15",
      duration: "45 minutes",
      location: "Palais des Congrès, Tunis",
      audience: 300,
      priority: "high",
      registrationsCount: 250,
      fee: "Covered + Accommodation"
    },
    submittedAt: "2025-08-20"
  },
  {
    id: 2,
    status: "under_review",
    event: {
      id: 2,
      title: "Women in Tech Workshop",
      category: "Workshop",
      type: "Technical",
      organizerName: "WIE Tunisia",
      organization: "IEEE WIE Affinity Group",
      description: "Lead a technical workshop focusing on AI and machine learning for women in engineering.",
      requirements: "Hands-on workshop with practical examples and code demonstrations.",
      date: "2025-10-01",
      duration: "2 hours",
      location: "Virtual",
      audience: 150,
      priority: "medium",
      registrationsCount: 120
    },
    submittedAt: "2025-08-15"
  },
  {
    id: 3,
    status: "accepted",
    event: {
      id: 3,
      title: "IEEE Day 2025 Panel",
      category: "Panel Discussion",
      type: "Professional",
      organizerName: "IEEE Tunisia Section",
      organization: "IEEE Tunisia Section",
      description: "Participate in a panel discussion about the future of engineering education and professional development.",
      requirements: "Share experiences and insights about IEEE's role in professional growth.",
      date: "2025-10-05",
      duration: "90 minutes",
      location: "Sfax Digital Center",
      audience: 200,
      priority: "medium",
      registrationsCount: 180
    },
    submittedAt: "2025-08-10"
  },
  {
    id: 4,
    status: "pending",
    event: {
      id: 4,
      title: "Student Leadership Workshop",
      category: "Workshop",
      type: "Leadership",
      organizerName: "IEEE Student Branch",
      organization: "INSAT IEEE Student Branch",
      description: "Conduct a workshop on leadership skills and IEEE volunteering opportunities for student members.",
      requirements: "Interactive session with leadership activities and IEEE volunteer experiences.",
      date: "2025-09-25",
      duration: "3 hours",
      location: "INSAT, Tunis",
      audience: 100,
      priority: "high",
      registrationsCount: 80
    },
    submittedAt: "2025-08-18"
  },
  {
    id: 5,
    status: "rejected",
    event: {
      id: 5,
      title: "Technical Writing Seminar",
      category: "Seminar",
      type: "Skills Development",
      organizerName: "IEEE Young Professionals",
      organization: "IEEE YP Tunisia",
      description: "Lead a seminar on technical writing and paper publication strategies.",
      requirements: "Cover IEEE paper writing guidelines and publication process.",
      date: "2025-11-15",
      duration: "4 hours",
      location: "ENIT, Tunis",
      audience: 120,
      priority: "low",
      registrationsCount: 90
    },
    submittedAt: "2025-08-05"
  }
];

const useSpeakerRequests = () => {
  const qc = useQueryClient();
  const query = useQuery({ 
    queryKey: ['speakerRequests'], 
    queryFn: () => speakerApi.getRequests(),
    retry: false
  });
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['speakerRequests'] });
    qc.invalidateQueries({ queryKey: ['speakerEvents'] });
    qc.invalidateQueries({ queryKey: ['speakerDashboardStats'] });
  };
  const accept = useMutation({ 
    mutationFn: async (id: string) => {
      return await speakerApi.acceptRequest(id);
    }, 
    onSuccess: invalidate 
  });
  const reject = useMutation({ 
    mutationFn: async (id: string) => {
      return await speakerApi.rejectRequest(id);
    }, 
    onSuccess: invalidate 
  });
  return { ...query, accept, reject };
}

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  under_review: "bg-blue-100 text-blue-800 border-blue-200",
  accepted: "bg-green-100 text-green-800 border-green-200",
  rejected: "bg-red-100 text-red-800 border-red-200"
};

const priorityColors = {
  high: "bg-red-100 text-red-800 border-red-200",
  medium: "bg-orange-100 text-orange-800 border-orange-200",
  low: "bg-gray-100 text-gray-800 border-gray-200"
};

// Add types for event and request
interface EventObj {
  id?: number | string;
  _id?: string;
  title?: string;
  category?: string;
  type?: string;
  organizerName?: string;
  organization?: string;
  description?: string;
  requirements?: string;
  date?: string;
  duration?: string;
  location?: string;
  audience?: number;
  priority?: string;
  registrationsCount?: number;
  fee?: string;
  capacity?: number;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  venue?: string;
}

interface SpeakerRequest {
  _id: string;
  id: string;
  status: string;
  eventId: EventObj; // strictly EventObj, never string
  createdAt?: string;
  updatedAt?: string;
  expectedAudience?: number;
  topic?: string;
  message?: string;
  workshopDescription?: string;
  panelTitle?: string;
  submittedAt?: string;
  proposedDate?: string;
}

export default function SpeakerRequests() {
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);
  const [response, setResponse] = useState("");
  const { toast } = useToast();
  const { data: requestsData, isLoading, accept, reject, error } = useSpeakerRequests();
  
  // Debug: Log the requests data
  React.useEffect(() => {
    if (requestsData) {
      console.log('🔍 Speaker Requests Data:', requestsData);
      requestsData.forEach((req, index) => {
        console.log(`🔍 Request ${index}:`, {
          id: req._id,
          expectedAudience: req.expectedAudience,
          eventCapacity: req.eventId != null && typeof req.eventId === 'object' && 'capacity' in (req.eventId as any) ? (req.eventId as any).capacity : undefined,
          topic: req.topic,
          status: req.status
        });
      });
    }
  }, [requestsData]);

  // Normalize requests to have consistent _id, id, and eventId fields and types
  const requests: SpeakerRequest[] = React.useMemo(() => {
    const normalizeEvent = (event: any): EventObj => {
      if (!event || typeof event !== 'object') return {};
      return {
        ...event,
        id: event.id ?? event._id ?? '',
        _id: event._id ?? event.id ?? '',
        capacity: event.capacity ?? event.audience ?? undefined,
      };
    };
    const normalizeRequest = (req: any): SpeakerRequest => {
      // Support both mock and real data
      let eventRaw = req.eventId ?? req.event;
      // If eventRaw is a string, replace with empty object
      if (typeof eventRaw !== 'object' || eventRaw === null) eventRaw = {};
      const eventObj = normalizeEvent(eventRaw);
      return {
        _id: req._id ?? req.id?.toString() ?? '',
        id: req.id?.toString() ?? req._id ?? '',
        status: req.status ?? '',
        eventId: eventObj,
        createdAt: req.createdAt ?? req.submittedAt ?? '',
        updatedAt: req.updatedAt ?? req.submittedAt ?? '',
        expectedAudience: req.expectedAudience ?? eventObj.capacity ?? eventObj.audience,
        topic: req.topic,
        message: req.message,
        workshopDescription: req.workshopDescription,
        panelTitle: req.panelTitle,
        submittedAt: req.submittedAt,
        proposedDate: req.proposedDate,
      };
    };
    if (!requestsData || error) return mockRequests.map(normalizeRequest);
    return (Array.isArray(requestsData) ? requestsData : mockRequests).map(normalizeRequest);
  }, [requestsData, error]);

  const pendingRequests = useMemo(() => requests.filter((r: SpeakerRequest) => {
    const s = (r.status || '').toLowerCase();
    return s === 'pending' || s === 'PENDING'.toLowerCase();
  }), [requests]);
  const reviewRequests = useMemo(() => requests.filter((r: SpeakerRequest) => (r.status || '').toLowerCase() === 'under_review'), [requests]);
  const processedRequests = useMemo(() => requests.filter((r: SpeakerRequest) => ['accepted', 'rejected'].includes((r.status || '').toLowerCase())), [requests]);

  const handleResponse = async (requestId: string, action: 'accept' | 'decline') => {
    try {
      if (action === 'accept') await accept.mutateAsync(requestId); else await reject.mutateAsync(requestId);
      toast({ title: `Request ${action}ed`, description: `The organizer will be notified.`, duration: 3000 });
    } catch (e: any) {
      toast({ title: 'Action failed', description: e.message ?? 'Please try again', duration: 3000 });
    } finally {
      setSelectedRequest(null);
      setResponse("");
    }
  };

  const RequestCard = ({ request }: { request: SpeakerRequest }) => {
    // Helper function to safely get event data
    const getEventData = (field: string, fallback: string = 'TBD') => {
      return request.eventId?.[field] || fallback;
    };

    const getEventDate = () => {
      // First priority: Event date from populated eventId
      if (request.eventId && typeof request.eventId === 'object' && 'date' in request.eventId) {
        try {
          const date = (request.eventId as any).date;
          if (typeof date === 'string') {
            return new Date(date).toLocaleDateString();
          } else if (date && typeof date === 'object') {
            if ('toLocaleDateString' in date && typeof date.toLocaleDateString === 'function') {
              return date.toLocaleDateString();
            } else if ('$date' in date) {
              return new Date(date.$date).toLocaleDateString();
            }
          }
        } catch (error) {
          console.error('Error parsing event date:', error);
        }
      }
      // Second priority: Proposed date from request
      if (request.proposedDate) {
        try {
          return new Date(request.proposedDate).toLocaleDateString();
        } catch (error) {
          console.error('Error parsing proposed date:', error);
        }
      }
      // Third priority: Event creation date
      if (request.eventId && typeof request.eventId === 'object' && 'createdAt' in request.eventId) {
        try {
          const createdAt = (request.eventId as any).createdAt;
          if (typeof createdAt === 'string') {
            return new Date(createdAt).toLocaleDateString();
          } else if (createdAt && typeof createdAt === 'object' && 'toLocaleDateString' in createdAt && typeof createdAt.toLocaleDateString === 'function') {
            return createdAt.toLocaleDateString();
          }
        } catch (error) {
          console.error('Error parsing event createdAt:', error);
        }
      }
      // Fallback: Request submission date
      if (request.submittedAt) {
        try {
          return new Date(request.submittedAt).toLocaleDateString();
        } catch (error) {
          console.error('Error parsing submittedAt:', error);
        }
      }
      return 'TBD';
    };

    const getEventLocation = () => {
      // First priority: Event location from populated eventId
      if (request.eventId?.location) {
        return request.eventId.location;
      }
      
      // Second priority: Event venue (alternative field)
      if (request.eventId?.venue) {
        return request.eventId.venue;
      }
      
      // Fallback: Default message
      return 'Location TBD';
    };


    return (
    <Card className="hover:shadow-xl transition-all duration-300 hover:scale-[1.02] bg-gradient-to-br from-white to-blue-50/50 border border-blue-100">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start gap-4">
          <div className="space-y-2">
            <div className="space-y-1">
              <CardTitle className="text-xl font-bold text-blue-900">{request.eventId?.title ?? 'Event'}</CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                  {request.eventId?.category ?? request.eventId?.type ?? ''}
                </Badge>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge className={`${statusColors[((request.status || '') + '').toLowerCase() as keyof typeof statusColors]} text-xs font-semibold px-3 py-1`}>
              {(request.status || '').toString().replace('_', ' ').toUpperCase()}
            </Badge>
            {request.createdAt && (
              <p className="text-xs text-muted-foreground">
                Received {new Date(request.createdAt).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-blue-700">
            <Users className="h-4 w-4" />
            <span className="text-sm font-medium">IEEE Event</span>
            {request.eventId?.category && (
              <>
                <span className="text-muted-foreground">•</span>
                <span className="text-sm text-muted-foreground">{request.eventId.category}</span>
              </>
            )}
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">{request.eventId?.description ?? request.workshopDescription ?? ''}</p>
          {request.topic && (
            <div className="flex items-center gap-2 text-blue-700">
              <MessageSquare className="h-4 w-4" />
              <span className="text-sm font-medium">Topic: {request.topic}</span>
            </div>
          )}
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 rounded-lg bg-blue-50/50 border border-blue-100">
            <div className="flex items-center gap-2 text-blue-700 mb-1">
              <Calendar className="h-4 w-4" />
              <span className="text-sm font-medium">Date & Time</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {getEventDate()}
            </p>
          </div>
          
          <div className="p-3 rounded-lg bg-blue-50/50 border border-blue-100">
            <div className="flex items-center gap-2 text-blue-700 mb-1">
              <MapPin className="h-4 w-4" />
              <span className="text-sm font-medium">Location</span>
            </div>
            <p className="text-sm text-muted-foreground truncate">
              {getEventLocation()}
            </p>
          </div>

          <div className="p-3 rounded-lg bg-blue-50/50 border border-blue-100">
            <div className="flex items-center gap-2 text-blue-700 mb-1">
              <Users className="h-4 w-4" />
              <span className="text-sm font-medium">Expected Audience</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {request.expectedAudience ?? (typeof request.eventId === 'object' && request.eventId !== null && 'capacity' in request.eventId ? request.eventId.capacity : 'TBD')} attendees
            </p>
          </div>

          {request.message && (
            <div className="p-3 rounded-lg bg-blue-50/50 border border-blue-100">
              <div className="flex items-center gap-2 text-blue-700 mb-1">
                <MessageSquare className="h-4 w-4" />
                <span className="text-sm font-medium">Message</span>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {request.message}
              </p>
            </div>
          )}
          
        </div>
        
        <div className="flex items-center justify-between pt-2 border-t">
          {/* Fee if provided */}
          <div className="flex gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" onClick={() => setSelectedRequest(request)}>
                  <Eye className="h-4 w-4 mr-1" />
                  View Details
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader className="pb-4 border-b">
                  <div className="flex items-center justify-between">
                    <div>
                      <DialogTitle className="text-2xl font-bold text-gray-900">
                        {request.eventId?.title ?? 'Event Request'}
                      </DialogTitle>
                      <DialogDescription className="text-lg text-gray-600 mt-1">
                        {request.eventId?.type ?? ''} • {request.eventId?.category ?? ''}
                      </DialogDescription>
                    </div>
                    <Badge 
                      variant={request.status === 'pending' ? 'secondary' : request.status === 'accepted' ? 'default' : 'destructive'}
                      className="px-3 py-1 text-sm font-medium"
                    >
                      {request.status === 'pending' ? '⏳ Pending' : request.status === 'accepted' ? '✅ Accepted' : '❌ Declined'}
                    </Badge>
                  </div>
                </DialogHeader>
                
                <div className="space-y-6 py-4">
                  {/* Event Overview Section */}
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                    <h3 className="text-lg font-semibold text-blue-900 mb-3 flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      Event Overview
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-blue-600" />
                          <span className="font-medium text-gray-700">Date & Time:</span>
                          <span className="text-gray-900">{getEventDate()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-blue-600" />
                          <span className="font-medium text-gray-700">Location:</span>
                          <span className="text-gray-900">{getEventLocation()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-blue-600" />
                          <span className="font-medium text-gray-700">Expected Audience:</span>
                          <span className="text-gray-900">{typeof request.eventId === 'object' && request.eventId !== null && 'capacity' in request.eventId && request.eventId.capacity !== undefined
                            ? request.eventId.capacity
                            : request.expectedAudience ?? 'TBD'} attendees</span>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-700">Event Type:</span>
                          <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200">
                            {request.eventId?.type ?? '—'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-700">Category:</span>
                          <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200">
                            {request.eventId?.category ?? '—'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-700">Status:</span>
                          <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200">
                            {request.eventId?.status ?? '—'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Speaking Details Section */}
                  <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                    <h3 className="text-lg font-semibold text-green-900 mb-3 flex items-center gap-2">
                      <MessageSquare className="h-5 w-5" />
                      Speaking Details
                    </h3>
                    <div className="space-y-4">
                      {request.topic && (
                        <div>
                          <h4 className="font-semibold text-gray-800 mb-2">Topic</h4>
                          <p className="text-gray-700 bg-white p-3 rounded border">{request.topic}</p>
                        </div>
                      )}
                      
                      <div>
                        <h4 className="font-semibold text-gray-800 mb-2">Workshop Description</h4>
                        <p className="text-gray-700 bg-white p-3 rounded border">
                          {request.workshopDescription || request.eventId?.description || 'No description provided'}
                        </p>
                      </div>

                      {request.panelTitle && request.panelTitle !== request.topic && (
                        <div>
                          <h4 className="font-semibold text-gray-800 mb-2">Panel Title</h4>
                          <p className="text-gray-700 bg-white p-3 rounded border">{request.panelTitle}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Organizer Message Section */}
                  {request.message && (
                    <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-100">
                      <h3 className="text-lg font-semibold text-yellow-900 mb-3 flex items-center gap-2">
                        <MessageSquare className="h-5 w-5" />
                        Message from Organizer
                      </h3>
                      <p className="text-gray-700 bg-white p-3 rounded border">{request.message}</p>
                    </div>
                  )}

                  {/* Request Information Section */}
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Clock className="h-5 w-5" />
                      Request Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Request ID:</span>
                        <span className="text-gray-900 font-mono text-xs">{request.id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Requested On:</span>
                        <span className="text-gray-900">{new Date(request.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Last Updated:</span>
                        <span className="text-gray-900">{new Date(request.updatedAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Current Status:</span>
                        <Badge 
                          variant={request.status === 'pending' ? 'secondary' : request.status === 'accepted' ? 'default' : 'destructive'}
                          className="text-xs"
                        >
                          {request.status?.toUpperCase() || 'UNKNOWN'}
                        </Badge>
                      </div>
                    </div>
                  </div>

                </div>
                
                {/* Action Buttons */}
                {(request.status || '').toLowerCase() === 'pending' && (
                  <DialogFooter className="pt-4 border-t">
                    <div className="flex gap-3 w-full">
                      <Button 
                        variant="outline" 
                        onClick={() => handleResponse(request.id, 'decline')}
                        className="flex-1 border-destructive/20 text-destructive hover:bg-destructive/5"
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Decline Request
                      </Button>
                      <Button 
                        onClick={() => handleResponse(request.id, 'accept')}
                        className="flex-1 bg-primary hover:bg-primary-deep"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Accept Request
                      </Button>
                    </div>
                  </DialogFooter>
                )}
              </DialogContent>
            </Dialog>
            
            {(request.status || '').toLowerCase() === 'pending' && (
              <>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => handleResponse(request.id, 'decline')}
                  className="border-destructive/20 text-destructive hover:bg-destructive/5"
                >
                  <XCircle className="h-4 w-4" />
                </Button>
                <Button 
                  size="sm"
                  onClick={() => handleResponse(request.id, 'accept')}
                  className="bg-primary hover:bg-primary-deep"
                >
                  <CheckCircle className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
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
        <div>
          <h1 className="text-3xl font-bold ieee-gradient-text">Speaking Requests</h1>
          <p className="text-muted-foreground">Review and respond to event invitations from organizers</p>
        </div>
      </div>

      {/* Requests Tabs */}
      <Tabs defaultValue="pending" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="pending">New ({pendingRequests.length})</TabsTrigger>
          <TabsTrigger value="review">Review ({reviewRequests.length})</TabsTrigger>
          <TabsTrigger value="processed">History ({processedRequests.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-6">
          {pendingRequests.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {pendingRequests.map((request, index) => (
                <div key={request.id} className="animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                  <RequestCard request={request} />
                </div>
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center shadow-card gradient-card border-0">
              <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No pending requests</h3>
              <p className="text-muted-foreground">New speaking invitations will appear here when organizers reach out.</p>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="review" className="space-y-6">
          {reviewRequests.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {reviewRequests.map((request, index) => (
                <div key={request.id} className="animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                  <RequestCard request={request} />
                </div>
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center shadow-card gradient-card border-0">
              <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No requests under review</h3>
              <p className="text-muted-foreground">Requests you've responded to but are still being processed will appear here.</p>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="processed" className="space-y-6">
          {processedRequests.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {processedRequests.map((request, index) => (
                <div key={request.id} className="animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                  <RequestCard request={request} />
                </div>
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center shadow-card gradient-card border-0">
              <CheckCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No processed requests</h3>
              <p className="text-muted-foreground">Your request history will appear here as you accept or decline invitations.</p>
            </Card>
          )}
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
}