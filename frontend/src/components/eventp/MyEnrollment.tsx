import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  CheckCircle, 
  Clock, 
  CreditCard, 
  User, 
  Calendar,
  AlertCircle,
  Download,
  Eye
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import publicApi from '@/services/publicApi';
import { toast } from 'sonner';

interface MyEnrollmentProps {
  eventId: string;
  eventTitle: string;
  userRegistrationStatus: string | null;
  isAuthenticated: boolean;
}

export const MyEnrollment: React.FC<MyEnrollmentProps> = ({
  eventId,
  eventTitle,
  userRegistrationStatus,
  isAuthenticated,
}) => {
  const [enrollmentData, setEnrollmentData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const canShowEnrollment = isAuthenticated && 
    (userRegistrationStatus === 'CONFIRMED' || userRegistrationStatus === 'PENDING');

  useEffect(() => {
    if (canShowEnrollment) {
      loadEnrollmentData();
    }
  }, [canShowEnrollment]);

  const loadEnrollmentData = async () => {
    try {
      setLoading(true);
      const data = await publicApi.getMyEnrollment(eventId);
      setEnrollmentData(data);
    } catch (error) {
      console.error('Error loading enrollment data:', error);
      toast.error('Failed to load enrollment information');
    } finally {
      setLoading(false);
    }
  };

  if (!canShowEnrollment) {
    return (
      <Card className="shadow-sm">
        <CardContent className="text-center py-12">
          <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-semibold mb-2">Access Restricted</h3>
          <p className="text-muted-foreground">
            Enrollment details are only available for registered attendees.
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
          <p className="text-muted-foreground">Loading your enrollment details...</p>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'CONFIRMED': return 'bg-green-100 text-green-700 border-green-300';
      case 'PENDING': return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'REJECTED': return 'bg-red-100 text-red-700 border-red-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'paid': case 'completed': return 'bg-green-100 text-green-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'failed': case 'rejected': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-l-4 border-l-indigo-500 bg-gradient-to-r from-indigo-50 to-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <FileText className="w-6 h-6 text-indigo-600" />
            My Registration Details
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Complete enrollment information for <strong>{eventTitle}</strong>
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-indigo-600">
                {enrollmentData?.status === 'CONFIRMED' ? 'Confirmed' : 'Pending'}
              </div>
              <div className="text-sm text-muted-foreground">Status</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {enrollmentData?.enrollmentDetails?.paymentStatus || 'N/A'}
              </div>
              <div className="text-sm text-muted-foreground">Payment</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {enrollmentData?.checkedIn ? 'Yes' : 'No'}
              </div>
              <div className="text-sm text-muted-foreground">Checked In</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {enrollmentData?.enrollmentDetails?.workshopSelections?.length || 0}
              </div>
              <div className="text-sm text-muted-foreground">Workshops</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="details">Form Details</TabsTrigger>
          <TabsTrigger value="actions">Actions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Registration Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Registration Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div>
                  <h4 className="font-semibold">Current Status</h4>
                  <p className="text-sm text-muted-foreground">
                    Registration ID: {enrollmentData?.registrationId?.slice(-8) || 'N/A'}
                  </p>
                </div>
                <Badge className={getStatusColor(enrollmentData?.status || 'pending')}>
                  {enrollmentData?.status === 'CONFIRMED' && <CheckCircle className="w-3 h-3 mr-1" />}
                  {enrollmentData?.status === 'PENDING' && <Clock className="w-3 h-3 mr-1" />}
                  {enrollmentData?.status || 'Pending'}
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium">Registered:</span>
                    <span className="text-muted-foreground">
                      {enrollmentData?.registeredAt ? 
                        new Date(enrollmentData.registeredAt).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Submitted:</span>
                    <span className="text-muted-foreground">
                      {enrollmentData?.enrollmentDetails?.submittedAt ? 
                        new Date(enrollmentData.enrollmentDetails.submittedAt).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium">Payment Status:</span>
                    <Badge className={getPaymentStatusColor(enrollmentData?.enrollmentDetails?.paymentStatus)}>
                      <CreditCard className="w-3 h-3 mr-1" />
                      {enrollmentData?.enrollmentDetails?.paymentStatus || 'Pending'}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Check-in:</span>
                    <Badge className={enrollmentData?.checkedIn ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}>
                      {enrollmentData?.checkedIn ? 'Checked In' : 'Not Checked In'}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Workshop Summary */}
          {enrollmentData?.enrollmentDetails?.workshopSelections?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Workshop Selections
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {enrollmentData.enrollmentDetails.workshopSelections.map((workshop: string, index: number) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-muted/30 rounded">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>{workshop}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="details" className="space-y-4">
          {/* Form Submission Details */}
          <Card>
            <CardHeader>
              <CardTitle>Submitted Information</CardTitle>
            </CardHeader>
            <CardContent>
              {enrollmentData?.enrollmentDetails?.answers ? (
                <div className="space-y-3">
                  {Object.entries(enrollmentData.enrollmentDetails.answers).map(([key, value]) => (
                    <div key={key} className="border-b border-muted pb-2">
                      <div className="font-medium text-sm capitalize">
                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {Array.isArray(value) ? value.join(', ') : String(value)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No form details available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="actions" className="space-y-4">
          {/* Available Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Available Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button variant="outline" className="flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  View Certificate
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Download Receipt
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Contact Support
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Add to Calendar
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Important Notes */}
          <Card className="border-amber-200 bg-amber-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-800">
                <AlertCircle className="w-5 h-5" />
                Important Information
              </CardTitle>
            </CardHeader>
            <CardContent className="text-amber-700 text-sm space-y-2">
              <p>• Please arrive 30 minutes before the event starts for check-in.</p>
              <p>• Bring a valid ID that matches your registration information.</p>
              <p>• Check your email regularly for updates from the organizers.</p>
              <p>• Contact support if you need to make any changes to your registration.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
