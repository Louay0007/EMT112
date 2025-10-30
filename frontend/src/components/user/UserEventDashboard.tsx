import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BookOpen, 
  Bed, 
  Users, 
  Calendar, 
  CheckCircle, 
  Clock,
  Home,
  BarChart3
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { userEventApi, UserDashboard } from '@/services/userEventApi';
import { WorkshopSelection } from './WorkshopSelection';
import { RoomAssignment } from './RoomAssignment';

interface UserEventDashboardProps {
  eventId: string;
}

export function UserEventDashboard({ eventId }: UserEventDashboardProps) {
  const { toast } = useToast();
  const [dashboardData, setDashboardData] = useState<UserDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [eventId]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const data = await userEventApi.getDashboard(eventId);
      setDashboardData(data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getRoomStatusBadge = (status: string | null) => {
    switch (status) {
      case 'ASSIGNED':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800">Assigned</Badge>;
      case 'CONFIRMED':
        return <Badge variant="default" className="bg-green-100 text-green-800">Confirmed</Badge>;
      case 'CANCELLED':
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge variant="outline">Not Assigned</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="text-center py-8">
            <Home className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Dashboard Unavailable</h3>
            <p className="text-muted-foreground">
              Unable to load your event dashboard. Please try again later.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Home className="h-5 w-5" />
            My Event Dashboard
          </CardTitle>
          <CardDescription>
            Manage your workshop selections and room assignment
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100">
                <BookOpen className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium">Workshops</p>
                <p className="text-2xl font-bold">{dashboardData.summary.selectedWorkshops}</p>
                <p className="text-xs text-muted-foreground">selected</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100">
                <CheckCircle className="h-4 w-4 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium">Available</p>
                <p className="text-2xl font-bold">{dashboardData.summary.totalWorkshops}</p>
                <p className="text-xs text-muted-foreground">workshops</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-100">
                <Bed className="h-4 w-4 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium">Room</p>
                <p className="text-2xl font-bold">
                  {dashboardData.summary.hasRoomAssignment ? '1' : '0'}
                </p>
                <p className="text-xs text-muted-foreground">assigned</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-100">
                <BarChart3 className="h-4 w-4 text-orange-600" />
              </div>
              <div>
                <p className="text-sm font-medium">Status</p>
                <div className="mt-1">
                  {getRoomStatusBadge(dashboardData.summary.roomStatus)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Workshop Summary */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Workshop Selections</span>
              </div>
              {dashboardData.myWorkshops.length > 0 ? (
                <div className="space-y-2">
                  {dashboardData.myWorkshops.slice(0, 3).map((workshop) => (
                    <div key={workshop._id} className="flex items-center justify-between p-2 rounded border">
                      <span className="text-sm font-medium truncate">{workshop.workshop?.title}</span>
                      <Badge variant={workshop.status === 'CONFIRMED' ? 'default' : 'secondary'} className="text-xs">
                        {workshop.status}
                      </Badge>
                    </div>
                  ))}
                  {dashboardData.myWorkshops.length > 3 && (
                    <p className="text-xs text-muted-foreground">
                      +{dashboardData.myWorkshops.length - 3} more workshops
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No workshops selected yet</p>
              )}
            </div>

            {/* Room Summary */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Bed className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Room Assignment</span>
              </div>
              {dashboardData.myRoom ? (
                <div className="p-3 rounded border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{dashboardData.myRoom.room?.name}</span>
                    {getRoomStatusBadge(dashboardData.myRoom.status)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {dashboardData.myRoom.room?.currentOccupancy}/{dashboardData.myRoom.room?.capacity} occupants
                    </div>
                    {dashboardData.myRoom.roommates && dashboardData.myRoom.roommates.length > 0 && (
                      <div className="mt-1">
                        {dashboardData.myRoom.roommates.length} roommate(s)
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No room assignment yet</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="workshops" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="workshops" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Workshop Selection
          </TabsTrigger>
          <TabsTrigger value="room" className="flex items-center gap-2">
            <Bed className="h-4 w-4" />
            Room Assignment
          </TabsTrigger>
        </TabsList>

        <TabsContent value="workshops" className="space-y-4">
          <WorkshopSelection eventId={eventId} />
        </TabsContent>

        <TabsContent value="room" className="space-y-4">
          <RoomAssignment eventId={eventId} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
