import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  QrCode, 
  Users, 
  CheckCircle, 
  Mail,
  Calendar,
  MapPin,
  Settings,
  BarChart3,
  Smartphone,
  Camera,
  Download,
  RefreshCw,
  AlertCircle,
  Eye,
  Clock,
  Activity
} from 'lucide-react';
import { EventDashboard } from '../../organizer/EventDashboard';
import { RegistrationManagement } from '../../organizer/RegistrationManagement';
import { QrScannerComponent } from '../../organizer/QrScannerComponent';
import { UserQrCode } from '../../user/UserQrCode';

interface QrCheckinSystemProps {
  eventId: string;
  eventTitle: string;
  eventDate?: string;
  eventLocation?: string;
  userRole?: 'organizer' | 'user';
  registrationData?: any;
}

export function QrCheckinSystem({ 
  eventId, 
  eventTitle, 
  eventDate, 
  eventLocation, 
  userRole = 'organizer',
  registrationData 
}: QrCheckinSystemProps) {
  
  if (userRole === 'user') {
    return (
      <UserQrCode 
        eventId={eventId}
        eventTitle={eventTitle}
        eventDate={eventDate}
        eventLocation={eventLocation}
        registrationStatus={registrationData?.status}
        qrCodeData={registrationData}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* System Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5" />
                QR Code Check-in System
              </CardTitle>
              <CardDescription>
                Complete registration and check-in management for {eventTitle}
              </CardDescription>
            </div>
            <Badge variant="outline" className="flex items-center gap-1">
              <Settings className="h-3 w-3" />
              Organizer View
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
              <Users className="h-8 w-8 text-blue-600" />
              <div>
                <p className="font-medium">Registration Management</p>
                <p className="text-sm text-gray-600">Accept registrations and generate QR codes</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
              <QrCode className="h-8 w-8 text-green-600" />
              <div>
                <p className="font-medium">QR Code Scanning</p>
                <p className="text-sm text-gray-600">Scan QR codes for instant check-in</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
              <BarChart3 className="h-8 w-8 text-purple-600" />
              <div>
                <p className="font-medium">Analytics & Reports</p>
                <p className="text-sm text-gray-600">Track attendance and generate reports</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Dashboard */}
      <EventDashboard 
        eventId={eventId}
        eventTitle={eventTitle}
        eventDate={eventDate}
        eventLocation={eventLocation}
      />
    </div>
  );
}

// Export individual components for specific use cases
export { EventDashboard } from '../../organizer/EventDashboard';
export { RegistrationManagement } from '../../organizer/RegistrationManagement';
export { QrScannerComponent } from '../../organizer/QrScannerComponent';
export { UserQrCode } from '../../user/UserQrCode';
