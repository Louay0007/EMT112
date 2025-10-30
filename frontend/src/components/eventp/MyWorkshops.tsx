import React, { useState, useEffect } from 'react';
import { BookOpen, CheckCircle, Clock, Users, MapPin, Calendar, X, AlertCircle, Info, GraduationCap, UserCheck, Award } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import publicApi from '@/services/publicApi';
import { congressWorkshopsApi } from '@/services/congressApi';
import { toast } from 'sonner';

interface MyWorkshopsProps {
  eventId: string;
  eventTitle: string;
  userRegistrationStatus: string | null;
  isAuthenticated: boolean;
}

export const MyWorkshops: React.FC<MyWorkshopsProps> = ({
  eventId,
  eventTitle,
  userRegistrationStatus,
  isAuthenticated,
}) => {
  // State management
  const [availableWorkshops, setAvailableWorkshops] = useState<any[]>([]);
  const [myEnrollments, setMyEnrollments] = useState<any[]>([]);
  const [workshopPreferences, setWorkshopPreferences] = useState<any[]>([]);
  const [enrollmentData, setEnrollmentData] = useState<any>(null);
  const [congressSettings, setCongressSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('browse');

  const canShowWorkshops = isAuthenticated && 
    (userRegistrationStatus === 'CONFIRMED' || userRegistrationStatus === 'PENDING');

  useEffect(() => {
    if (canShowWorkshops) {
      loadAllWorkshopData();
    }
  }, [canShowWorkshops, eventId]);

  const loadAllWorkshopData = async () => {
    try {
      setLoading(true);
      const [preferences, enrollmentDetails, workshopsList] = await Promise.all([
        publicApi.getMyWorkshops(eventId).catch(() => ({ workshops: [] })),
        publicApi.getMyEnrollment(eventId).catch(() => null),
        congressWorkshopsApi.getWorkshops(eventId).catch(() => [])
      ]);
      
      setWorkshopPreferences(preferences.workshops || []);
      setEnrollmentData(enrollmentDetails);
      setAvailableWorkshops(workshopsList || []);
      
      // Get my actual enrollments from available workshops
      await loadMyEnrollments(workshopsList || []);
    } catch (error) {
      console.error('Error loading workshop data:', error);
      toast.error('Failed to load workshop information');
    } finally {
      setLoading(false);
    }
  };

  const loadMyEnrollments = async (workshops: any[]) => {
    try {
      const enrollmentPromises = workshops.map(async (workshop) => {
        try {
          const enrollments = await congressWorkshopsApi.getWorkshopEnrollments(eventId, workshop._id);
          return { workshopId: workshop._id, enrollments };
        } catch {
          return { workshopId: workshop._id, enrollments: [] };
        }
      });
      
      const results = await Promise.all(enrollmentPromises);
      const myEnrolledWorkshops = workshops.filter(workshop => {
        const result = results.find(r => r.workshopId === workshop._id);
        return result?.enrollments?.some((e: any) => e.userId?._id === enrollmentData?.userId || e.user?._id === enrollmentData?.userId);
      });
      
      setMyEnrollments(myEnrolledWorkshops);
    } catch (error) {
      console.error('Error loading enrollments:', error);
    }
  };

  const handleEnroll = async (workshopId: string) => {
    try {
      setEnrolling(workshopId);
      
      // Check enrollment limit
      const maxWorkshops = congressSettings?.maxWorkshopsPerUser || 1;
      if (myEnrollments.length >= maxWorkshops) {
        toast.error(`You can only enroll in ${maxWorkshops} workshop(s)`);
        return;
      }

      await congressWorkshopsApi.enroll(eventId, workshopId);
      toast.success('Successfully enrolled in workshop!');
      await loadAllWorkshopData();
      setActiveTab('enrolled');
    } catch (error: any) {
      console.error('Enrollment error:', error);
      if (error.response?.data?.message?.includes('Already enrolled')) {
        toast.error('You are already enrolled in this workshop');
      } else if (error.response?.data?.message?.includes('capacity')) {
        toast.error('Workshop is full');
      } else {
        toast.error('Failed to enroll in workshop');
      }
    } finally {
      setEnrolling(null);
    }
  };

  const isEnrolled = (workshopId: string) => {
    return myEnrollments.some(w => w._id === workshopId);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderWorkshopCard = (workshop: any, enrolled: boolean = false) => {
    const isFull = workshop.enrollmentsCount >= workshop.capacity;
    const alreadyEnrolled = isEnrolled(workshop._id);
    const canEnroll = !alreadyEnrolled && !isFull && myEnrollments.length < (congressSettings?.maxWorkshopsPerUser || 1);

    return (
      <Card key={workshop._id} className="hover:shadow-lg transition-all duration-300 border border-blue-100 bg-white">
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              {/* Title and Status */}
              <div className="flex items-start gap-3 mb-3">
                <BookOpen className="w-6 h-6 text-blue-900 mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-blue-900 mb-2">{workshop.title}</h3>
                  <div className="flex flex-wrap gap-2">
                    {alreadyEnrolled && (
                      <Badge className="bg-blue-100 text-blue-900 border-blue-300">
                        <UserCheck className="w-3 h-3 mr-1" />
                        Enrolled
                      </Badge>
                    )}
                    {isFull && !alreadyEnrolled && (
                      <Badge className="bg-red-100 text-red-700 border-red-300">
                        Full
                      </Badge>
                    )}
                    {workshop.tags?.map((tag: string, idx: number) => (
                      <Badge key={idx} variant="outline" className="border-blue-200 text-blue-700">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {/* Description */}
              {workshop.description && (
                <p className="text-sm text-blue-800 mb-4 ml-9">
                  {workshop.description}
                </p>
              )}

              {/* Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-9 text-sm">
                {workshop.startAt && (
                  <div className="flex items-center gap-2 text-blue-700">
                    <Calendar className="w-4 h-4" />
                    <span>{formatDate(workshop.startAt)}</span>
                  </div>
                )}
                {workshop.location && (
                  <div className="flex items-center gap-2 text-blue-700">
                    <MapPin className="w-4 h-4" />
                    <span>{workshop.location}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-blue-700">
                  <Users className="w-4 h-4" />
                  <span>{workshop.enrollmentsCount || 0}/{workshop.capacity} enrolled</span>
                </div>
                {workshop.startAt && workshop.endAt && (
                  <div className="flex items-center gap-2 text-blue-700">
                    <Clock className="w-4 h-4" />
                    <span>
                      {new Date(workshop.endAt).getHours() - new Date(workshop.startAt).getHours()}h duration
                    </span>
                  </div>
                )}
              </div>

              {/* Speakers/Facilitators */}
              {(workshop.speakers?.length > 0 || workshop.facilitators?.length > 0) && (
                <div className="mt-4 ml-9">
                  {workshop.speakers?.length > 0 && (
                    <div className="text-sm">
                      <span className="font-medium text-blue-900">Speakers: </span>
                      <span className="text-blue-700">{workshop.speakers.join(', ')}</span>
                    </div>
                  )}
                  {workshop.facilitators?.length > 0 && (
                    <div className="text-sm">
                      <span className="font-medium text-blue-900">Facilitators: </span>
                      <span className="text-blue-700">{workshop.facilitators.join(', ')}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Action Button */}
            <div className="flex flex-col items-end gap-2">
              {!enrolled && canEnroll && (
                <Button
                  onClick={() => handleEnroll(workshop._id)}
                  disabled={enrolling === workshop._id}
                  className="bg-blue-900 hover:bg-blue-800 text-white"
                >
                  {enrolling === workshop._id ? 'Enrolling...' : 'Enroll Now'}
                </Button>
              )}
              {!enrolled && !canEnroll && alreadyEnrolled && (
                <Button disabled className="bg-blue-100 text-blue-900">
                  Already Enrolled
                </Button>
              )}
              {!enrolled && !canEnroll && isFull && (
                <Button disabled className="bg-gray-100 text-gray-600">
                  Workshop Full
                </Button>
              )}
              {!enrolled && !canEnroll && !isFull && !alreadyEnrolled && (
                <Button disabled className="bg-gray-100 text-gray-600">
                  Limit Reached
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (!canShowWorkshops) {
    return (
      <Card className="shadow-sm bg-white border border-blue-200">
        <CardContent className="text-center py-12">
          <BookOpen className="w-16 h-16 mx-auto mb-4 text-blue-300 opacity-50" />
          <h3 className="text-lg font-semibold mb-2 text-blue-900">Access Restricted</h3>
          <p className="text-blue-700">
            Workshop information is only available for confirmed attendees.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-900 mx-auto mb-4"></div>
          <p className="text-blue-800">Loading workshops...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Dashboard */}
      <Card className="border-l-4 border-l-blue-900 bg-gradient-to-r from-blue-50 to-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <GraduationCap className="w-6 h-6 text-blue-900" />
            Workshop Portal
          </CardTitle>
          <p className="text-sm text-blue-700">
            Explore and enroll in workshops for <strong>{eventTitle}</strong>
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-white rounded-lg border border-blue-200">
              <BookOpen className="w-5 h-5 mx-auto mb-2 text-blue-700" />
              <div className="text-3xl font-bold text-blue-900">{availableWorkshops.length}</div>
              <div className="text-xs text-blue-600 mt-1">Available Workshops</div>
            </div>
            <div className="text-center p-3 bg-blue-50 rounded-lg border border-blue-200">
              <UserCheck className="w-5 h-5 mx-auto mb-2 text-blue-700" />
              <div className="text-3xl font-bold text-blue-900">{myEnrollments.length}</div>
              <div className="text-xs text-blue-600 mt-1">My Enrollments</div>
            </div>
            <div className="text-center p-3 bg-white rounded-lg border border-blue-200">
              <Award className="w-5 h-5 mx-auto mb-2 text-blue-700" />
              <div className="text-3xl font-bold text-blue-900">{congressSettings?.maxWorkshopsPerUser || 1}</div>
              <div className="text-xs text-blue-600 mt-1">Max Allowed</div>
            </div>
            <div className="text-center p-3 bg-blue-50 rounded-lg border border-blue-200">
              <CheckCircle className="w-5 h-5 mx-auto mb-2 text-blue-700" />
              <div className="text-3xl font-bold text-blue-900">
                {workshopPreferences.length}
              </div>
              <div className="text-xs text-blue-600 mt-1">Initial Preferences</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enrollment Limit Alert */}
      {myEnrollments.length >= (congressSettings?.maxWorkshopsPerUser || 1) && (
        <Alert className="border-blue-200 bg-blue-50">
          <Info className="h-4 w-4 text-blue-900" />
          <AlertDescription className="text-blue-900">
            You've reached the maximum of {congressSettings?.maxWorkshopsPerUser || 1} workshop enrollment(s).
          </AlertDescription>
        </Alert>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-blue-50 border border-blue-200">
          <TabsTrigger value="browse" className="data-[state=active]:bg-blue-900 data-[state=active]:text-white">
            Browse All ({availableWorkshops.length})
          </TabsTrigger>
          <TabsTrigger value="enrolled" className="data-[state=active]:bg-blue-900 data-[state=active]:text-white">
            My Enrollments ({myEnrollments.length})
          </TabsTrigger>
          <TabsTrigger value="preferences" className="data-[state=active]:bg-blue-900 data-[state=active]:text-white">
            Preferences ({workshopPreferences.length})
          </TabsTrigger>
        </TabsList>

        {/* Browse All Workshops */}
        <TabsContent value="browse" className="space-y-4">
          {availableWorkshops.length === 0 ? (
            <Card className="bg-white border border-blue-200">
              <CardContent className="text-center py-12">
                <GraduationCap className="w-16 h-16 mx-auto mb-4 text-blue-300" />
                <h3 className="text-lg font-semibold text-blue-900 mb-2">No Workshops Available</h3>
                <p className="text-blue-700">
                  There are no workshops currently available for this event.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {availableWorkshops.map(workshop => renderWorkshopCard(workshop, false))}
            </div>
          )}
        </TabsContent>

        {/* My Enrollments */}
        <TabsContent value="enrolled" className="space-y-4">
          {myEnrollments.length === 0 ? (
            <Card className="bg-white border border-blue-200">
              <CardContent className="text-center py-12">
                <AlertCircle className="w-16 h-16 mx-auto mb-4 text-blue-300" />
                <h3 className="text-lg font-semibold text-blue-900 mb-2">No Active Enrollments</h3>
                <p className="text-blue-700 mb-4">
                  You haven't enrolled in any workshops yet.
                </p>
                <Button
                  onClick={() => setActiveTab('browse')}
                  className="bg-blue-900 hover:bg-blue-800 text-white"
                >
                  <GraduationCap className="w-4 h-4 mr-2" />
                  Browse Workshops
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {myEnrollments.map(workshop => renderWorkshopCard(workshop, true))}
            </div>
          )}
        </TabsContent>

        {/* Workshop Preferences */}
        <TabsContent value="preferences" className="space-y-4">
          <Alert className="border-blue-200 bg-blue-50">
            <Info className="h-4 w-4 text-blue-900" />
            <AlertDescription className="text-blue-900">
              These are the workshop preferences you indicated during registration. To enroll in actual workshops, use the "Browse All" tab.
            </AlertDescription>
          </Alert>

          {workshopPreferences.length === 0 ? (
            <Card className="bg-white border border-blue-200">
              <CardContent className="text-center py-12">
                <Info className="w-16 h-16 mx-auto mb-4 text-blue-300" />
                <h3 className="text-lg font-semibold text-blue-900 mb-2">No Preferences Recorded</h3>
                <p className="text-blue-700">
                  You didn't indicate workshop preferences during registration.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3">
              {workshopPreferences.map((pref, idx) => (
                <Card key={idx} className="bg-white border border-blue-200">
                  <CardContent className="p-4 flex items-center gap-3">
                    <BookOpen className="w-5 h-5 text-blue-900" />
                    <div>
                      <span className="font-medium text-blue-900">{pref.name}</span>
                      <Badge className="ml-2 bg-blue-100 text-blue-700 border-blue-300">
                        Preference
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
