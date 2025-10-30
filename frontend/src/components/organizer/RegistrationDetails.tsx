import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  User, 
  Mail, 
  Building, 
  Calendar,
  CheckCircle,
  Clock,
  XCircle,
  ArrowLeft,
  Download,
  FileText,
  Phone,
  MapPin,
  GraduationCap,
  Briefcase,
  CreditCard,
  Shield,
  Edit,
  Save,
  X,
  Users
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import organizerApi from '@/services/organizerApi';

interface RegistrationDetailsProps {
  eventId: string;
  onBack: () => void;
}

interface UserRegistration {
  _id: string;
  userId: {
    _id: string;
    name: string;
    email: string;
    photo?: string;
    organization?: string;
    title?: string;
  };
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'WAITLISTED';
  checkedIn: boolean;
  checkedInAt?: string;
  createdAt: string;
}

interface EnrollmentSubmission {
  _id: string;
  userId: {
    _id: string;
    name: string;
    email: string;
    photo?: string;
    organization?: string;
    title?: string;
  };
  answers: Record<string, any>;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'WAITLISTED';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  createdAt: string;
  registrationId?: {
    status: string;
    checkedIn: boolean;
    checkedInAt?: string;
  };
}

export function RegistrationDetails({ eventId, onBack }: RegistrationDetailsProps) {
  const { toast } = useToast();
  const [registrations, setRegistrations] = useState<UserRegistration[]>([]);
  const [enrollmentSubmissions, setEnrollmentSubmissions] = useState<EnrollmentSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    fetchRegistrationData();
  }, [eventId]);

  const fetchRegistrationData = async () => {
    try {
      setLoading(true);
      const data = await organizerApi.getEventRegistrations(eventId);
      const regs = data.registrations || [];
      const subs = data.enrollmentSubmissions || [];
      setRegistrations(regs);
      setEnrollmentSubmissions(subs);

      // Auto-select a sensible default if none selected
      if (!selectedUser) {
        const confirmed = regs.find((r: any) => r && r.status === 'CONFIRMED' && r.userId && r.userId._id);
        const anyReg = regs.find((r: any) => r && r.userId && r.userId._id);
        const anySub = subs.find((s: any) => s && s.userId && s.userId._id);
        const pick = confirmed?.userId?._id || anyReg?.userId?._id || anySub?.userId?._id || null;
        if (pick) setSelectedUser(String(pick));
      }
    } catch (error) {
      console.error('Error fetching registration data:', error);
      toast({
        title: "Error",
        description: "Failed to load registration data. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateRegistrationStatus = async (newStatus: string) => {
    if (!selectedUser || !selectedSubmission) return;
    
    // Find the corresponding registration for this user
    const correspondingRegistration = registrations.find(reg => 
      reg.userId && reg.userId._id === selectedUser
    );
    
    try {
      setUpdatingStatus(true);
      
      if (newStatus === 'CONFIRMED') {
        // Use QR code-enabled accept registration endpoint
        // We need the REGISTRATION ID, not the enrollment submission ID
        const registrationId = correspondingRegistration?._id;
        
        if (!registrationId) {
          toast({
            title: "Error",
            description: "No registration record found for this user. Please check the registration data.",
            variant: "destructive"
          });
          return;
        }
        
        console.log('Approving registration with QR code generation:', {
          eventId,
          registrationId,
          enrollmentSubmissionId: selectedSubmission._id,
          userEmail: selectedSubmission.userId?.email,
          hasCorrespondingRegistration: !!correspondingRegistration
        });
        
        await organizerApi.acceptRegistration(eventId, registrationId);
        toast({
          title: "Success",
          description: "Registration approved and QR code sent to user!",
        });
      } else if (newStatus === 'CANCELLED') {
        // Use reject endpoint for cancellation
        const registrationId = correspondingRegistration?._id;
        
        if (!registrationId) {
          toast({
            title: "Error",
            description: "No registration record found for this user. Please check the registration data.",
            variant: "destructive"
          });
          return;
        }
        
        console.log('Rejecting registration:', {
          eventId,
          registrationId,
          enrollmentSubmissionId: selectedSubmission._id
        });
        
        await organizerApi.rejectRegistration(eventId, registrationId);
        toast({
          title: "Success",
          description: "Registration cancelled",
        });
      } else {
        // For other status updates, use the old method
        console.log('Updating registration status (no QR code):', {
          eventId,
          userId: selectedUser,
          newStatus
        });
        
        await Promise.all([
          organizerApi.updateRegistrationStatus(eventId, selectedUser, { status: newStatus }),
          organizerApi.updateEnrollmentSubmissionStatus(eventId, selectedUser, { status: newStatus })
        ]);
        toast({
          title: "Success",
          description: `Registration status updated to ${newStatus}`,
        });
      }
      
      // Refresh data
      await fetchRegistrationData();
    } catch (error) {
      console.error('Error updating registration status:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Unknown error occurred';
      toast({
        title: "Error",
        description: `Failed to update registration status: ${errorMessage}`,
        variant: "destructive"
      });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const resendQrCode = async () => {
    if (!selectedUser || !selectedSubmission) return;
    
    // Find the corresponding registration for this user
    const correspondingRegistration = registrations.find(reg => 
      reg.userId && reg.userId._id === selectedUser
    );
    
    try {
      setUpdatingStatus(true);
      // Use the registration ID, not the enrollment submission ID
      const registrationId = correspondingRegistration?._id;
      
      if (!registrationId) {
        toast({
          title: "Error",
          description: "No registration record found for this user. Cannot resend QR code.",
          variant: "destructive"
        });
        return;
      }
      
      console.log('Resending QR code:', {
        eventId,
        registrationId,
        enrollmentSubmissionId: selectedSubmission._id,
        hasCorrespondingRegistration: !!correspondingRegistration
      });
      
      await organizerApi.resendQrCodeEmail(eventId, registrationId);
      toast({
        title: "Success",
        description: "QR code resent successfully!",
      });
    } catch (error) {
      console.error('Error resending QR code:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Unknown error occurred';
      toast({
        title: "Error",
        description: `Failed to resend QR code: ${errorMessage}`,
        variant: "destructive"
      });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      PENDING: 'secondary',
      CONFIRMED: 'default',
      CANCELLED: 'destructive',
      WAITLISTED: 'outline'
    } as const;

    const icons = {
      PENDING: Clock,
      CONFIRMED: CheckCircle,
      CANCELLED: XCircle,
      WAITLISTED: Clock
    };

    const Icon = icons[status as keyof typeof icons] || Clock;

    return (
      <Badge variant={variants[status as keyof typeof variants] || 'secondary'}>
        <Icon className="w-3 h-3 mr-1" />
        {status}
      </Badge>
    );
  };

  const getPaymentStatusBadge = (status: string) => {
    const variants = {
      pending: 'secondary',
      paid: 'default',
      failed: 'destructive',
      refunded: 'outline'
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants] || 'secondary'}>
        {status}
      </Badge>
    );
  };

  const formatFieldValue = (key: string, value: any) => {
    if (value === null || value === undefined) return 'N/A';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'object') return JSON.stringify(value);
    const stringValue = String(value).trim();
    return stringValue === '' ? 'N/A' : stringValue;
  };

  const getFieldIcon = (key: string) => {
    const keyLower = key.toLowerCase();
    if (keyLower.includes('email')) return Mail;
    if (keyLower.includes('phone')) return Phone;
    if (keyLower.includes('organization') || keyLower.includes('company')) return Building;
    if (keyLower.includes('name') || keyLower.includes('first') || keyLower.includes('last')) return User;
    if (keyLower.includes('address') || keyLower.includes('location')) return MapPin;
    if (keyLower.includes('title') || keyLower.includes('position') || keyLower.includes('job')) return Briefcase;
    if (keyLower.includes('education') || keyLower.includes('degree')) return GraduationCap;
    if (keyLower.includes('payment') || keyLower.includes('card')) return CreditCard;
    if (keyLower.includes('terms') || keyLower.includes('agreement')) return Shield;
    return FileText;
  };

  const exportUserDetails = (user: any, submission: EnrollmentSubmission) => {
    const data = {
      'User Information': {
        'Name': user.name,
        'Email': user.email,
        'Organization': user.organization || 'N/A',
        'Title': user.title || 'N/A'
      },
      'Registration Details': {
        'Status': submission.status,
        'Payment Status': submission.paymentStatus,
        'Registration Date': new Date(submission.createdAt).toLocaleDateString(),
        'Checked In': submission.registrationId?.checkedIn ? 'Yes' : 'No'
      },
      'Form Responses': Object.fromEntries(
        Object.entries(submission.answers).filter(([key, value]) => {
          const formattedValue = formatFieldValue(key, value);
          return formattedValue !== 'N/A' && formattedValue.trim() !== '';
        })
      )
    };

    const csvContent = [
      ['Field', 'Value'].join(','),
      ...Object.entries(data).flatMap(([section, fields]) => [
        [`${section}`, ''].join(','),
        ...Object.entries(fields).map(([key, value]) => [
          key,
          typeof value === 'object' ? JSON.stringify(value) : String(value)
        ].join(','))
      ])
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `registration-${user.name.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.csv`;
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

  const selectedSubmission = enrollmentSubmissions.find(sub => (sub.userId && sub.userId._id) === selectedUser);
  const selectedRegistration = registrations.find(reg => (reg.userId && reg.userId._id) === selectedUser);

  // User Selection Interface
  const renderUserSelection = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Select User to View Details
        </CardTitle>
        <CardDescription>
          Choose a registered user to view their detailed information and form responses
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <Select value={selectedUser || ''} onValueChange={(value) => setSelectedUser(value)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a user to view details..." />
              </SelectTrigger>
              <SelectContent>
                {enrollmentSubmissions.map((submission) => {
                  const user = submission.userId;
                  if (!user) return null;
                  return (
                    <SelectItem key={user._id} value={user._id}>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={user.photo} />
                          <AvatarFallback className="text-xs">
                            {(user.name || '').split(' ').map(n => (n && n[0]) || '').join('').toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{user.name}</div>
                          <div className="text-sm text-muted-foreground">{user.email}</div>
                        </div>
                      </div>
                    </SelectItem>
                  );
                })}
                {registrations.map((registration) => {
                  const user = registration.userId;
                  if (!user || enrollmentSubmissions.some(sub => sub.userId?._id === user._id)) return null;
                  return (
                    <SelectItem key={user._id} value={user._id}>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={user.photo} />
                          <AvatarFallback className="text-xs">
                            {(user.name || '').split(' ').map(n => (n && n[0]) || '').join('').toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{user.name}</div>
                          <div className="text-sm text-muted-foreground">{user.email}</div>
                        </div>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (selectedUser && selectedSubmission && selectedSubmission.userId) {
    const user = selectedSubmission.userId;
    
    return (
      <div className="space-y-6">
        {/* User Selection */}
        {renderUserSelection()}
        
        {/* Header */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="outline" size="sm" onClick={onBack}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to List
                </Button>
                <div>
                  <CardTitle className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={user.photo} />
                      <AvatarFallback>
                        {(user.name || '').split(' ').map(n => (n && n[0]) || '').join('').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {user.name}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Registration Details & Form Responses
                  </CardDescription>
                </div>
              </div>
              <Button 
                variant="outline" 
                onClick={() => exportUserDetails(user, selectedSubmission)}
              >
                <Download className="h-4 w-4 mr-2" />
                Export Details
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* User Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              User Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Full Name</p>
                    <p className="text-sm text-muted-foreground">{user.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Email</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Registration Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Registration Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-sm font-medium mb-2">Registration Status</p>
                <div className="space-y-2">
                  {getStatusBadge(selectedSubmission.status)}
                  <div className="flex flex-wrap gap-1 justify-center">
                    {selectedSubmission.status !== 'CONFIRMED' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateRegistrationStatus('CONFIRMED')}
                        disabled={updatingStatus}
                        className="text-xs"
                      >
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Confirm
                      </Button>
                    )}
                    {selectedSubmission.status !== 'PENDING' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateRegistrationStatus('PENDING')}
                        disabled={updatingStatus}
                        className="text-xs"
                      >
                        <Clock className="w-3 h-3 mr-1" />
                        Pending
                      </Button>
                    )}
                    {selectedSubmission.status !== 'CANCELLED' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateRegistrationStatus('CANCELLED')}
                        disabled={updatingStatus}
                        className="text-xs text-red-600 hover:text-red-700"
                      >
                        <XCircle className="w-3 h-3 mr-1" />
                        Cancel
                      </Button>
                    )}
                    {selectedSubmission.status === 'CONFIRMED' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={resendQrCode}
                        disabled={updatingStatus}
                        className="text-xs text-blue-600 hover:text-blue-700"
                      >
                        <Mail className="w-3 h-3 mr-1" />
                        Resend QR
                      </Button>
                    )}
                  </div>
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium mb-2">Check-in Status</p>
                <div className="space-y-2">
                  {selectedRegistration?.checkedIn ? (
                    <Badge variant="default">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Checked In
                    </Badge>
                  ) : (
                    <Badge variant="outline">
                      <Clock className="w-3 h-3 mr-1" />
                      Not Checked In
                    </Badge>
                  )}
                  <div className="text-xs text-gray-500">
                    Check-in is done via QR code scanning at the event
                  </div>
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium mb-2">Registration Date</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(selectedSubmission.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Form Responses */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Form Responses
            </CardTitle>
            <CardDescription>
              Detailed responses from the registration form
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(selectedSubmission.answers)
                .filter(([key, value]) => {
                  // Only show fields that have actual values (not empty, null, undefined, or empty strings)
                  const formattedValue = formatFieldValue(key, value);
                  return formattedValue !== 'N/A' && formattedValue.trim() !== '';
                })
                .map(([key, value]) => {
                  const Icon = getFieldIcon(key);
                  return (
                    <div key={key} className="flex items-start gap-3 p-3 rounded-lg border">
                      <Icon className="h-4 w-4 text-muted-foreground mt-1 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium capitalize">
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1 break-words">
                          {formatFieldValue(key, value)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              
              {/* Show message if no responses */}
              {Object.entries(selectedSubmission.answers)
                .filter(([key, value]) => {
                  const formattedValue = formatFieldValue(key, value);
                  return formattedValue !== 'N/A' && formattedValue.trim() !== '';
                }).length === 0 && (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No form responses available</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (selectedUser && selectedRegistration && selectedRegistration.userId) {
    const user = selectedRegistration.userId;
    
    return (
      <div className="space-y-6">
        {/* User Selection */}
        {renderUserSelection()}
        
        {/* Header */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="outline" size="sm" onClick={onBack}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to List
                </Button>
                <div>
                  <CardTitle className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={user.photo} />
                      <AvatarFallback>
                        {(user.name || '').split(' ').map(n => (n && n[0]) || '').join('').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {user.name}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Registration Details & Form Responses
                  </CardDescription>
                </div>
              </div>
              <Button 
                variant="outline" 
                onClick={() => exportUserDetails(user, selectedSubmission)}
              >
                <Download className="h-4 w-4 mr-2" />
                Export Details
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* User Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              User Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Full Name</p>
                    <p className="text-sm text-muted-foreground">{user.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Email</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Registration Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Registration Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-sm font-medium mb-2">Registration Status</p>
                <div className="space-y-2">
                  {getStatusBadge(selectedRegistration.status)}
                  <div className="flex flex-wrap gap-1 justify-center">
                    {selectedRegistration.status !== 'CONFIRMED' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateRegistrationStatus('CONFIRMED')}
                        disabled={updatingStatus}
                        className="text-xs"
                      >
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Confirm
                      </Button>
                    )}
                    {selectedRegistration.status !== 'PENDING' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateRegistrationStatus('PENDING')}
                        disabled={updatingStatus}
                        className="text-xs"
                      >
                        <Clock className="w-3 h-3 mr-1" />
                        Pending
                      </Button>
                    )}
                    {selectedRegistration.status !== 'CANCELLED' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateRegistrationStatus('CANCELLED')}
                        disabled={updatingStatus}
                        className="text-xs text-red-600 hover:text-red-700"
                      >
                        <XCircle className="w-3 h-3 mr-1" />
                        Cancel
                      </Button>
                    )}
                    {selectedRegistration.status === 'CONFIRMED' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={resendQrCode}
                        disabled={updatingStatus}
                        className="text-xs text-blue-600 hover:text-blue-700"
                      >
                        <Mail className="w-3 h-3 mr-1" />
                        Resend QR
                      </Button>
                    )}
                  </div>
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium mb-2">Check-in Status</p>
                <div className="space-y-2">
                  {selectedRegistration?.checkedIn ? (
                    <Badge variant="default">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Checked In
                    </Badge>
                  ) : (
                    <Badge variant="outline">
                      <Clock className="w-3 h-3 mr-1" />
                      Not Checked In
                    </Badge>
                  )}
                  <div className="text-xs text-gray-500">
                    Check-in is done via QR code scanning at the event
                  </div>
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium mb-2">Registration Date</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(selectedRegistration.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Form Responses */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Form Responses
            </CardTitle>
            <CardDescription>
              Detailed responses from the registration form
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {selectedSubmission && selectedSubmission.answers ? Object.entries(selectedSubmission.answers)
                .filter(([key, value]) => {
                  // Only show fields that have actual values (not empty, null, undefined, or empty strings)
                  const formattedValue = formatFieldValue(key, value);
                  return formattedValue !== 'N/A' && formattedValue.trim() !== '';
                })
                .map(([key, value]) => {
                  const Icon = getFieldIcon(key);
                  return (
                    <div key={key} className="flex items-start gap-3 p-3 rounded-lg border">
                      <Icon className="h-4 w-4 text-muted-foreground mt-1 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium capitalize">
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1 break-words">
                          {formatFieldValue(key, value)}
                        </p>
                      </div>
                    </div>
                  );
                }) : null}
              
              {/* Show message if no responses */}
              {(!selectedSubmission || !selectedSubmission.answers || Object.entries(selectedSubmission.answers)
                .filter(([key, value]) => {
                  const formattedValue = formatFieldValue(key, value);
                  return formattedValue !== 'N/A' && formattedValue.trim() !== '';
                }).length === 0) && (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No form responses available</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fallback view if nothing is selected or data missing
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" onClick={onBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to List
              </Button>
              <div>
                <CardTitle>No user selected</CardTitle>
                <CardDescription className="mt-1">Select a registration to view details.</CardDescription>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>
    </div>
  );

  // Fallback: No user selected or no data
  return (
    <div className="space-y-6">
      {/* User Selection */}
      {renderUserSelection()}
      
      <Card>
        <CardContent className="flex items-center justify-center p-8">
          <div className="text-center">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Select a user to view their registration details</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
