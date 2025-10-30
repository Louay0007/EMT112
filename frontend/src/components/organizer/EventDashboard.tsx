import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, 
  QrCode, 
  CheckCircle, 
  Clock, 
  Mail,
  Download,
  RefreshCw,
  BarChart3,
  Calendar,
  MapPin,
  Eye,
  Settings,
  AlertCircle,
  TrendingUp,
  Activity
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import organizerApi from '@/services/organizerApi';
import { RegistrationManagement } from './RegistrationManagement';
import { QrScannerComponent } from './QrScannerComponent';

interface EventDashboardProps {
  eventId: string;
  eventTitle: string;
  eventDate?: string;
  eventLocation?: string;
}

interface EventStats {
  totalRegistrations: number;
  confirmedRegistrations: number;
  pendingRegistrations: number;
  checkedInAttendees: number;
  attendanceRate: number;
  qrCodesGenerated: number;
  qrCodesEmailSent: number;
  recentActivity: any[];
}

export function EventDashboard({ eventId, eventTitle, eventDate, eventLocation }: EventDashboardProps) {
  const { toast } = useToast();
  const [stats, setStats] = useState<EventStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchEventStats();
  }, [eventId]);

  const fetchEventStats = async () => {
    try {
      setLoading(true);
      const [registrationStats, attendanceStats, recentActivity] = await Promise.all([
        organizerApi.getRegistrationStats(eventId),
        organizerApi.getAttendanceStats(eventId),
        organizerApi.getAttendance(eventId)
      ]);

      setStats({
        totalRegistrations: registrationStats.total,
        confirmedRegistrations: registrationStats.confirmed,
        pendingRegistrations: registrationStats.pending,
        checkedInAttendees: attendanceStats.checkedIn,
        attendanceRate: attendanceStats.attendanceRate,
        qrCodesGenerated: registrationStats.qrCodesGenerated,
        qrCodesEmailSent: registrationStats.qrCodesEmailSent,
        recentActivity: recentActivity.slice(0, 5)
      });
    } catch (error) {
      console.error('Error fetching event stats:', error);
      toast({
        title: "Error",
        description: "Failed to load event statistics",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const exportEventReport = () => {
    if (!stats) return;

    const csvContent = [
      ['Event Statistics Report'].join(','),
      ['Event', eventTitle].join(','),
      ['Date', eventDate || 'N/A'].join(','),
      ['Location', eventLocation || 'N/A'].join(','),
      ['Generated', new Date().toLocaleString()].join(','),
      [''].join(','),
      ['Metric', 'Value'].join(','),
      ['Total Registrations', stats.totalRegistrations].join(','),
      ['Confirmed Registrations', stats.confirmedRegistrations].join(','),
      ['Pending Registrations', stats.pendingRegistrations].join(','),
      ['Checked In Attendees', stats.checkedInAttendees].join(','),
      ['Attendance Rate (%)', stats.attendanceRate.toFixed(1)].join(','),
      ['QR Codes Generated', stats.qrCodesGenerated].join(','),
      ['QR Codes Email Sent', stats.qrCodesEmailSent].join(',')
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `event-report-${eventTitle.replace(/[^a-zA-Z0-9]/g, '-')}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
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

  return (
    <div className="space-y-6">
      {/* Event Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                {eventTitle}
              </CardTitle>
              <CardDescription className="flex items-center gap-4 mt-2">
                {eventDate && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {new Date(eventDate).toLocaleDateString()}
                  </span>
                )}
                {eventLocation && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {eventLocation}
                  </span>
                )}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button onClick={exportEventReport} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
              <Button onClick={fetchEventStats} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Key Metrics */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium">Total Registrations</span>
              </div>
              <p className="text-2xl font-bold">{stats.totalRegistrations}</p>
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp className="h-3 w-3 text-green-600" />
                <span className="text-xs text-green-600">
                  {stats.confirmedRegistrations} confirmed
                </span>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium">Checked In</span>
              </div>
              <p className="text-2xl font-bold">{stats.checkedInAttendees}</p>
              <div className="flex items-center gap-1 mt-1">
                <Activity className="h-3 w-3 text-blue-600" />
                <span className="text-xs text-blue-600">
                  {stats.attendanceRate.toFixed(1)}% rate
                </span>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <QrCode className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium">QR Codes Sent</span>
              </div>
              <p className="text-2xl font-bold">{stats.qrCodesEmailSent}</p>
              <div className="flex items-center gap-1 mt-1">
                <Mail className="h-3 w-3 text-purple-600" />
                <span className="text-xs text-purple-600">
                  {stats.qrCodesGenerated} generated
                </span>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-orange-600" />
                <span className="text-sm font-medium">Pending</span>
              </div>
              <p className="text-2xl font-bold">{stats.pendingRegistrations}</p>
              <div className="flex items-center gap-1 mt-1">
                <AlertCircle className="h-3 w-3 text-orange-600" />
                <span className="text-xs text-orange-600">
                  Awaiting approval
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="registrations">Registrations</TabsTrigger>
          <TabsTrigger value="checkin">QR Check-in</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Registration Status Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Registration Status
                </CardTitle>
                <CardDescription>
                  Current status of all registrations
                </CardDescription>
              </CardHeader>
              <CardContent>
                {stats && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="text-sm">Confirmed</span>
                      </div>
                      <span className="font-medium">{stats.confirmedRegistrations}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                        <span className="text-sm">Pending</span>
                      </div>
                      <span className="font-medium">{stats.pendingRegistrations}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                        <span className="text-sm">Checked In</span>
                      </div>
                      <span className="font-medium">{stats.checkedInAttendees}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Recent Activity
                </CardTitle>
                <CardDescription>
                  Latest check-ins and activities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stats.recentActivity.length > 0 ? (
                    stats.recentActivity.map((activity: any, index: number) => (
                      <div key={index} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                        <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                          <CheckCircle className="h-3 w-3 text-green-600" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">
                            {activity.userId?.name || 'Unknown User'}
                          </p>
                          <p className="text-xs text-gray-500">
                            Checked in at {new Date(activity.checkInAt).toLocaleTimeString()}
                          </p>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {activity.method || 'manual'}
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4">
                      <Activity className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500 text-sm">No recent activity</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Quick Actions
              </CardTitle>
              <CardDescription>
                Common tasks for event management
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button 
                  onClick={() => setActiveTab('registrations')}
                  className="h-20 flex flex-col gap-2"
                >
                  <Users className="h-6 w-6" />
                  <span>Manage Registrations</span>
                </Button>
                <Button 
                  onClick={() => setActiveTab('checkin')}
                  className="h-20 flex flex-col gap-2"
                  variant="outline"
                >
                  <QrCode className="h-6 w-6" />
                  <span>QR Code Check-in</span>
                </Button>
                <Button 
                  onClick={exportEventReport}
                  className="h-20 flex flex-col gap-2"
                  variant="outline"
                >
                  <Download className="h-6 w-6" />
                  <span>Export Report</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Registrations Tab */}
        <TabsContent value="registrations">
          <RegistrationManagement eventId={eventId} eventTitle={eventTitle} />
        </TabsContent>

        {/* QR Check-in Tab */}
        <TabsContent value="checkin">
          <QrScannerComponent eventId={eventId} eventTitle={eventTitle} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
