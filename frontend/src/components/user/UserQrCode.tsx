import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  QrCode, 
  CheckCircle, 
  Clock, 
  Mail,
  Calendar,
  MapPin,
  Download,
  RefreshCw,
  AlertCircle,
  Smartphone,
  Eye,
  Copy,
  ExternalLink
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface UserQrCodeProps {
  eventId: string;
  eventTitle: string;
  eventDate?: string;
  eventLocation?: string;
  registrationStatus?: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'WAITLISTED';
  qrCodeData?: {
    qrCheckinCode?: string;
    qrCodeGenerated?: boolean;
    qrCodeGeneratedAt?: string;
    qrCodeEmailSent?: boolean;
    qrCodeEmailSentAt?: string;
    checkedIn?: boolean;
    checkedInAt?: string;
  };
}

export function UserQrCode({ 
  eventId, 
  eventTitle, 
  eventDate, 
  eventLocation, 
  registrationStatus,
  qrCodeData 
}: UserQrCodeProps) {
  const { toast } = useToast();
  const [qrCodeImage, setQrCodeImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (qrCodeData?.qrCheckinCode) {
      generateQrCodeImage(qrCodeData.qrCheckinCode);
    }
  }, [qrCodeData?.qrCheckinCode]);

  const generateQrCodeImage = async (qrCode: string) => {
    try {
      setIsLoading(true);
      // In a real implementation, you would generate the QR code image here
      // For now, we'll create a placeholder
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = 200;
      canvas.height = 200;
      
      if (ctx) {
        // Create a simple QR code placeholder
        ctx.fillStyle = '#00629B';
        ctx.fillRect(0, 0, 200, 200);
        ctx.fillStyle = 'white';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('QR CODE', 100, 100);
        ctx.fillText(qrCode.substring(0, 10), 100, 120);
        ctx.fillText('...', 100, 140);
      }
      
      setQrCodeImage(canvas.toDataURL());
    } catch (error) {
      console.error('Error generating QR code:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const copyQrCode = () => {
    if (qrCodeData?.qrCheckinCode) {
      navigator.clipboard.writeText(qrCodeData.qrCheckinCode);
      toast({
        title: "Copied!",
        description: "QR code has been copied to clipboard",
      });
    }
  };

  const downloadQrCode = () => {
    if (qrCodeImage) {
      const link = document.createElement('a');
      link.download = `qr-code-${eventTitle.replace(/[^a-zA-Z0-9]/g, '-')}.png`;
      link.href = qrCodeImage;
      link.click();
    }
  };

  const getStatusBadge = () => {
    if (!registrationStatus) return null;
    
    const variants = {
      PENDING: { variant: 'secondary' as const, icon: Clock, text: 'Pending Approval' },
      CONFIRMED: { variant: 'default' as const, icon: CheckCircle, text: 'Confirmed' },
      CANCELLED: { variant: 'destructive' as const, icon: AlertCircle, text: 'Cancelled' },
      WAITLISTED: { variant: 'outline' as const, icon: Clock, text: 'Waitlisted' }
    };

    const config = variants[registrationStatus];
    const Icon = config.icon;

    return (
      <Badge variant={config.variant}>
        <Icon className="w-3 h-3 mr-1" />
        {config.text}
      </Badge>
    );
  };

  const getQrCodeStatus = () => {
    if (!qrCodeData?.qrCodeGenerated) {
      return (
        <Alert className="border-orange-200 bg-orange-50">
          <Clock className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-800">
            Your registration is pending approval. You will receive your QR code via email once approved.
          </AlertDescription>
        </Alert>
      );
    }

    if (!qrCodeData.qrCodeEmailSent) {
      return (
        <Alert className="border-yellow-200 bg-yellow-50">
          <AlertCircle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800">
            QR code has been generated but email delivery is pending. Please contact the event organizer.
          </AlertDescription>
        </Alert>
      );
    }

    if (qrCodeData.checkedIn) {
      return (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            <strong>Successfully checked in!</strong> You checked in at {new Date(qrCodeData.checkedInAt!).toLocaleString()}
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <Alert className="border-blue-200 bg-blue-50">
        <QrCode className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-800">
          <strong>Ready for check-in!</strong> Show this QR code to event organizers at the venue.
        </AlertDescription>
      </Alert>
    );
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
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
            {registrationStatus && getStatusBadge()}
          </div>
        </CardHeader>
      </Card>

      {/* Status Alert */}
      {getQrCodeStatus()}

      {/* QR Code Display */}
      {qrCodeData?.qrCodeGenerated && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="h-5 w-5" />
              Your Check-in QR Code
            </CardTitle>
            <CardDescription>
              Show this QR code to event organizers for check-in
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* QR Code Image */}
            <div className="flex justify-center">
              <div className="relative">
                {isLoading ? (
                  <div className="w-48 h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                    <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
                  </div>
                ) : qrCodeImage ? (
                  <img 
                    src={qrCodeImage} 
                    alt="QR Code" 
                    className="w-48 h-48 border-2 border-gray-200 rounded-lg"
                  />
                ) : (
                  <div className="w-48 h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                    <QrCode className="h-12 w-12 text-gray-400" />
                  </div>
                )}
              </div>
            </div>

            {/* QR Code Actions */}
            <div className="flex gap-2 justify-center">
              <Button onClick={copyQrCode} variant="outline" size="sm">
                <Copy className="h-4 w-4 mr-2" />
                Copy Code
              </Button>
              <Button onClick={downloadQrCode} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>

            {/* QR Code Details */}
            {qrCodeData.qrCheckinCode && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">QR Code:</p>
                <p className="font-mono text-xs break-all">{qrCodeData.qrCheckinCode}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            How to Use Your QR Code
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-blue-600">1</span>
              </div>
              <div>
                <p className="font-medium">Save this page</p>
                <p className="text-sm text-gray-600">Bookmark this page or take a screenshot for easy access</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-blue-600">2</span>
              </div>
              <div>
                <p className="font-medium">Arrive at the event</p>
                <p className="text-sm text-gray-600">Come to the event venue on the scheduled date and time</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-blue-600">3</span>
              </div>
              <div>
                <p className="font-medium">Show your QR code</p>
                <p className="text-sm text-gray-600">Present this QR code to event organizers at the check-in desk</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-blue-600">4</span>
              </div>
              <div>
                <p className="font-medium">Get checked in</p>
                <p className="text-sm text-gray-600">Organizers will scan your QR code to confirm your attendance</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Important Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Important Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-start gap-2">
            <Eye className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <p className="text-sm">This QR code is unique to you and this event</p>
          </div>
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
            <p className="text-sm">Do not share your QR code with others</p>
          </div>
          <div className="flex items-start gap-2">
            <Mail className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
            <p className="text-sm">You should have received this QR code via email as well</p>
          </div>
          <div className="flex items-start gap-2">
            <RefreshCw className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
            <p className="text-sm">If you lose access to this page, contact the event organizers</p>
          </div>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle>Need Help?</CardTitle>
          <CardDescription>
            If you have any questions about your registration or QR code
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">
              Contact the event organizers if you need assistance with:
            </p>
            <ul className="text-sm text-gray-600 space-y-1 ml-4">
              <li>• Registration status questions</li>
              <li>• QR code not received</li>
              <li>• Technical issues</li>
              <li>• Event details or changes</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
