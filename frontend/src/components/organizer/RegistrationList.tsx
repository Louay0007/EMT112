import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Users, 
  Search, 
  Download, 
  Filter, 
  CheckCircle, 
  Clock, 
  XCircle,
  User,
  Mail,
  Building,
  Calendar,
  Eye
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

interface RegistrationListProps {
  eventId: string;
  onViewDetails?: () => void;
}

export function RegistrationList({ eventId, onViewDetails }: RegistrationListProps) {
  const { toast } = useToast();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [enrollmentSubmissions, setEnrollmentSubmissions] = useState<EnrollmentSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'registrations' | 'submissions'>('registrations');

  useEffect(() => {
    fetchRegistrations();
  }, [eventId]);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const data = await organizerApi.getEventRegistrations(eventId);
      setRegistrations(data.registrations || []);
      setEnrollmentSubmissions(data.enrollmentSubmissions || []);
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

  const filteredData = () => {
    const data = viewMode === 'registrations' ? registrations : enrollmentSubmissions as any[];
    return data.filter((item: any) => {
      const user = (item.userId || {}) as any;
      const name = (user.name || '').toString();
      const email = (user.email || '').toString();
      const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  };

  const exportRegistrations = () => {
    const data = filteredData() as any[];
    const csvContent = [
      ['Name', 'Email', 'Status', 'Registration Date', 'Checked In'].join(','),
      ...data.map((item: any) => {
        const user = item.userId || {};
        return [
          user.name || '',
          user.email || '',
          item.status,
          new Date(item.createdAt).toLocaleDateString(),
          item.checkedIn ? 'Yes' : 'No'
        ].join(',');
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `registrations-${eventId}-${new Date().toISOString().split('T')[0]}.csv`;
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

  const totalRegistrations = registrations.length;
  const totalSubmissions = enrollmentSubmissions.length;
  const confirmedCount = registrations.filter(r => r.status === 'CONFIRMED').length;
  const checkedInCount = registrations.filter(r => r.checkedIn).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Event Registrations
              </CardTitle>
              <CardDescription>
                Manage and view all event registrations and submissions
              </CardDescription>
            </div>
            <div className="flex gap-2">
              {onViewDetails && (
                <Button onClick={onViewDetails} variant="outline">
                  <Eye className="h-4 w-4 mr-2" />
                  View Details
                </Button>
              )}
              <Button onClick={exportRegistrations} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">Total Registrations</span>
            </div>
            <p className="text-2xl font-bold">{totalRegistrations}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">Confirmed</span>
            </div>
            <p className="text-2xl font-bold">{confirmedCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-purple-600" />
              <span className="text-sm font-medium">Checked In</span>
            </div>
            <p className="text-2xl font-bold">{checkedInCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Building className="h-4 w-4 text-orange-600" />
              <span className="text-sm font-medium">Form Submissions</span>
            </div>
            <p className="text-2xl font-bold">{totalSubmissions}</p>
          </CardContent>
        </Card>
      </div>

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
            <Select value={viewMode} onValueChange={(value: 'registrations' | 'submissions') => setViewMode(value)}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="View mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="registrations">Registrations</SelectItem>
                <SelectItem value="submissions">Form Submissions</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Registrations Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            {viewMode === 'registrations' ? 'Registrations' : 'Form Submissions'} 
            ({filteredData().length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Registration Date</TableHead>
                {viewMode === 'registrations' && <TableHead>Check-in</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData().map((item) => (
                <TableRow key={item._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={item.userId?.photo} />
                        <AvatarFallback>
                          {item.userId?.name?.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{item.userId?.name}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {item.userId?.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(item.status)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-muted-foreground" />
                      {new Date(item.createdAt).toLocaleDateString()}
                    </div>
                  </TableCell>
                  {viewMode === 'registrations' && (
                    <TableCell>
                      {item.checkedIn ? (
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
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
          {filteredData().length === 0 && (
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
