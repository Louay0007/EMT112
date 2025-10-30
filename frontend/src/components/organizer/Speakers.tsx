import React, { useEffect, useState } from 'react';
import OrganizerLayout from '@/components/organizer/OrganizerLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, MessageSquare, Award, Building, Mail, Search, Star, Calendar, MapPin, Users, TrendingUp, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import organizerApi, { Speaker as SpeakerType, SpeakerRequest, OrganizerEvent } from '@/services/organizerApi';
import { getAuthToken } from '@/services/api';

type Props = {};

function SpeakerCard({ speaker, onRequest }: { 
  speaker: SpeakerType; 
  onRequest: (s: SpeakerType) => void;
}) {
  return (
    <Card className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-200 bg-white overflow-hidden relative shadow-sm hover:shadow-lg">
      
      <CardHeader className="pb-4 relative">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl"></div>
          <div className="relative flex items-center gap-4">
            <Avatar className="h-20 w-20 ring-4 ring-white shadow-lg">
              {speaker.photo ? 
                <AvatarImage 
                  src={speaker.photo} 
                  className="object-cover" 
                  onError={(e) => {
                    console.log('Image load error for speaker:', speaker.name, 'URL:', speaker.photo);
                    e.currentTarget.style.display = 'none';
                  }}
                /> : 
                <AvatarFallback className="bg-blue-600 text-white text-2xl font-bold">
                  {speaker.name?.charAt(0) ?? 'S'}
                </AvatarFallback>
              }
            </Avatar>
            <div className="flex-1 min-w-0">
              <CardTitle className="text-2xl text-gray-900 group-hover:text-blue-600 transition-colors duration-300 truncate">
                {speaker.name}
              </CardTitle>
              {speaker.title && 
                <p className="text-sm text-blue-600 font-medium truncate mb-1">
                  {speaker.title}
                </p>
              }
              {speaker.organization && 
                <p className="text-xs text-gray-600 font-medium truncate">
                  {speaker.organization}
                </p>
              }
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 relative">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-blue-50 border border-blue-100">
          <div className="flex items-center gap-2 text-sm text-gray-900">
            <div className="p-2 rounded-lg bg-blue-100">
              <Award className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <div className="font-bold text-lg text-blue-900">{speaker._count?.speakerEvents ?? 0}</div>
              <div className="text-xs text-gray-600">Events</div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-900">
            <div className="p-2 rounded-lg bg-blue-100">
              <Star className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <div className="font-bold text-lg text-blue-900">{speaker.rating || 4.8}</div>
              <div className="text-xs text-gray-600">Rating</div>
            </div>
          </div>
        </div>

        {/* Expertise Tags */}
        {speaker.expertise && (
          <div className="flex flex-wrap gap-2">
            {speaker.expertise.map((skill, index) => (
              <Badge key={index} variant="secondary" className="text-xs px-2 py-1 bg-blue-100 text-blue-700 border-blue-200">
                {skill}
              </Badge>
            ))}
          </div>
        )}

        {/* Bio Section */}
        {speaker.bio && (
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
            <p className="text-sm text-gray-700 line-clamp-3 leading-relaxed">{speaker.bio}</p>
          </div>
        )}

        {/* Contact Info */}
        <div className="grid grid-cols-1 gap-2 p-3 rounded-xl bg-gray-50 border border-gray-200">
          <div className="flex items-center gap-3 text-sm text-gray-900">
            <div className="p-1.5 rounded-lg bg-blue-100">
              <Mail className="h-3 w-3 text-blue-600" />
            </div>
            <span className="truncate font-medium text-xs text-gray-700">{speaker.email}</span>
          </div>
          
          {speaker.location && (
            <div className="flex items-center gap-3 text-sm text-gray-900">
              <div className="p-1.5 rounded-lg bg-blue-100">
                <MapPin className="h-3 w-3 text-blue-600" />
              </div>
              <span className="truncate font-medium text-xs text-gray-700">{speaker.location}</span>
            </div>
          )}
        </div>

        {/* Action Button */}
        <Button 
          className="w-full font-semibold py-3 rounded-lg transition-all duration-300 shadow-sm hover:shadow-md bg-blue-600 hover:bg-blue-700 text-white"
          onClick={() => onRequest(speaker)}
        >
          <MessageSquare className="h-4 w-4 mr-2" /> Request Speaker
        </Button>
      </CardContent>
    </Card>
  );
}

export default function OrganizerSpeakers(__props: Props) {
  const [searchTerm, setSearchTerm] = useState('');
  const [requestingSpeaker, setRequestingSpeaker] = useState<SpeakerType | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [workshopTitle, setWorkshopTitle] = useState('');
  const [workshopDetails, setWorkshopDetails] = useState('');
  const [expectedAudience, setExpectedAudience] = useState('');
  const [requestLoading, setRequestLoading] = useState(false);

  const queryClient = useQueryClient();

  // Get current user ID from JWT token
  const getCurrentUserId = () => {
    const token = getAuthToken();
    if (!token) return null;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload?.id;
    } catch {
      return null;
    }
  };

  const userId = getCurrentUserId();

  // Fetch speakers with real API
  const { data: speakersData, isLoading: speakersLoading, error: speakersError } = useQuery<SpeakerType[]>({
    queryKey: ['speakers'],
    queryFn: async () => {
      try {
        const result = await organizerApi.getAllSpeakers();
        console.log('Speakers API Response:', result);
        return result;
      } catch (error) {
        console.error('Speakers API Error:', error);
        throw error;
      }
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch speaker requests with real API
  const { data: requestsData, isLoading: requestsLoading, error: requestsError } = useQuery<SpeakerRequest[]>({
    queryKey: ['speakerRequests'],
    queryFn: async () => {
      try {
        console.log('🔍 Fetching speaker requests...');
        const result = await organizerApi.getSpeakerRequests();
        console.log('🔍 Speaker Requests API Response:', result);
        console.log('🔍 Response type:', typeof result);
        console.log('🔍 Response length:', Array.isArray(result) ? result.length : 'Not an array');
        return result;
      } catch (error) {
        console.error('🔍 Speaker Requests API Error:', error);
        throw error;
      }
    },
    enabled: !!userId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Fetch events with real API
  const { data: eventsData, isLoading: eventsLoading, error: eventsError } = useQuery<OrganizerEvent[]>({
    queryKey: ['organizerEvents'],
    queryFn: async () => {
      try {
        const result = await organizerApi.getEvents();
        console.log('Events API Response:', result);
        return result;
      } catch (error) {
        console.error('Events API Error:', error);
        throw error;
      }
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Ensure data is always an array with proper fallbacks
  const speakers = Array.isArray(speakersData) ? speakersData : [];
  const requests = Array.isArray(requestsData) ? requestsData : [];

  // Debug logging
  React.useEffect(() => {
    if (speakersData) {
      console.log('🔍 Speakers data received:', speakersData);
      speakersData.forEach((speaker, index) => {
        console.log(`🔍 Speaker ${index}:`, {
          name: speaker.name,
          photo: speaker.photo,
          email: speaker.email,
          title: speaker.title,
          organization: speaker.organization
        });
      });
    }
  }, [speakersData]);

  React.useEffect(() => {
    if (requestsData) {
      console.log('🔍 Speaker requests data received:', requestsData);
      requestsData.forEach((request, index) => {
        console.log(`🔍 Request ${index}:`, {
          id: request._id,
          speaker: request.speaker,
          event: request.event,
          topic: request.topic,
          status: request.status
        });
      });
    }
  }, [requestsData]);
  const events = Array.isArray(eventsData) ? eventsData : [];

  // Debug logging
  console.log('🔍 Final requests array:', requests);
  console.log('🔍 Requests length:', requests.length);
  console.log('🔍 Requests data:', requestsData);

  // Filter speakers based on search term
  const filteredSpeakers = speakers.filter(speaker => 
    (speaker.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (speaker.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (speaker.organization || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (speaker.expertise || []).some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Note: Accept/Reject functionality is handled by the speaker, not the organizer
  // Organizers can only view the status of their requests

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const openRequestDialog = (speaker: SpeakerType) => {
    // Check if there's already a pending request for this speaker
    const existingRequest = requests.find(r => 
      r.speakerId === speaker._id && r.status === 'pending'
    );
    
    if (existingRequest) {
      toast.error(
        `You already have a pending request for ${speaker.name}. ` +
        `Please wait for their response or check the Speaker Requests section below.`,
        { duration: 5000 }
      );
      return;
    }
    
    setRequestingSpeaker(speaker);
    setSelectedEventId('');
    setWorkshopTitle('');
    setWorkshopDetails('');
    setExpectedAudience('');
  };

  const submitRequest = async () => {
    if (!requestingSpeaker) return;
    if (!selectedEventId || !workshopTitle.trim() || !workshopDetails.trim() || !expectedAudience.trim()) {
      toast.error('Please fill all fields');
      return;
    }
    
    // Validate topic length (minimum 5 characters as per backend validation)
    if (workshopTitle.trim().length < 5) {
      toast.error('Workshop title must be at least 5 characters long');
      return;
    }
    
    // Validate expected audience is a positive number
    const audienceNumber = parseInt(expectedAudience);
    if (isNaN(audienceNumber) || audienceNumber < 1) {
      toast.error('Expected audience must be a positive number');
      return;
    }
    setRequestLoading(true);
    try {
      await organizerApi.requestSpeakerDetailed(selectedEventId, {
        speakerId: requestingSpeaker._id,
        topic: workshopTitle,
        workshopDescription: workshopDetails,
        panelTitle: workshopTitle,
        expectedAudience: audienceNumber,
      });
      toast.success('Speaker request sent successfully!');
      setRequestingSpeaker(null);
      queryClient.invalidateQueries({ queryKey: ['speakerRequests'] });
    } catch (err: any) {
      console.error('Speaker request error:', err);
      
      // Handle specific error cases
      if (err?.message?.includes('already exists')) {
        toast.error(err.message, {
          duration: 5000,
          description: 'You can check the existing request in the Speaker Requests section below.'
        });
      } else if (err?.message?.includes('not found')) {
        toast.error('Event or speaker not found. Please refresh and try again.');
      } else if (err?.message?.includes('permission')) {
        toast.error('You do not have permission to request speakers for this event.');
      } else {
        toast.error('Failed to send request. Please try again.');
      }
    } finally {
      setRequestLoading(false);
    }
  };

  const loading = speakersLoading || requestsLoading || eventsLoading;
  const error = speakersError || requestsError || eventsError;

  if (loading) {
    return (
      <OrganizerLayout title="Speaker Management">
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-lg text-black">Loading speakers...</p>
        </div>
      </OrganizerLayout>
    );
  }

  if (error) {
    return (
      <OrganizerLayout title="Speaker Management">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <p className="text-lg text-red-600">Failed to load speaker data</p>
            <p className="text-sm text-gray-500 mt-2">Please try refreshing the page</p>
          </div>
        </div>
      </OrganizerLayout>
    );
  }

  return (
    <OrganizerLayout title="Speaker Management">
      <div className="space-y-8">
        {/* Enhanced Hero Section */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-blue-800 p-8 text-white shadow-xl">
          <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,rgba(255,255,255,0.1),rgba(255,255,255,0.3))]"></div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h1 className="text-4xl font-bold mb-3">Speaker Directory</h1>
              <p className="text-blue-100 max-w-xl text-lg leading-relaxed">
                Connect with industry experts and thought leaders for your IEEE events. 
                Browse our curated selection of speakers across technology domains.
              </p>
              <div className="flex items-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-200" />
                  <span className="text-blue-100">{speakers.length} Available Speakers</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-200" />
                  <span className="text-blue-100">High Quality</span>
                </div>
              </div>
            </div>
            <div className="w-full md:w-96">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-blue-300" />
                <Input
                  placeholder="Search speakers by name, expertise, or organization..."
                  value={searchTerm}
                  onChange={handleSearch}
                  className="w-full pl-10 bg-white/10 border-white/20 text-white placeholder:text-blue-200 focus:bg-white/20 focus:border-white/40"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-600 text-white">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{speakers.length}</div>
                  <div className="text-sm text-gray-600">Total Speakers</div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-600 text-white">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{requests.filter(r => r.status === 'accepted').length}</div>
                  <div className="text-sm text-gray-600">Confirmed</div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-600 text-white">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{requests.filter(r => r.status === 'pending').length}</div>
                  <div className="text-sm text-gray-600">Pending</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Speakers Grid */}
        {filteredSpeakers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSpeakers.map(speaker => (
              <SpeakerCard 
                key={speaker._id} 
                speaker={speaker} 
                onRequest={openRequestDialog}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="mx-auto w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-4">
              <Users className="w-12 h-12 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Speakers Found</h3>
            <p className="text-gray-600 mb-4">
              {searchTerm ? 'No speakers match your search criteria.' : 'No speakers are available at the moment.'}
            </p>
            {searchTerm && (
              <Button 
                variant="outline" 
                onClick={() => setSearchTerm('')}
                className="text-blue-600 border-blue-600 hover:bg-blue-50"
              >
                Clear Search
              </Button>
            )}
          </div>
        )}

        {/* Enhanced Speaker Requests Section */}
        <div className="bg-white rounded-2xl p-8 border border-gray-200 mt-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Speaker Requests</h2>
              <p className="text-sm text-gray-600 mt-1">Track your speaker invitation status and manage responses</p>
            </div>
            <Badge variant="outline" className="px-4 py-2 bg-blue-50 text-blue-700 border-blue-200">
              {requests.length} Active Requests
            </Badge>
          </div>
          
          {requests.length === 0 ? (
            <div className="text-center py-12 bg-blue-50 rounded-xl border border-blue-100">
              <MessageSquare className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Active Requests</h3>
              <p className="text-gray-600">Start by inviting speakers to your events</p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map(r => (
                <div key={r._id} className="flex items-center justify-between p-6 rounded-xl bg-white border border-gray-200 hover:shadow-md transition-all duration-300">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-14 w-14 ring-2 ring-gray-100">
                      {r.speaker?.photo ? 
                        <AvatarImage 
                          src={r.speaker.photo} 
                          className="object-cover" 
                          onError={(e) => {
                            console.log('Image load error for speaker request:', r.speaker?.name, 'URL:', r.speaker?.photo);
                            e.currentTarget.style.display = 'none';
                          }}
                        /> : 
                        <AvatarFallback className="bg-blue-600 text-white">
                          {r.speaker?.name?.charAt(0) ?? 'S'}
                        </AvatarFallback>
                      }
                    </Avatar>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 text-lg">
                        {r.speaker?.name || 'Unknown Speaker'}
                      </div>
                      <div className="text-sm text-gray-600 mb-1">
                        {r.event?.title || 'Unknown Event'}
                      </div>
                      {r.topic && (
                        <div className="text-sm text-blue-600 font-medium mb-1">
                          Topic: {r.topic}
                        </div>
                      )}
                      {r.workshopDescription && (
                        <div className="text-xs text-gray-500 line-clamp-2">
                          {r.workshopDescription}
                        </div>
                      )}
                      <div className="text-xs text-gray-500 mt-1">
                        Requested on {new Date(r.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge 
                      variant={r.status === 'pending' ? 'secondary' : r.status === 'accepted' ? 'default' : 'destructive'}
                      className="px-4 py-2 capitalize font-medium"
                    >
                      {r.status === 'pending' ? '⏳ Pending' : r.status === 'accepted' ? '✅ Accepted' : '❌ Declined'}
                    </Badge>
                    {r.status === 'pending' && (
                      <div className="text-xs text-gray-500">
                        Waiting for speaker response
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Enhanced Request Dialog */}
        <Dialog open={!!requestingSpeaker} onOpenChange={() => setRequestingSpeaker(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-gray-900">Request Speaker</DialogTitle>
            </DialogHeader>

            <div className="space-y-6">
              {/* Speaker Info */}
              <div className="flex items-center gap-4 p-4 rounded-xl bg-blue-50 border border-blue-100">
                <Avatar className="h-16 w-16 ring-4 ring-white shadow-lg">
                  {requestingSpeaker?.photo ? 
                    <AvatarImage src={requestingSpeaker.photo} /> : 
                    <AvatarFallback className="bg-blue-600 text-white text-xl">
                      {requestingSpeaker?.name?.charAt(0) ?? 'S'}
                    </AvatarFallback>
                  }
                </Avatar>
                <div>
                  <div className="font-bold text-xl text-gray-900">{requestingSpeaker?.name}</div>
                  <div className="text-sm text-blue-600">{requestingSpeaker?.title}</div>
                  <div className="text-xs text-gray-600">{requestingSpeaker?.organization}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">Select Event</label>
                  <Select value={selectedEventId} onValueChange={setSelectedEventId}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose an event..." />
                    </SelectTrigger>
                    <SelectContent>
                      {events.map(event => (
                        <SelectItem key={event._id} value={event._id}>{event.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">Workshop Title</label>
                  <Input 
                    value={workshopTitle} 
                    onChange={e => setWorkshopTitle(e.target.value)} 
                    placeholder="Enter workshop title (minimum 5 characters)..." 
                    className="w-full"
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    {workshopTitle.length}/5 characters minimum
                    {workshopTitle.length >= 5 && (
                      <span className="text-green-600 ml-2">✓</span>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Workshop Details</label>
                <Textarea 
                  value={workshopDetails} 
                  onChange={e => setWorkshopDetails(e.target.value)} 
                  placeholder="Describe the workshop subject, objectives, and expected outcomes..." 
                  className="min-h-[120px]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Expected Audience Size</label>
                <Input 
                  type="number"
                  value={expectedAudience} 
                  onChange={e => setExpectedAudience(e.target.value)} 
                  placeholder="Enter estimated number of attendees (e.g., 50)" 
                  min="1"
                  className="w-full"
                />
                <p className="text-xs text-gray-500 mt-1">Estimated number of people who will attend this workshop</p>
              </div>

              <div className="flex gap-3 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setRequestingSpeaker(null)} 
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={submitRequest} 
                  disabled={requestLoading} 
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {requestLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Sending Request...
                    </>
                  ) : (
                    <>
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Send Request
                    </>
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </OrganizerLayout>
  );
}