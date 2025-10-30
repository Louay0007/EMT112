import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { 
  Users, 
  Search, 
  Download, 
  CheckCircle, 
  Clock, 
  XCircle,
  User,
  Mail,
  Building,
  Calendar,
  Eye,
  QrCode,
  Send,
  RefreshCw,
  AlertCircle,
  CheckSquare,
  Square
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import organizerApi from '@/services/organizerApi';

interface Registration {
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
  // QR Code fields
  qrCheckinCode?: string;
  qrCodeGenerated?: boolean;
  qrCodeGeneratedAt?: string;
  qrCodeEmailSent?: boolean;
  qrCodeEmailSentAt?: string;
}

interface RegistrationStats {
  total: number;
  confirmed: number;
  pending: number;
  cancelled: number;
  waitlisted: number;
  qrCodesGenerated: number;
  qrCodesEmailSent: number;
  checkedIn: number;
}

interface RegistrationManagementProps {
  eventId: string;
  eventTitle: string;
}

export function RegistrationManagement({ eventId, eventTitle }: RegistrationManagementProps) {
  const { toast } = useToast();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [stats, setStats] = useState<RegistrationStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedRegistrations, setSelectedRegistrations] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchRegistrations();
    fetchStats();
  }, [eventId]);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const data = await organizerApi.getEventRegistrations(eventId);
      setRegistrations(data || []);
    } catch (error) {
      console.error('Error fetching registrations:', error);
      toast({
        title: "Error",
        description: "Failed to load registrations. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await organizerApi.getRegistrationStats(eventId);
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const acceptRegistration = async (registrationId: string) => {
    try {
      setIsProcessing(true);
      await organizerApi.acceptRegistration(eventId, registrationId);
      
      toast({
        title: "Registration Accepted",
        description: "QR code has been generated and sent to the user.",
      });
      
      // Refresh data
      fetchRegistrations();
      fetchStats();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to accept registration",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const resendQrCode = async (registrationId: string) => {
    try {
      setIsProcessing(true);
      await organizerApi.resendQrCodeEmail(eventId, registrationId);
      
      toast({
        title: "QR Code Resent",
        description: "QR code email has been resent to the user.",
      });
      
      // Refresh data
      fetchRegistrations();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to resend QR code",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const acceptMultipleRegistrations = async () => {
    try {
      setIsProcessing(true);
      const promises = selectedRegistrations.map(id => 
        organizerApi.acceptRegistration(eventId, id)
      );
      
      await Promise.all(promises);
      
      toast({
        title: "Registrations Accepted",
        description: `${selectedRegistrations.length} registrations have been accepted and QR codes sent.`,
      });
      
      setSelectedRegistrations([]);
      fetchRegistrations();
      fetchStats();
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to accept some registrations",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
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

  const getQrCodeStatus = (registration: Registration) => {
    if (!registration.qrCodeGenerated) {
      return <Badge variant="outline">Not Generated</Badge>;
    }
    
    if (!registration.qrCodeEmailSent) {
      return <Badge variant="secondary">Generated, Not Sent</Badge>;
    }
    
    return <Badge variant="default">Sent</Badge>;
  };

  const filteredRegistrations = registrations.filter((registration) => {
    const user = registration.userId;
    const name = user.name.toLowerCase();
    const email = user.email.toLowerCase();
    const matchesSearch = name.includes(searchTerm.toLowerCase()) || 
                         email.includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || registration.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const exportRegistrations = () => {
    const csvContent = [
      ['Name', 'Email', 'Status', 'QR Code Status', 'Email Sent', 'Registration Date', 'Checked In'].join(','),
      ...filteredRegistrations.map((registration) => {
        const user = registration.userId;
        return [
          user.name || '',
          user.email || '',
          registration.status,
          registration.qrCodeGenerated ? 'Generated' : 'Not Generated',
          registration.qrCodeEmailSent ? 'Yes' : 'No',
          new Date(registration.createdAt).toLocaleDateString(),
          registration.checkedIn ? 'Yes' : 'No'
        ].join(',');
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `registrations-${eventTitle.replace(/[^a-zA-Z0-9]/g, '-')}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const toggleSelection = (registrationId: string) => {
    setSelectedRegistrations(prev => 
      prev.includes(registrationId) 
        ? prev.filter(id => id !== registrationId)
        : [...prev, registrationId]
    );
  };

  const selectAll = () => {
    const pendingRegistrations = filteredRegistrations
      .filter(r => r.status === 'PENDING')
      .map(r => r._id);
    setSelectedRegistrations(pendingRegistrations);
  };

  const clearSelection = () => {
    setSelectedRegistrations([]);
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
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Registration Management
              </CardTitle>
              <CardDescription>
                Manage registrations and QR codes for {eventTitle}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button onClick={exportRegistrations} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
              <Button onClick={fetchRegistrations} variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium">Total Registrations</span>
              </div>
              <p className="text-2xl font-bold">{stats.total}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium">Confirmed</span>
              </div>
              <p className="text-2xl font-bold">{stats.confirmed}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <QrCode className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium">QR Codes Sent</span>
              </div>
              <p className="text-2xl font-bold">{stats.qrCodesEmailSent}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-orange-600" />
                <span className="text-sm font-medium">Checked In</span>
              </div>
              <p className="text-2xl font-bold">{stats.checkedIn}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Bulk Actions */}
      {selectedRegistrations.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <span className="font-medium">
                  {selectedRegistrations.length} registration(s) selected
                </span>
              </div>
              <div className="flex gap-2">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button 
                      disabled={isProcessing}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {isProcessing ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <CheckSquare className="h-4 w-4 mr-2" />
                      )}
                      Accept Selected
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Accept Selected Registrations</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will accept {selectedRegistrations.length} registration(s) and send QR codes to all users. 
                        This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={acceptMultipleRegistrations}>
                        Accept All
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <Button onClick={clearSelection} variant="outline">
                  Clear Selection
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
                <SelectItem value="WAITLISTED">Waitlisted</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={selectAll} variant="outline">
              Select All Pending
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Registrations Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            Registrations ({filteredRegistrations.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Square className="h-4 w-4" />
                </TableHead>
                <TableHead>User</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>QR Code</TableHead>
                <TableHead>Registration Date</TableHead>
                <TableHead>Check-in</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRegistrations.map((registration) => (
                <TableRow key={registration._id}>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleSelection(registration._id)}
                      disabled={registration.status !== 'PENDING'}
                    >
                      {selectedRegistrations.includes(registration._id) ? (
                        <CheckSquare className="h-4 w-4" />
                      ) : (
                        <Square className="h-4 w-4" />
                      )}
                    </Button>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={registration.userId.photo} />
                        <AvatarFallback>
                          {registration.userId.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{registration.userId.name}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {registration.userId.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(registration.status)}
                  </TableCell>
                  <TableCell>
                    {getQrCodeStatus(registration)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-muted-foreground" />
                      {new Date(registration.createdAt).toLocaleDateString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    {registration.checkedIn ? (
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
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {registration.status === 'PENDING' && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="sm" disabled={isProcessing}>
                              Accept
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Accept Registration</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will accept {registration.userId.name}'s registration and send them a QR code for check-in.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => acceptRegistration(registration._id)}>
                                Accept & Send QR Code
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                      {registration.status === 'CONFIRMED' && registration.qrCodeGenerated && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => resendQrCode(registration._id)}
                          disabled={isProcessing}
                        >
                          <Send className="h-3 w-3 mr-1" />
                          Resend QR
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
          {filteredRegistrations.length === 0 && (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No registrations found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
