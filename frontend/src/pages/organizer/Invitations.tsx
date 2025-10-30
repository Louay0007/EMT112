import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import api from '@/services/api';
import { Check, X, Calendar, MapPin, Clock, User, Mail } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface Invitation {
  _id: string;
  eventId: {
    _id: string;
    title: string;
    description: string;
    date: string;
    location: string;
    bannerUrl?: string;
    category?: string;
    type?: string;
  };
  inviterId: {
    _id: string;
    name: string;
    photo?: string;
    organization?: string;
  };
  message?: string;
  status: string;
  createdAt: string;
}

/**
 * Invitations Page
 * Displays all pending collaboration invitations for the current organizer
 */
export default function InvitationsPage() {
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [responding, setResponding] = useState<string | null>(null);

  useEffect(() => {
    fetchInvitations();
  }, []);

  const fetchInvitations = async () => {
    try {
      setLoading(true);
      const response = await api.get('/organizer/invitations');
      setInvitations(response.data);
    } catch (error: any) {
      console.error('Failed to fetch invitations:', error);
      toast.error('Failed to load invitations');
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (invitationId: string, action: 'accept' | 'reject') => {
    try {
      setResponding(invitationId);
      await api.post(`/organizer/invitations/${invitationId}/respond`, { action });
      
      toast.success(
        action === 'accept' 
          ? '🎉 Invitation accepted! You are now a collaborator.' 
          : 'Invitation declined'
      );
      
      // Remove the invitation from the list
      setInvitations(prev => prev.filter(inv => inv._id !== invitationId));
    } catch (error: any) {
      console.error('Failed to respond to invitation:', error);
      toast.error(error.response?.data?.message || 'Failed to respond to invitation');
    } finally {
      setResponding(null);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <h1 className="text-3xl font-bold mb-6">Event Invitations</h1>
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-20 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Event Collaboration Invitations</h1>
        <p className="text-gray-600 mt-2">
          Manage invitations to collaborate on events from other organizers
        </p>
      </div>
      
      {invitations.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Mail className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No pending invitations
            </h3>
            <p className="text-gray-500">
              You'll see collaboration invitations from other organizers here
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {invitations.map((invitation) => (
            <Card key={invitation._id} className="overflow-hidden hover:shadow-lg transition-shadow">
              {/* Banner Image */}
              {invitation.eventId.bannerUrl && (
                <div 
                  className="h-32 bg-cover bg-center"
                  style={{ backgroundImage: `url(${invitation.eventId.bannerUrl})` }}
                >
                  <div className="h-full w-full bg-gradient-to-b from-transparent to-white" />
                </div>
              )}

              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <CardTitle className="text-2xl">{invitation.eventId.title}</CardTitle>
                      <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                        Pending
                      </Badge>
                    </div>
                    
                    {/* Inviter Info */}
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <User className="h-4 w-4" />
                      <span>
                        Invited by <strong className="text-gray-900">{invitation.inviterId.name}</strong>
                        {invitation.inviterId.organization && (
                          <span className="text-gray-500"> • {invitation.inviterId.organization}</span>
                        )}
                      </span>
                    </div>

                    {/* Event Categories */}
                    {(invitation.eventId.category || invitation.eventId.type) && (
                      <div className="flex gap-2 mt-2">
                        {invitation.eventId.category && (
                          <Badge variant="outline">{invitation.eventId.category}</Badge>
                        )}
                        {invitation.eventId.type && (
                          <Badge variant="outline">{invitation.eventId.type}</Badge>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Event Description */}
                {invitation.eventId.description && (
                  <p className="text-gray-700 line-clamp-2">
                    {invitation.eventId.description}
                  </p>
                )}

                {/* Personal Message */}
                {invitation.message && (
                  <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                    <p className="text-sm font-medium text-blue-900 mb-1">
                      Personal message:
                    </p>
                    <p className="text-sm text-blue-800 italic">
                      "{invitation.message}"
                    </p>
                  </div>
                )}
                
                {/* Event Details */}
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-blue-600" />
                    <span>{format(new Date(invitation.eventId.date), 'EEEE, MMMM dd, yyyy')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-blue-600" />
                    <span>{format(new Date(invitation.eventId.date), 'h:mm a')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-blue-600" />
                    <span>{invitation.eventId.location}</span>
                  </div>
                </div>

                {/* Invitation Date */}
                <p className="text-xs text-gray-500">
                  Invited {format(new Date(invitation.createdAt), 'MMM dd, yyyy')}
                </p>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-2">
                  <Button
                    onClick={() => handleRespond(invitation._id, 'accept')}
                    disabled={responding === invitation._id}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <Check className="h-4 w-4 mr-2" />
                    {responding === invitation._id ? 'Processing...' : 'Accept Invitation'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleRespond(invitation._id, 'reject')}
                    disabled={responding === invitation._id}
                    className="flex-1 border-gray-300 hover:bg-gray-100"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Decline
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
