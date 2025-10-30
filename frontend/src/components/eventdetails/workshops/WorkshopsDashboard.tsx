import React, { useState } from 'react';
import { Plus, Filter, Calendar, Users, Settings, Eye, BarChart3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { WorkshopCard } from './WorkshopCard';
import { OrganizerWorkshopSelections } from './OrganizerWorkshopSelections';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Workshop } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { useEffect } from 'react';
import { congressWorkshopsApi } from '@/services/congressApi';

interface WorkshopsDashboardProps {
  eventId: number | string;
  eventData?: any; // Event data to check completion status
}

export const WorkshopsDashboard: React.FC<WorkshopsDashboardProps> = ({ eventId, eventData }) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [workshops, setWorkshops] = useState<Workshop[]>([]);

  // Check if event is completed
  const isEventCompleted = eventData ? (
    (eventData as any).isCompleted || 
    (eventData as any).hasPassedDate || 
    eventData.status === 'COMPLETED' ||
    (eventData.date && new Date(eventData.date) < new Date())
  ) : false;
  useEffect(() => {
    const load = async () => {
      try {
        const list = await congressWorkshopsApi.getWorkshops(String(eventId));
        // Map backend shape to frontend Workshop type if needed
        const mapped: Workshop[] = list.map((w: any) => ({
          id: String(w._id || w.id),
          title: w.title,
          description: w.description,
          startAt: w.startAt || new Date().toISOString(),
          endAt: w.endAt || new Date().toISOString(),
          capacity: w.capacity,
          enrollmentsCount: Array.isArray(w.enrollments) ? w.enrollments.length : (w.enrollmentsCount || 0),
          status: 'Open',
          location: typeof w.location === 'string' ? (w.location.trim ? w.location.trim() : w.location) : '',
          tags: w.tags || [],
          speakers: w.speakers || [],
          facilitators: w.facilitators || [],
        }))
        setWorkshops(mapped)
      } catch (e) {
        console.error(e)
      }
    }
    load()
  }, [eventId])
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showSettings, setShowSettings] = useState(false);
  const [maxWorkshops, setMaxWorkshops] = useState(1);
  const [savingSettings, setSavingSettings] = useState(false);
  const [showSelections, setShowSelections] = useState(false);

  const loadSettings = async () => {
    try {
      // Assume we fetch current congress settings, for now default 1
      setMaxWorkshops(1);
    } catch (e) {
      console.error('Error loading settings', e);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSaveSettings = async () => {
    if (maxWorkshops < 1) {
      toast({
        title: 'Invalid Value',
        description: 'Max workshops per user must be at least 1',
        variant: 'destructive'
      });
      return;
    }

    try {
      setSavingSettings(true);
      await congressWorkshopsApi.updateCongressSettings(String(eventId), {
        maxWorkshopsPerUser: maxWorkshops
      });
      toast({
        title: 'Settings Saved',
        description: `Users can now select ${maxWorkshops} workshop(s) per person.`
      });
    } catch (e) {
      console.error('Error saving settings', e);
      toast({
        title: 'Error',
        description: 'Failed to save settings',
        variant: 'destructive'
      });
    } finally {
      setSavingSettings(false);
      setShowSettings(false);
    }
  };

  const filteredWorkshops = workshops.filter(workshop => {
    const matchesSearch = workshop.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         workshop.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || workshop.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleViewWorkshop = (workshopId: string) => {
    navigate(`/event/${eventId}/eventdetails?tab=workshops&view=${workshopId}`);
  };

  const handleEditWorkshop = (workshopId: string) => {
    navigate(`/event/${eventId}/eventdetails?tab=workshops&edit=${workshopId}`);
  };

  const handleCloseWorkshop = (workshopId: string) => {
    if (!confirm('Are you sure you want to delete this workshop? This cannot be undone.')) return;
    (async () => {
      try {
        await congressWorkshopsApi.deleteWorkshop(String(eventId), String(workshopId));
        // Refresh list
        const list = await congressWorkshopsApi.getWorkshops(String(eventId));
        const mapped: Workshop[] = list.map((w: any) => ({
          id: String(w._id || w.id),
          title: w.title,
          description: w.description,
          startAt: w.startAt || new Date().toISOString(),
          endAt: w.endAt || new Date().toISOString(),
          capacity: w.capacity,
          enrollmentsCount: Array.isArray(w.enrollments) ? w.enrollments.length : (w.enrollmentsCount || 0),
          status: 'Open',
          location: typeof w.location === 'string' ? w.location : 'TBD',
          tags: w.tags || [],
          speakers: w.speakers || [],
          facilitators: w.facilitators || [],
        }))
        setWorkshops(mapped)
      } catch (e) {
        console.error(e)
        alert('Failed to delete workshop')
      }
    })();
  };

  const handleViewEnrollments = (workshopId: string) => {
    navigate(`/event/${eventId}/eventdetails?tab=workshops&enrollments=${workshopId}`);
  };

  return (
    <div className="w-full max-w-screen-2xl mx-auto p-4 sm:p-6">
      {/* Event Completion Notice */}
      {isEventCompleted && (
        <div className="mb-6 p-4 bg-blue-50 border-l-4 border-blue-400 rounded-r-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-5 h-5 text-blue-400">🎓</div>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">Event Completed</h3>
              <p className="text-sm text-blue-700 mt-1">
                This event has ended. Workshops can be viewed but no new workshops can be created or modified.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Workshops</h1>
          <p className="text-gray-600 text-sm sm:text-base">Manage workshop sessions and enrollments</p>
        </div>
        <div className="flex items-center gap-2">
          <Dialog open={showSettings} onOpenChange={setShowSettings}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="flex-1 lg:flex-none">
                <Settings className="mr-1 lg:mr-2 h-3 w-3 lg:h-4 lg:w-4" />
                <span className="lg:inline">Settings</span>
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Workshop Settings</DialogTitle>
                <DialogDescription>
                  Set the maximum number of workshops each attendee can select.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="maxWorkshops">Max Workshops Per User</Label>
                  <Input
                    id="maxWorkshops"
                    type="number"
                    min="1"
                    value={maxWorkshops}
                    onChange={(e) => setMaxWorkshops(Number(e.target.value))}
                    className="mt-1"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleSaveSettings} disabled={savingSettings || maxWorkshops < 1}>
                  {savingSettings ? 'Saving...' : 'Save Settings'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog open={showSelections} onOpenChange={setShowSelections}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="flex-1 lg:flex-none">
                <Eye className="mr-1 lg:mr-2 h-3 w-3 lg:h-4 lg:w-4" />
                <span className="lg:inline">View User Selections</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto p-0">
              <DialogHeader className="p-6 pb-4">
                <DialogTitle>View User Workshop Selections</DialogTitle>
                <DialogDescription>
                  Review all user rankings and selections for this event.
                </DialogDescription>
              </DialogHeader>
              <div className="p-6 pt-0">
                <OrganizerWorkshopSelections eventId={String(eventId)} />
              </div>
            </DialogContent>
          </Dialog>
          <Button onClick={() => navigate(`/event/${eventId}/eventdetails?tab=workshops&action=new`)} className="flex-1 lg:flex-none min-w-[140px]">
            <Plus className="mr-2 h-4 w-4" />
            Create Workshop
          </Button>
        </div>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4 space-y-4">
          {/* Search and primary filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search workshops..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-gray-500 hidden sm:block" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white min-w-[120px]"
              >
                <option value="All">All Status</option>
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>

          {/* Advanced filters row */}
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" className="flex-1 sm:flex-none min-w-[120px]">
              <Calendar className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
              Date Range
            </Button>
            <Button variant="outline" size="sm" className="flex-1 sm:flex-none min-w-[120px]">
              <Filter className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {filteredWorkshops.length === 0 ? (
        <div className="text-center p-12 border rounded-lg">
          <Users className="mx-auto h-10 w-10 text-gray-400 mb-2" />
          <h3 className="text-lg font-semibold">
            {searchTerm || statusFilter !== 'All' ? 'No workshops found' : 'No workshops yet'}
          </h3>
          <p className="text-sm text-gray-500">
            {searchTerm || statusFilter !== 'All'
              ? 'Try adjusting your search or filters'
              : 'Create your first workshop to get started'}
          </p>
          {!(searchTerm || statusFilter !== 'All') && (
            <div className="mt-4">
              <Button onClick={() => navigate(`/event/${eventId}/eventdetails?tab=workshops&action=new`)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Workshop
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredWorkshops.map((workshop) => (
            <WorkshopCard
              key={workshop.id}
              workshop={workshop}
              eventId={eventId}
              onView={handleViewWorkshop}
              onEdit={handleEditWorkshop}
              onClose={handleCloseWorkshop}
              onViewEnrollments={handleViewEnrollments}
            />
          ))}
        </div>
      )}
    </div>
  );
};
