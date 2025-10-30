import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Bed, 
  Users, 
  MapPin, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle,
  User,
  Mail,
  AlertCircle,
  Home
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { userEventApi, RoomAssignment } from '@/services/userEventApi';

interface RoomAssignmentProps {
  eventId: string;
}

export function RoomAssignment({ eventId }: RoomAssignmentProps) {
  const { toast } = useToast();
  const [roomAssignment, setRoomAssignment] = useState<RoomAssignment | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);

  useEffect(() => {
    fetchRoomAssignment();
  }, [eventId]);

  const fetchRoomAssignment = async () => {
    try {
      setLoading(true);
      const assignment = await userEventApi.getMyRoom(eventId);
      setRoomAssignment(assignment);
    } catch (error) {
      console.error('Error fetching room assignment:', error);
      toast({
        title: "Error",
        description: "Failed to load room assignment. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      setCheckingIn(true);
      const updatedAssignment = await userEventApi.checkInToRoom(eventId);
      setRoomAssignment(updatedAssignment);
      
      toast({
        title: "Success",
        description: "Successfully checked in to your room!",
      });
    } catch (error: any) {
      console.error('Error checking in:', error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to check in. Please try again.",
        variant: "destructive"
      });
    } finally {
      setCheckingIn(false);
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ASSIGNED':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800">Assigned</Badge>;
      case 'CONFIRMED':
        return <Badge variant="default" className="bg-green-100 text-green-800">Confirmed</Badge>;
      case 'CANCELLED':
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  if (!roomAssignment) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bed className="h-5 w-5" />
            Room Assignment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Home className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Room Assignment</h3>
            <p className="text-muted-foreground">
              You haven't been assigned a room yet. Room assignments are typically made closer to the event date.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Room Assignment Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bed className="h-5 w-5" />
            Room Assignment
          </CardTitle>
          <CardDescription>
            Your accommodation details for this event
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-primary/10">
                <Home className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">{roomAssignment.room?.name}</h3>
                <p className="text-muted-foreground">Room Assignment</p>
              </div>
            </div>
            {getStatusBadge(roomAssignment.status)}
          </div>
        </CardContent>
      </Card>

      {/* Room Details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Room Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Capacity</p>
                  <p className="text-sm text-muted-foreground">
                    {roomAssignment.room?.currentOccupancy}/{roomAssignment.room?.capacity} occupants
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Gender</p>
                  <p className="text-sm text-muted-foreground capitalize">
                    {roomAssignment.room?.gender} room
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Assigned</p>
                  <p className="text-sm text-muted-foreground">
                    {formatDateTime(roomAssignment.assignedAt)}
                  </p>
                </div>
              </div>

              {roomAssignment.checkInTime && (
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-sm font-medium">Checked In</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDateTime(roomAssignment.checkInTime)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {roomAssignment.preferences && (
            <div className="mt-6 pt-6 border-t">
              <h4 className="font-medium mb-3">Your Preferences</h4>
              <div className="space-y-2">
                {roomAssignment.preferences.roomType && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Room Type:</span>
                    <span className="text-sm text-muted-foreground">{roomAssignment.preferences.roomType}</span>
                  </div>
                )}
                {roomAssignment.preferences.specialNeeds && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Special Needs:</span>
                    <span className="text-sm text-muted-foreground">{roomAssignment.preferences.specialNeeds}</span>
                  </div>
                )}
                {roomAssignment.preferences.roommatePreferences && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Roommate Preferences:</span>
                    <span className="text-sm text-muted-foreground">{roomAssignment.preferences.roommatePreferences}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {roomAssignment.notes && (
            <div className="mt-6 pt-6 border-t">
              <h4 className="font-medium mb-2">Notes</h4>
              <p className="text-sm text-muted-foreground">{roomAssignment.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Roommates */}
      {roomAssignment.roommates && roomAssignment.roommates.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Roommates</CardTitle>
            <CardDescription>
              Other participants sharing your room
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {roomAssignment.roommates.map((roommate) => (
                <div key={roommate._id} className="flex items-center gap-3 p-3 rounded-lg border">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={roommate.photo} />
                    <AvatarFallback>
                      {roommate.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium">{roommate.name}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      {roommate.email}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Check-in Actions */}
      {roomAssignment.status === 'ASSIGNED' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Check-in</CardTitle>
            <CardDescription>
              Confirm your room assignment and check in
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 text-amber-600 mb-2">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm font-medium">Ready to Check In</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Click the button below to confirm your room assignment and complete your check-in.
                </p>
              </div>
              <Button
                onClick={handleCheckIn}
                disabled={checkingIn}
                className="shrink-0"
              >
                {checkingIn ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Checking In...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" />
                    Check In
                  </div>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {roomAssignment.status === 'CONFIRMED' && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 p-4 rounded-lg bg-green-50 border border-green-200">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="font-medium text-green-800">Successfully Checked In</p>
                <p className="text-sm text-green-600">
                  You're all set! Your room assignment has been confirmed.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
