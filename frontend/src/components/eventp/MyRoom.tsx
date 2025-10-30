import React, { useState, useEffect } from 'react';
import { Bed, User, MapPin, MessageSquare, CheckCircle, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import publicApi from '@/services/publicApi';
import { toast } from 'sonner';

interface MyRoomProps {
  eventId: string;
  eventTitle: string;
  userRegistrationStatus: string | null;
  isAuthenticated: boolean;
}

export const MyRoom: React.FC<MyRoomProps> = ({
  eventId,
  eventTitle,
  userRegistrationStatus,
  isAuthenticated,
}) => {
  const [roomData, setRoomData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [enrollmentData, setEnrollmentData] = useState<any>(null);

  const canShowRoom = isAuthenticated && 
    (userRegistrationStatus === 'CONFIRMED' || userRegistrationStatus === 'PENDING');

  useEffect(() => {
    if (canShowRoom) {
      loadRoomData();
    }
  }, [canShowRoom]);

  const loadRoomData = async () => {
    try {
      setLoading(true);
      const [roomInfo, enrollmentDetails] = await Promise.all([
        publicApi.getMyRoom(eventId),
        publicApi.getMyEnrollment(eventId)
      ]);
      
      setRoomData(roomInfo);
      setEnrollmentData(enrollmentDetails);
    } catch (error) {
      console.error('Error loading room data:', error);
      toast.error('Failed to load room information');
    } finally {
      setLoading(false);
    }
  };

  if (!canShowRoom) {
    return (
      <Card className="shadow-sm">
        <CardContent className="text-center py-12">
          <Bed className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-semibold mb-2">Access Restricted</h3>
          <p className="text-muted-foreground">
            Room information is only available for confirmed attendees.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your room information...</p>
        </div>
      </div>
    );
  }

  const hasRoomAssignment = roomData?.assignmentStatus === 'ASSIGNED' && roomData?.roomAssignment;
  const hasRoomPreference = roomData?.roomPreference;

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-l-4 border-l-blue-900 bg-gradient-to-r from-blue-50 to-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Bed className="w-6 h-6 text-blue-900" />
            My Room Information
          </CardTitle>
          <p className="text-sm text-blue-700">
            Your accommodation details for <strong>{eventTitle}</strong>
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-900">
                {hasRoomAssignment ? 'Assigned' : 'Pending'}
              </div>
              <div className="text-sm text-blue-600">Room Status</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-700">
                {enrollmentData?.status === 'CONFIRMED' ? 'Confirmed' : 'Pending'}
              </div>
              <div className="text-sm text-blue-600">Registration</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Room Assignment */}
      <Card className="shadow-sm bg-white border border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900">
            <MapPin className="w-5 h-5 text-blue-900" />
            Room Assignment
          </CardTitle>
        </CardHeader>
        <CardContent>
          {hasRoomAssignment ? (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="w-5 h-5 text-blue-900" />
                <span className="font-semibold text-blue-900">Room Assigned</span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Bed className="w-4 h-4 text-blue-900" />
                  <span className="font-medium text-blue-900">Room:</span>
                  <span className="bg-blue-100 px-2 py-1 rounded text-blue-900 font-mono">
                    {roomData.roomAssignment}
                  </span>
                </div>
                {roomData.roommates && roomData.roommates.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-900" />
                      <span className="font-medium text-blue-900">Roommate{roomData.roommates.length > 1 ? 's' : ''}:</span>
                    </div>
                    {roomData.roommates.map((roommate: any, index: number) => (
                      <div key={index} className="ml-6 text-sm">
                        <span className="font-medium text-blue-800">{roommate.name}</span>
                        {roommate.email && (
                          <span className="text-blue-600 ml-2">({roommate.email})</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="w-5 h-5 text-blue-700" />
                <span className="font-semibold text-blue-900">Room Assignment Pending</span>
              </div>
              <p className="text-blue-800 text-sm">
                Your room assignment is being processed. You'll be notified once a room is assigned.
              </p>
              {hasRoomPreference && (
                <div className="mt-3 p-3 bg-blue-100 rounded border border-blue-300">
                  <div className="flex items-center gap-2">
                    <Bed className="w-4 h-4 text-blue-800" />
                    <span className="font-medium text-blue-900">Your Preference:</span>
                    <span className="text-blue-800">{roomData.roomPreference}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Room Preferences */}
      {hasRoomPreference && (
        <Card className="shadow-sm bg-white border border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <User className="w-5 h-5 text-blue-900" />
              Your Preferences
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <span className="font-medium text-blue-900">Room Preference:</span>
                <Badge variant="outline" className="ml-2 border-blue-300 text-blue-800">
                  {roomData.roomPreference}
                </Badge>
              </div>
              {roomData.roommate && (
                <div>
                  <span className="font-medium text-blue-900">Preferred Roommate:</span>
                  <span className="ml-2 text-blue-700">{roomData.roommate}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Special Requests */}
      {roomData?.specialRequests && (
        <Card className="shadow-sm bg-white border border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <MessageSquare className="w-5 h-5 text-blue-900" />
              Special Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-900 text-sm">{roomData.specialRequests}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Room Info */}
      {!hasRoomPreference && !hasRoomAssignment && !roomData?.specialRequests && (
        <Card className="shadow-sm bg-white border border-blue-200">
          <CardContent className="text-center py-12">
            <Bed className="w-16 h-16 mx-auto mb-4 text-blue-300 opacity-50" />
            <h3 className="text-lg font-semibold mb-2 text-blue-900">No Room Information</h3>
            <p className="text-blue-700 mb-4">
              No room preferences or assignments found for this event.
            </p>
            <Button variant="outline" className="border-blue-300 text-blue-900 hover:bg-blue-50">
              Contact Organizer
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Contact Information */}
      <Card className="bg-blue-50 border border-blue-200">
        <CardHeader>
          <CardTitle className="text-lg text-blue-900">Need Help?</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-blue-800 mb-3">
            If you have questions about your room assignment or need to make changes, 
            please contact the event organizers.
          </p>
          <Button size="sm" variant="outline" className="border-blue-300 text-blue-900 hover:bg-blue-100">
            Contact Support
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
