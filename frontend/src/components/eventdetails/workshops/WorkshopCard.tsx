import React from 'react';
import { Calendar, Users, MapPin, MoreVertical, Eye, Edit, UserCheck, XCircle, Trash2 } from 'lucide-react';
import { Workshop } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { congressWorkshopsApi } from '@/services/congressApi';

interface WorkshopCardProps {
  workshop: Workshop;
  eventId: number | string;
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onClose: (id: string) => void;
  onViewEnrollments: (id: string) => void;
  onEnrollmentDeleted?: () => void; // Callback to refresh parent component
}

export const WorkshopCard: React.FC<WorkshopCardProps> = ({
  workshop,
  eventId,
  onView,
  onEdit,
  onClose,
  onViewEnrollments,
  onEnrollmentDeleted
}) => {
  const [showActions, setShowActions] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const [enrollmentsOpen, setEnrollmentsOpen] = React.useState(false);
  const [enrollments, setEnrollments] = React.useState<any[]>([]);
  const [loadingEnrollments, setLoadingEnrollments] = React.useState(false);
  const [deletingEnrollment, setDeletingEnrollment] = React.useState<string | null>(null);
  const startDate = new Date(workshop.startAt);
  const endDate = new Date(workshop.endAt);
  
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowActions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getStatusVariant = (status: string) => {
    return status === 'Open' ? 'secondary' : 'outline';
  };

  const openEnrollments = async () => {
    setEnrollmentsOpen(true);
    setLoadingEnrollments(true);
    try {
      const list = await congressWorkshopsApi.getWorkshopEnrollments(String(eventId), String(workshop.id));
      const sorted = [...list].sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      setEnrollments(sorted);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingEnrollments(false);
    }
  };

  const deleteEnrollment = async (enrollmentId: string) => {
    if (!confirm('Are you sure you want to remove this attendee from the workshop?')) {
      return;
    }

    setDeletingEnrollment(enrollmentId);
    try {
      // Assuming there's an API endpoint to delete workshop enrollment
      await congressWorkshopsApi.deleteWorkshopEnrollment(String(eventId), String(workshop.id), enrollmentId);
      
      // Remove from local state
      setEnrollments(prev => prev.filter(e => e.id !== enrollmentId));
      
      // Notify parent component to refresh data
      if (onEnrollmentDeleted) {
        onEnrollmentDeleted();
      }
    } catch (e) {
      console.error('Failed to delete enrollment:', e);
      alert('Failed to remove attendee. Please try again.');
    } finally {
      setDeletingEnrollment(null);
    }
  };

  return (
    <>
      <Card className="hover:shadow-glow transition-shadow relative border border-gray-200 rounded-xl overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-ieee" />
        <div className="absolute top-4 right-4">
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowActions(!showActions)}
              className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
            
            {showActions && (
              <div className="absolute right-0 top-8 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10 min-w-[160px]">
                <button
                  onClick={() => { onView(workshop.id); setShowActions(false); }}
                  className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </button>
                <button
                  onClick={() => { onEdit(workshop.id); setShowActions(false); }}
                  className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </button>
                <button
                  onClick={() => { setShowActions(false); openEnrollments(); }}
                  className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <UserCheck className="w-4 h-4 mr-2" />
                  View Enrollments
                </button>
                {workshop.status === 'Open' && (
                  <button
                    onClick={() => { onClose(workshop.id); setShowActions(false); }}
                    className="flex items-center w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Close Workshop
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="pr-8 p-4">
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-lg font-semibold text-card-foreground line-clamp-2">
              {workshop.title}
            </h3>
            <Badge variant={getStatusVariant(workshop.status)}>
              {workshop.status}
            </Badge>
          </div>

          <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
            {workshop.description}
          </p>

          <div className="space-y-3">
            <div className="flex items-center text-sm text-muted-foreground">
              <Calendar className="w-4 h-4 mr-2" />
              <span>
                {format(startDate, 'MMM d, yyyy')} • {format(startDate, 'h:mm a')} - {format(endDate, 'h:mm a')}
              </span>
            </div>

            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 mr-2" />
              <span className="font-medium text-foreground">{workshop.location || '—'}</span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Capacity</span>
                <span className="font-medium text-foreground">
                  {workshop.enrollmentsCount}/{workshop.capacity}
                </span>
              </div>
              <Progress value={workshop.capacity ? (workshop.enrollmentsCount / workshop.capacity) * 100 : 0} className="h-2" />
            </div>

            {workshop.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {workshop.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </Card>

      <Dialog open={enrollmentsOpen} onOpenChange={setEnrollmentsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enrollments</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 max-h-[60vh] overflow-y-auto">
            {loadingEnrollments ? (
              <div className="text-sm text-muted-foreground">Loading...</div>
            ) : enrollments.length === 0 ? (
              <div className="text-sm text-muted-foreground">No enrollments yet.</div>
            ) : (
                          enrollments.map((e: any, idx: number) => (
              <div key={e.id} className="flex items-center justify-between border rounded-md px-3 py-2">
                <div>
                  <div className="text-sm font-medium text-foreground">{e.user?.name || 'Unknown'}</div>
                  <div className="text-xs text-muted-foreground">{e.user?.email || ''}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={idx < (workshop.capacity || 0) ? 'default' : 'secondary'}>
                    {idx < (workshop.capacity || 0) ? 'Enrolled' : 'Waitlisted'}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteEnrollment(e.id)}
                    disabled={deletingEnrollment === e.id}
                    className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};