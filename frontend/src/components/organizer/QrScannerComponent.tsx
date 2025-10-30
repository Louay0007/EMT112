import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  QrCode, 
  Camera, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Users,
  Clock,
  Mail,
  RefreshCw,
  Download,
  Eye,
  Scan,
  StopCircle,
  Settings
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import organizerApi from '@/services/organizerApi';
import QrScanner from 'qr-scanner';

interface QrScannerProps {
  eventId: string;
  eventTitle: string;
}

interface CheckinResult {
  success: boolean;
  message: string;
  registration?: {
    userId: string;
    eventId: string;
    status: string;
    checkedIn: boolean;
    checkedInAt: string;
  };
  attendanceRecord?: {
    id: string;
    checkInAt: string;
    method: string;
    user: any;
  };
}

export function QrScannerComponent({ eventId, eventTitle }: QrScannerProps) {
  const { toast } = useToast();
  const [qrCode, setQrCode] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastResult, setLastResult] = useState<CheckinResult | null>(null);
  const [attendanceStats, setAttendanceStats] = useState<any>(null);
  const [recentCheckins, setRecentCheckins] = useState<any[]>([]);
  const [loadingCheckins, setLoadingCheckins] = useState(false);
  const [isScannerActive, setIsScannerActive] = useState(false);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [scanMode, setScanMode] = useState<'manual' | 'camera'>('manual');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<QrScanner | null>(null);

  useEffect(() => {
    fetchAttendanceStats();
    fetchRecentCheckins();
    
    return () => {
      stopScanner();
    };
  }, [eventId]);

  const fetchAttendanceStats = async () => {
    try {
      console.log('Fetching attendance stats for eventId:', eventId);
      const stats = await organizerApi.getAttendanceStats(eventId);
      console.log('Received attendance stats:', stats);
      setAttendanceStats(stats);
    } catch (error) {
      console.error('Error fetching attendance stats:', error);
      toast({
        title: "Error",
        description: "Failed to fetch attendance statistics. Please try again.",
        variant: "destructive"
      });
    }
  };

  const fetchRecentCheckins = async () => {
    try {
      setLoadingCheckins(true);
      const attendance = await organizerApi.getAttendance(eventId);
      console.log('Fetched attendance records:', attendance);
      
      // Sort by checkInAt date (most recent first) and take first 10
      const sortedAttendance = attendance
        .filter((record: any) => record.checkInAt) // Only include records with check-in time
        .sort((a: any, b: any) => new Date(b.checkInAt).getTime() - new Date(a.checkInAt).getTime())
        .slice(0, 10);
      
      console.log('Sorted recent check-ins:', sortedAttendance);
      setRecentCheckins(sortedAttendance);
    } catch (error) {
      console.error('Error fetching recent check-ins:', error);
      setRecentCheckins([]); // Set empty array on error
      toast({
        title: "Error",
        description: "Failed to fetch recent check-ins. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoadingCheckins(false);
    }
  };

  const processQrCode = async (code: string) => {
    if (!code.trim()) return;

    setIsProcessing(true);
    setLastResult(null);

    try {
      const result = await organizerApi.qrCheckIn(eventId, code);
      setLastResult(result);

      if (result.success) {
        toast({
          title: "Check-in Successful!",
          description: `${result.attendanceRecord?.user?.name || 'User'} has been checked in successfully.`,
        });
        
        // Refresh stats and recent check-ins
        fetchAttendanceStats();
        fetchRecentCheckins();
        
        // Stop scanner after successful check-in
        if (isScannerActive) {
          stopScanner();
        }
      } else {
        toast({
          title: "Check-in Failed",
          description: result.message,
          variant: "destructive"
        });
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to process QR code';
      setLastResult({
        success: false,
        message: errorMessage
      });
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManualInput = () => {
    processQrCode(qrCode);
    setQrCode('');
  };

  const startScanner = async () => {
    try {
      if (!videoRef.current) return;

      // Check if camera is available
      const hasCamera = await QrScanner.hasCamera();
      if (!hasCamera) {
        setScannerError('No camera found on this device');
        return;
      }

      scannerRef.current = new QrScanner(
        videoRef.current,
        (result) => {
          console.log('QR Code detected:', result.data);
          processQrCode(result.data);
        },
        {
          onDecodeError: (error) => {
            // Don't show error for every failed decode attempt
            console.log('QR decode error:', error);
          },
          highlightScanRegion: true,
          highlightCodeOutline: true,
          preferredCamera: 'environment', // Use back camera on mobile
        }
      );

      await scannerRef.current.start();
      setIsScannerActive(true);
      setScannerError(null);
      
      toast({
        title: "Scanner Started",
        description: "Point the camera at a QR code to scan",
      });
    } catch (error: any) {
      console.error('Scanner error:', error);
      setScannerError(error.message || 'Failed to start camera');
      toast({
        title: "Camera Error",
        description: "Unable to access camera. Please use manual input instead.",
        variant: "destructive"
      });
    }
  };

  const stopScanner = () => {
    if (scannerRef.current) {
      scannerRef.current.stop();
      scannerRef.current.destroy();
      scannerRef.current = null;
    }
    setIsScannerActive(false);
    setScannerError(null);
  };

  const exportCheckins = () => {
    const csvContent = [
      ['Name', 'Email', 'Check-in Time', 'Method'].join(','),
      ...recentCheckins.map((checkin: any) => [
        checkin.userId?.name || '',
        checkin.userId?.email || '',
        new Date(checkin.checkInAt).toLocaleString(),
        checkin.method || 'manual'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `checkins-${eventTitle.replace(/[^a-zA-Z0-9]/g, '-')}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5" />
                QR Code Scanner
              </CardTitle>
              <CardDescription>
                Scan QR codes to check in attendees for {eventTitle}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button onClick={exportCheckins} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button 
                onClick={() => {
                  fetchAttendanceStats();
                  fetchRecentCheckins();
                }} 
                variant="outline" 
                size="sm"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh All
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Stats */}
      {attendanceStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium">Total Registrations</span>
              </div>
              <p className="text-2xl font-bold">{attendanceStats.totalRegistrations}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium">Checked In</span>
              </div>
              <p className="text-2xl font-bold">{attendanceStats.checkedIn}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-orange-600" />
                <span className="text-sm font-medium">Attendance Rate</span>
              </div>
              <p className="text-2xl font-bold">{attendanceStats.attendanceRate?.toFixed(1)}%</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium">Checked Out</span>
              </div>
              <p className="text-2xl font-bold">{attendanceStats.checkedOut}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Scanner Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scanner Controls */}
        <Card>
          <CardHeader>
            <CardTitle>QR Code Scanner</CardTitle>
            <CardDescription>
              Choose your preferred scanning method
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Mode Selection */}
            <div className="flex gap-2">
              <Button
                variant={scanMode === 'manual' ? 'default' : 'outline'}
                onClick={() => setScanMode('manual')}
                className="flex-1"
              >
                Manual Input
              </Button>
              <Button
                variant={scanMode === 'camera' ? 'default' : 'outline'}
                onClick={() => setScanMode('camera')}
                className="flex-1"
              >
                Camera Scanner
              </Button>
            </div>

            {/* Manual Input */}
            {scanMode === 'manual' && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Enter QR Code</label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter 8-character code (e.g., ABC123XY)"
                    value={qrCode}
                    onChange={(e) => {
                      const value = e.target.value.toUpperCase().replace(/[^ABCDEFGHJKLMNPQRSTUVWXYZ23456789]/g, '');
                      setQrCode(value);
                    }}
                    onKeyPress={(e) => e.key === 'Enter' && handleManualInput()}
                    disabled={isProcessing}
                    className="flex-1"
                    maxLength={8}
                  />
                  <Button 
                    onClick={handleManualInput} 
                    disabled={qrCode.length !== 8 || isProcessing}
                    className="px-6"
                  >
                    {isProcessing ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      'Check In'
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* Camera Scanner */}
            {scanMode === 'camera' && (
              <div className="space-y-4">
                <div className="relative">
                  <video
                    ref={videoRef}
                    className="w-full h-64 bg-gray-100 rounded-lg"
                    style={{ display: isScannerActive ? 'block' : 'none' }}
                  />
                  {!isScannerActive && (
                    <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <Camera className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-500">Camera scanner ready</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  {!isScannerActive ? (
                    <Button onClick={startScanner} className="flex-1">
                      <Scan className="h-4 w-4 mr-2" />
                      Start Scanner
                    </Button>
                  ) : (
                    <Button onClick={stopScanner} variant="destructive" className="flex-1">
                      <StopCircle className="h-4 w-4 mr-2" />
                      Stop Scanner
                    </Button>
                  )}
                </div>

                {scannerError && (
                  <Alert className="border-red-200 bg-red-50">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <AlertDescription className="text-red-800">
                      {scannerError}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="text-sm text-gray-600 space-y-1">
                  <p><strong>Camera Scanner Tips:</strong></p>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li>Ensure good lighting for better scanning</li>
                    <li>Hold the QR code steady in front of the camera</li>
                    <li>The scanner will automatically detect and process QR codes</li>
                    <li>Scanner stops automatically after successful check-in</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Last Result */}
            {lastResult && (
              <Alert className={lastResult.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                <div className="flex items-center gap-2">
                  {lastResult.success ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600" />
                  )}
                  <AlertDescription className={lastResult.success ? 'text-green-800' : 'text-red-800'}>
                    {lastResult.message}
                  </AlertDescription>
                </div>
                {lastResult.registration && (
                  <div className="mt-2 text-sm text-green-700">
                    <p><strong>User:</strong> {lastResult.attendanceRecord?.user?.name}</p>
                    <p><strong>Email:</strong> {lastResult.attendanceRecord?.user?.email}</p>
                    <p><strong>Check-in Time:</strong> {new Date(lastResult.registration.checkedInAt).toLocaleString()}</p>
                  </div>
                )}
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Recent Check-ins */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Check-ins</CardTitle>
                <CardDescription>
                  Last 10 check-ins for this event
                </CardDescription>
              </div>
              <Button onClick={fetchRecentCheckins} variant="outline" size="sm" disabled={loadingCheckins}>
                <RefreshCw className={`h-4 w-4 mr-2 ${loadingCheckins ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {loadingCheckins ? (
                <div className="text-center py-8">
                  <RefreshCw className="h-8 w-8 text-gray-400 mx-auto mb-4 animate-spin" />
                  <p className="text-gray-500">Loading recent check-ins...</p>
                </div>
              ) : recentCheckins.length > 0 ? (
                recentCheckins.map((checkin: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium">{checkin.userId?.name || 'Unknown User'}</p>
                        <p className="text-sm text-gray-600 flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {checkin.userId?.email || 'No email'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="mb-1">
                        {checkin.method || 'manual'}
                      </Badge>
                      <p className="text-xs text-gray-500">
                        {new Date(checkin.checkInAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No check-ins yet</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
