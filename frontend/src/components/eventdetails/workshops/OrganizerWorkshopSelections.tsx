import React, { useState, useEffect, useMemo } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Users, BookOpen, AlertTriangle, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { userEventApi, AllWorkshopSelectionsResponse } from '@/services/userEventApi';

interface OrganizerWorkshopSelectionsProps {
  eventId: string;
}

type FilterType = 'user' | 'workshop' | 'status';
type SortKey = 'userName' | 'status' | 'priority' | 'selectedAt';

export function OrganizerWorkshopSelections({ eventId }: OrganizerWorkshopSelectionsProps) {
  const { toast } = useToast();
  const [data, setData] = useState<AllWorkshopSelectionsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<{ type: FilterType; value: string }>({ type: 'user', value: '' });
  const [sortKey, setSortKey] = useState<SortKey>('userName');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const fetchSelections = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await userEventApi.getAllWorkshopSelections(eventId);
        setData(response);
      } catch (err: any) {
        console.error('Failed to fetch selections:', err);
        setError(err.message || 'Failed to load workshop selections');
        toast({
          title: 'Error',
          description: 'Could not load organizer workshop selections',
          variant: 'destructive'
        });
      } finally {
        setLoading(false);
      }
    };

    fetchSelections();
  }, [eventId, toast]);

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'CONFIRMED': return 'default' as const;
      case 'SELECTED': return 'secondary' as const;
      case 'PENDING_PRIORITY': return 'outline' as const;
      default: return 'secondary' as const;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'CONFIRMED': return 'Confirmed';
      case 'SELECTED': return 'Selected';
      case 'PENDING_PRIORITY': return 'Pending Rank';
      default: return status;
    }
  };

  const sortedUsers = useMemo(() => {
    if (!data?.users) return [];
    return [...data.users].sort((a, b) => {
      if (sortKey === 'userName') return a.user.name.localeCompare(b.user.name);
      if (sortKey === 'status') {
        const statusOrder = { 'PENDING_PRIORITY': 1, 'SELECTED': 2, 'CONFIRMED': 3 };
        return (statusOrder[a.selections[0]?.status || ''] || 0) - (statusOrder[b.selections[0]?.status || ''] || 0);
      }
      if (sortKey === 'priority') {
        return (a.selections[0]?.priority || 999) - (b.selections[0]?.priority || 999);
      }
      if (sortKey === 'selectedAt') {
        return new Date(a.selections[0]?.selectedAt || 0).getTime() - new Date(b.selections[0]?.selectedAt || 0).getTime();
      }
      return 0;
    });
  }, [data, sortKey]);

  const filteredUsers = useMemo(() => {
    if (!data?.users || !filter.value) return sortedUsers;
    return sortedUsers.filter(userData => {
      if (filter.type === 'user') {
        return userData.user.name.toLowerCase().includes(filter.value.toLowerCase()) ||
               userData.user.email.toLowerCase().includes(filter.value.toLowerCase());
      }
      if (filter.type === 'workshop') {
        return userData.selections.some(sel => sel.workshop.title.toLowerCase().includes(filter.value.toLowerCase()));
      }
      if (filter.type === 'status') {
        return userData.selections.some(sel => sel.status === filter.value);
      }
      return true;
    });
  }, [sortedUsers, filter]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const csvContent = 'data:text/csv;charset=utf-8,' +
        'User Name,User Email,Workshop Title,Priority,Status,Notes,Selected At,Available Spots\\n' +
        filteredUsers.flatMap(user =>
          user.selections.map(sel =>
            `${user.user.name},${user.user.email},\"${sel.workshop.title}\",${sel.priority || ''},${sel.status},\"${sel.notes || ''}\",${new Date(sel.selectedAt).toLocaleDateString()},${sel.availableSpots}`
          ).join('\\n')
        ).join('\\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `workshop-selections-${eventId}-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({ title: 'Export Success', description: 'CSV file downloaded' });
    } catch (err) {
      console.error('Export error:', err);
      toast({ title: 'Export Failed', description: 'Could not generate CSV', variant: 'destructive' });
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Workshop Selections
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-8 space-y-2">
          <AlertTriangle className="h-8 w-8 text-destructive" />
          <p className="text-sm text-destructive">{error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </CardContent>
      </Card>
    );
  }

  if (!data || filteredUsers.length === 0) {
    return (
      <>
        {/* Filters & Sort Panel */}
        <div className="mb-6 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <Label htmlFor="filter-type">Filter By</Label>
            <Select value={filter.type} onValueChange={(v) => setFilter({ ...filter, type: v as FilterType })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">User</SelectItem>
                <SelectItem value="workshop">Workshop</SelectItem>
                <SelectItem value="status">Status</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1 min-w-[200px]">
            <Label htmlFor="filter-value">Search</Label>
            <Input
              id="filter-value"
              placeholder={`Search ${filter.type === 'user' ? 'users' : filter.type === 'workshop' ? 'workshops' : 'statuses'}`}
              value={filter.value}
              onChange={(e) => setFilter({ ...filter, value: e.target.value })}
            />
          </div>
          <div className="min-w-[150px]">
            <Label htmlFor="sort">Sort By</Label>
            <Select value={sortKey} onValueChange={(v) => setSortKey(v as SortKey)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="userName">User Name</SelectItem>
                <SelectItem value="status">Status</SelectItem>
                <SelectItem value="priority">Priority</SelectItem>
                <SelectItem value="selectedAt">Selected Date</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleExport} disabled={exporting || filteredUsers.length === 0} variant="outline">
            <Download className="h-4 w-4 mr-2" /> {exporting ? 'Exporting...' : 'Export CSV'}
          </Button>
        </div>

        {/* Summary Stats */}
        {data && (
          <Card className="mb-6">
            <CardContent className="p-4 grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{data.totalUsers}</div>
                <div className="text-sm text-muted-foreground">Total Users</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{data.totalSelections}</div>
                <div className="text-sm text-muted-foreground">Total Selections</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{filteredUsers.length}</div>
                <div className="text-sm text-muted-foreground">Filtered Results</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{data.maxWorkshopsPerUser}</div>
                <div className="text-sm text-muted-foreground">Max per User</div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Workshop Selections Overview
              <Badge variant="secondary" className="ml-auto">
                {filteredUsers.length} Users • {data?.totalSelections || 0} Selections
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">No matching selections found. Adjust your filters or search terms.</p>
          </CardContent>
        </Card>
      </>
    );
  }

  return (
    <>
      {/* Filters & Sort Panel */}
      <div className="mb-6 flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-[200px]">
          <Label htmlFor="filter-type">Filter By</Label>
          <Select value={filter.type} onValueChange={(v) => setFilter({ ...filter, type: v as FilterType })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="user">User</SelectItem>
              <SelectItem value="workshop">Workshop</SelectItem>
              <SelectItem value="status">Status</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 min-w-[200px]">
          <Label htmlFor="filter-value">Search</Label>
          <Input
            id="filter-value"
            placeholder={`Search ${filter.type === 'user' ? 'users' : filter.type === 'workshop' ? 'workshops' : 'statuses'}`}
            value={filter.value}
            onChange={(e) => setFilter({ ...filter, value: e.target.value })}
          />
        </div>
        <div className="min-w-[150px]">
          <Label htmlFor="sort">Sort By</Label>
          <Select value={sortKey} onValueChange={(v) => setSortKey(v as SortKey)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="userName">User Name</SelectItem>
              <SelectItem value="status">Status</SelectItem>
              <SelectItem value="priority">Priority</SelectItem>
              <SelectItem value="selectedAt">Selected Date</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={handleExport} disabled={exporting || filteredUsers.length === 0} variant="outline">
          <Download className="h-4 w-4 mr-2" /> {exporting ? 'Exporting...' : 'Export CSV'}
        </Button>
      </div>

      {/* Summary Stats */}
      {data && (
        <Card className="mb-6">
          <CardContent className="p-4 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{data.totalUsers}</div>
              <div className="text-sm text-muted-foreground">Total Users</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{data.totalSelections}</div>
              <div className="text-sm text-muted-foreground">Total Selections</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{filteredUsers.length}</div>
              <div className="text-sm text-muted-foreground">Filtered Results</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{data.maxWorkshopsPerUser}</div>
              <div className="text-sm text-muted-foreground">Max per User</div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Workshop Selections Overview
            <Badge variant="secondary" className="ml-auto">
              {filteredUsers.length} Users • {data.totalSelections} Selections
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {filteredUsers.map((userData) => (
              <AccordionItem key={userData.user._id} value={userData.user._id}>
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={userData.user.photo || undefined} alt={userData.user.name} />
                      <AvatarFallback>{userData.user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{userData.user.name}</p>
                      <p className="text-sm text-muted-foreground">{userData.user.email}</p>
                    </div>
                    <div className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
                      <Badge variant="secondary">{userData.summary.total} Selections</Badge>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="space-y-2">
                  {userData.selections.sort((a, b) => (a.priority || 999) - (b.priority || 999)).map((selection) => (
                    <Card key={selection._id} className="p-4">
                      <div className="flex items-start justify-between space-x-4">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium">{selection.workshop.title}</h4>
                            <Badge variant={getStatusVariant(selection.status)}>
                              {getStatusLabel(selection.status)}
                            </Badge>
                          </div>
                          {selection.priority && (
                            <p className="text-sm font-medium text-primary">Priority: {selection.priority}</p>
                          )}
                          <p className="text-sm text-muted-foreground">
                            {selection.workshop.location} • {formatDateTime(selection.workshop.startAt)}
                          </p>
                          {selection.notes && (
                            <p className="text-sm text-muted-foreground italic">Notes: {selection.notes}</p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            Spots available: {selection.availableSpots}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>Submitted: {formatDateTime(selection.selectedAt)}</span>
                        </div>
                      </div>
                    </Card>
                  ))}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </>
  );
}

// Define formatDateTime if not imported
function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}