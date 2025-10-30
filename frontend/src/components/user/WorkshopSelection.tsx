import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Calendar,
  MapPin,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  BookOpen,
  User
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { userEventApi, Workshop } from '@/services/userEventApi';
import type { WorkshopSelection } from '@/services/userEventApi';

interface WorkshopSelectionProps {
  eventId: string;
}

export function WorkshopSelection({ eventId }: WorkshopSelectionProps) {
  const { toast } = useToast();
  const [workshopData, setWorkshopData] = useState<any>(null);
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [myWorkshops, setMyWorkshops] = useState<WorkshopSelection[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedPriorities, setSelectedPriorities] = useState<{ [key: string]: number | null }>({});
  const [selectedNotes, setSelectedNotes] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    fetchWorkshops();
    fetchMyWorkshops();
  }, [eventId]);

  const fetchWorkshops = async () => {
    try {
      setLoading(true);
      const data = await userEventApi.getAvailableWorkshops(eventId);
      setWorkshopData(data);
      setWorkshops(Array.isArray(data.availableWorkshops) ? data.availableWorkshops : []);
    } catch (error) {
      console.error('Error fetching workshops:', error);
      toast({
        title: "Error",
        description: "Failed to load workshops. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchMyWorkshops = async () => {
    try {
      const mySelections = await userEventApi.getMyWorkshops(eventId);
      setMyWorkshops(Array.isArray(mySelections) ? mySelections : []);
    } catch (error) {
      console.error('Error fetching my workshops:', error);
    }
  };

  const handlePriorityChange = (workshopId: string, priority: number | null) => {
    const max = workshopData?.maxWorkshopsPerUser || 1;
    if (priority !== null && (priority < 1 || priority > max)) return;

    const currentPriorities = Object.values(selectedPriorities).filter((p): p is number => p !== null);
    if (priority !== null && currentPriorities.includes(priority) && selectedPriorities[workshopId] !== priority) {
      toast({
        title: "Priority Conflict",
        description: `Priority ${priority} is already assigned to another workshop.`,
        variant: "destructive"
      });
      return;
    }

    setSelectedPriorities(prev => ({ ...prev, [workshopId]: priority }));
  };

  const handleClearPriority = async (workshopId: string) => {
    setSelectedPriorities(prev => ({ ...prev, [workshopId]: null }));
    setSelectedNotes(prev => ({ ...prev, [workshopId]: '' }));

    try {
      await userEventApi.cancelWorkshopSelection(eventId, workshopId);
      await fetchWorkshops();
      await fetchMyWorkshops();
    } catch (error) {
      console.error('Error clearing priority:', error);
    }
  };

  const getWorkshopStatus = (workshopId: string) => {
    return myWorkshops.find(w => w.workshopId === workshopId);
  };

  const isValidRanking = () => {
    const max = workshopData?.maxWorkshopsPerUser || 1;
    const assigned = Object.values(selectedPriorities).filter(p => p !== null && p >= 1 && p <= max);
    const prioritiesSet = new Set(assigned);
    return assigned.length === max && prioritiesSet.size === max && [...prioritiesSet].every((p, i) => p === i + 1);
  };

  const handleSubmitSelections = async () => {
    if (!isValidRanking()) {
      toast({
        title: "Incomplete Ranking",
        description: `Please assign unique priorities (1-${workshopData?.maxWorkshopsPerUser}) to ${workshopData?.maxWorkshopsPerUser} workshops.`,
        variant: "destructive"
      });
      return;
    }

    const rankings = Object.entries(selectedPriorities)
      .filter(([_, p]) => p !== null)
      .map(([workshopId, priority]) => ({
        workshopId,
        priority: priority as number,
        notes: selectedNotes[workshopId] || undefined
      }));

    try {
      setSubmitting(true);
      const response = await userEventApi.submitPrioritySelections(eventId, rankings);
      toast({
        title: "Success",
        description: response.message,
      });
      setSelectedPriorities({});
      setSelectedNotes({});
      await fetchWorkshops();
      await fetchMyWorkshops();
    } catch (error: any) {
      console.error('Error submitting rankings:', error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to submit rankings. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };


  const getStatusBadge = (status: string | undefined, priority?: number) => {
    if (!status) return null;

    let content = '';
    let variant: 'default' | 'secondary' | 'destructive' = 'default';
    let className = '';

    switch (status) {
      case 'PENDING_PRIORITY':
        content = priority ? `Rank ${priority}` : 'Pending';
        variant = 'secondary';
        className = 'bg-yellow-100 text-yellow-800';
        break;
      case 'SELECTED':
        content = 'Selected';
        variant = 'secondary';
        className = 'bg-blue-100 text-blue-800';
        break;
      case 'CONFIRMED':
        content = 'Confirmed';
        variant = 'default';
        className = 'bg-green-100 text-green-800';
        break;
      case 'CANCELLED':
        content = 'Cancelled';
        variant = 'destructive';
        break;
      default:
        return null;
    }

    return <Badge variant={variant} className={className}>{content}</Badge>;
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
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Workshop Ranking
          </CardTitle>
          <CardDescription>
            Assign priorities to your preferred workshops (1 = highest). Submit when complete.
          </CardDescription>
        </CardHeader>
      </Card>

      {/* My Selections Summary */}
      {myWorkshops.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">My Ranked Workshops</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {myWorkshops
                .sort((a, b) => (a.priority || 999) - (b.priority || 999))
                .map((selection) => (
                  <div key={selection._id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h4 className="font-medium">{selection.workshop?.title}</h4>
                        {getStatusBadge(selection.status, selection.priority)}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {selection.workshop?.location} • {formatDateTime(selection.workshop?.startAt || '')}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleClearPriority(selection.workshopId)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Clear
                    </Button>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Available Workshops */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Available Workshops</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {workshops.map((workshop) => {
              const selection = getWorkshopStatus(workshop._id);
              const status = selection?.status;
              const isSelected = status === 'SELECTED' || status === 'CONFIRMED' || status === 'PENDING_PRIORITY';
              const isFull = workshop.isFull;
              const canSelect = !isSelected && !isFull;
              const currentPriority = selectedPriorities[workshop._id];

              return (
                <div key={workshop._id} className="p-4 rounded-lg border">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">{workshop.title}</h3>
                        {getStatusBadge(status, selection?.priority)}
                        {isFull && !isSelected && (
                          <Badge variant="destructive">Full</Badge>
                        )}
                      </div>
                      {currentPriority && (
                        <p className="text-sm font-medium text-blue-600 mb-2">Your Rank: {currentPriority}</p>
                      )}
                      <p className="text-muted-foreground mb-3">{workshop.description}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span>{workshop.location}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>{formatDateTime(workshop.startAt)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span>{formatDateTime(workshop.endAt)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span>{workshop.currentSelections}/{workshop.capacity} selected</span>
                        </div>
                      </div>

                      {workshop.speakers.length > 0 && (
                        <div className="mt-3">
                          <div className="flex items-center gap-2 mb-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium">Speakers:</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {workshop.speakers.map((speaker, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {speaker}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {workshop.tags.length > 0 && (
                        <div className="mt-3">
                          <div className="flex flex-wrap gap-2">
                            {workshop.tags.map((tag, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {!isSelected && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="space-y-3">
                        <div>
                          <Label className="text-sm font-medium">Assign Priority</Label>
                          <div className="grid grid-cols-3 md:grid-cols-5 gap-2 mt-2">
                            {Array.from({ length: workshopData?.maxWorkshopsPerUser || 1 }, (_, i) => i + 1).map((priority) => {
                              const isAssigned = currentPriority === priority;
                              const isAvailable = !Object.values(selectedPriorities).some(p => p === priority);
                              return (
                                <Button
                                  key={priority}
                                  variant={isAssigned ? 'default' : 'outline'}
                                  size="sm"
                                  className={isAvailable || isAssigned ? '' : 'opacity-50 cursor-not-allowed'}
                                  disabled={!isAvailable && !isAssigned}
                                  onClick={() => handlePriorityChange(workshop._id, isAssigned ? null : priority)}
                                >
                                  {priority}
                                </Button>
                              );
                            })}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {isFull ? 'Full - rank for waitlist' : '1 is highest priority'}
                          </p>
                        </div>
                        {currentPriority && (
                          <div>
                            <Label className="text-sm font-medium">Notes (Optional)</Label>
                            <Textarea
                              id={`notes-${workshop._id}`}
                              placeholder="Any special requirements or notes..."
                              value={selectedNotes[workshop._id] || ''}
                              onChange={(e) => setSelectedNotes(prev => ({
                                ...prev,
                                [workshop._id]: e.target.value
                              }))}
                              className="mt-1"
                              rows={2}
                            />
                          </div>
                        )}
                        {currentPriority && (
                          <Button
                            variant="outline"
                            onClick={() => handleClearPriority(workshop._id)}
                            className="w-full text-red-600 hover:text-red-700"
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Clear Priority
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {workshops.length === 0 && (
            <div className="text-center py-8">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No workshops available for this event.</p>
            </div>
          )}

          <div className="mt-6 pt-4 border-t">
            <Button
              onClick={handleSubmitSelections}
              disabled={submitting || !isValidRanking()}
              className="w-full"
              size="lg"
            >
              {submitting ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Submitting...
                </div>
              ) : isValidRanking() ? (
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  Submit Rankings ({workshopData?.maxWorkshopsPerUser})
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  Complete Ranking First
                </div>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Export the formatDateTime function for use in other components
export const formatDateTime = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};