import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Users, Edit, XCircle, Download } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Workshop, Enrollment } from '@/types';
import { useEffect } from 'react';
import { congressWorkshopsApi } from '@/services/congressApi';
import { format } from 'date-fns';

const mockEnrollments: Enrollment[] = [
  {
    id: '1',
    userId: '1',
    user: { name: 'John Doe', email: 'john@example.com', branch: 'Computer Science' },
    status: 'Enrolled',
    enrolledAt: '2025-01-15T10:30:00Z'
  },
  {
    id: '2',
    userId: '2',
    user: { name: 'Sarah Johnson', email: 'sarah@example.com', branch: 'Engineering' },
    status: 'Enrolled',
    enrolledAt: '2025-01-16T14:20:00Z'
  },
  {
    id: '3',
    userId: '3',
    user: { name: 'Mike Wilson', email: 'mike@example.com', branch: 'Mathematics' },
    status: 'Waitlisted',
    enrolledAt: '2025-01-17T09:15:00Z'
  }
];

export const WorkshopDetail: React.FC = () => {
  const { id, workshopId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  const [workshop, setWorkshop] = useState<Workshop | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);

  useEffect(() => {
    if (!id || !workshopId) return;
    const load = async () => {
      try {
        const w = await congressWorkshopsApi.getWorkshopById(String(id), String(workshopId));
        const mapped: Workshop = {
          id: String(w.id),
          title: w.title,
          description: w.description,
          startAt: (w as any).startAt || new Date().toISOString(),
          endAt: (w as any).endAt || new Date().toISOString(),
          capacity: w.capacity,
          enrollmentsCount: Array.isArray((w as any).enrollments) ? (w as any).enrollments.length : 0,
          status: 'Open',
          location: (w as any).location || 'TBD',
          tags: (w as any).tags || [],
          speakers: (w as any).speakers || [],
          facilitators: (w as any).facilitators || [],
        };
        setWorkshop(mapped);
        const list = await congressWorkshopsApi.getWorkshopEnrollments(String(id), String(workshopId));
        // Sort by createdAt (first-come-first-served), then mark beyond capacity as waitlisted
        const sorted = [...list].sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        const mappedEnrollments: Enrollment[] = sorted.map((e: any, idx: number) => ({
          id: String(e.id),
          userId: String(e.userId),
          user: { name: e.user?.name || '', email: e.user?.email || '', branch: e.user?.branch || '' },
          status: idx < (w.capacity || 0) ? 'Enrolled' : 'Waitlisted',
          enrolledAt: e.createdAt || new Date().toISOString(),
        }));
        setEnrollments(mappedEnrollments);
      } catch (e) {
        console.error(e);
      }
    };
    load();
  }, [id, workshopId]);

  if (!workshop) {
    return <div>Workshop not found</div>;
  }

  const filteredEnrollments = enrollments.filter(enrollment => {
    const matchesSearch = enrollment.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         enrollment.user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || enrollment.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCloseWorkshop = () => {
    setShowCloseModal(false);
    // Implementation would close the workshop
    console.log('Workshop closed');
  };

  const handleRemoveEnrollment = (enrollmentId: string) => {
    // Implementation would remove enrollment
    console.log('Remove enrollment:', enrollmentId);
  };

  const exportEnrollments = () => {
    // Implementation would export CSV
    console.log('Export enrollments');
  };

  const enrolledCount = enrollments.filter(e => e.status === 'Enrolled').length;
  const waitlistedCount = enrollments.filter(e => e.status === 'Waitlisted').length;
  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'enrollments', label: `Enrollments (${enrolledCount}/${workshop?.capacity ?? 0}${waitlistedCount ? ` • WL ${waitlistedCount}` : ''})` },
    { id: 'settings', label: 'Settings' }
  ];

  return (
    <div className="w-full max-w-screen-2xl mx-auto p-4 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between mb-6">
        <div className="flex flex-col gap-3">
          <Button
            variant="ghost"
            onClick={() => navigate(`/event/${id}/eventdetails?tab=workshops`)}
            className="self-start"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Workshops
          </Button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">{workshop.title}</h1>
            <div className="flex flex-col sm:flex-row gap-2 text-sm text-gray-600">
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
                <span>
                  {format(new Date(workshop.startAt), 'MMM d, yyyy • h:mm a')} - {format(new Date(workshop.endAt), 'h:mm a')}
                </span>
              </div>
              {workshop.location && (
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span>{workshop.location}</span>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="flex space-x-3">
          <Button
            variant="secondary"
            onClick={() => navigate(`/event/${id}/eventdetails?tab=workshops&edit=${workshopId}`)}
          >
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
          {workshop.status === 'Open' && (
            <Button
              variant="destructive"
              onClick={async () => {
                if (!confirm('Delete this workshop? This cannot be undone.')) return;
                try { await congressWorkshopsApi.deleteWorkshop(String(id), String(workshopId)); navigate(`/event/${id}/eventdetails?tab=workshops`);} catch(e){ console.error(e);} }}
            >
              <XCircle className="mr-2 h-4 w-4" />
              Delete Workshop
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={async () => {
              try {
                await congressWorkshopsApi.enroll(String(id), String(workshopId));
              } catch (e) { console.error(e); }
            }}
          >
            Enroll (Test)
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
        <Card>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">Capacity</span>
            <Badge>
              {workshop.enrollmentsCount}/{workshop.capacity}
            </Badge>
          </div>
          <Progress value={workshop.capacity ? (workshop.enrollmentsCount / workshop.capacity) * 100 : 0} />
        </Card>

        <Card>
          <div className="text-sm text-gray-500 mb-1">Status</div>
          <Badge>
            {workshop.status}
          </Badge>
        </Card>

        <Card>
          <div className="text-sm text-gray-500 mb-1">Speakers</div>
          <div className="text-lg font-semibold text-gray-900">{workshop.speakers.length}</div>
        </Card>

        <Card>
          <div className="text-sm text-gray-500 mb-1">Waitlisted</div>
          <div className="text-lg font-semibold text-gray-900">
            {enrollments.filter(e => e.status === 'Waitlisted').length}
          </div>
        </Card>
      </div>

      <Card>
        <div className="border-b border-gray-200">
          <nav className="flex flex-col sm:flex-row overflow-x-auto">
            <div className="flex space-x-4 sm:space-x-8 px-4 sm:px-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-3 sm:py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
                <p className="text-gray-600 leading-relaxed">{workshop.description}</p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Speakers</h3>
                <div className="space-y-2">
                  {workshop.speakers.map((speaker, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="text-gray-900">{speaker}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {workshop.tags.map((tag) => (
                    <Badge key={tag}>
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'enrollments' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Enrollments</h3>
                <Button onClick={exportEnrollments}>
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
              </div>

              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-64">
                  <Input
                    placeholder="Search participants..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="All">All Status</option>
                  <option value="Enrolled">Enrolled</option>
                  <option value="Waitlisted">Waitlisted</option>
                </select>
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Participant
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Branch
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Enrolled At
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredEnrollments.map((enrollment) => (
                      <tr key={enrollment.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{enrollment.user.name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-600">{enrollment.user.email}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-600">{enrollment.user.branch}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge>
                            {enrollment.status}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-600">
                            {format(new Date(enrollment.enrolledAt), 'MMM d, yyyy')}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Button size="sm" variant="destructive" onClick={() => handleRemoveEnrollment(enrollment.id)}>
                            Remove
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="md:hidden space-y-4">
                {filteredEnrollments.map((enrollment) => (
                  <Card key={enrollment.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-gray-600">
                            {enrollment.user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 truncate max-w-[140px]">
                            {enrollment.user.name}
                          </div>
                          <div className="text-sm text-gray-600 truncate max-w-[140px]">
                            {enrollment.user.email}
                          </div>
                        </div>
                      </div>
                      <Badge variant={enrollment.status === 'Enrolled' ? 'default' : 'secondary'}>
                        {enrollment.status}
                      </Badge>
                    </div>

                    <div className="mt-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Branch:</span>
                        <span className="text-gray-900">{enrollment.user.branch}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Enrolled:</span>
                        <span className="text-gray-900">
                          {format(new Date(enrollment.enrolledAt), 'MMM d, yyyy')}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Time:</span>
                        <span className="text-gray-900">
                          {format(new Date(enrollment.enrolledAt), 'h:mm a')}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleRemoveEnrollment(enrollment.id)}
                        className="w-full"
                      >
                        Remove from Workshop
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>

              {filteredEnrollments.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Users className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                  <p>No enrollments found matching your criteria.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Workshop Settings</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input type="number" value={workshop.capacity.toString()} onChange={() => {}} />
                    <Input value={workshop.location} onChange={() => {}} />
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="enableWaitlist"
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <label htmlFor="enableWaitlist" className="text-sm text-gray-700">
                      Enable waitlist when full
                    </label>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <h4 className="text-md font-medium text-gray-900 mb-3">Danger Zone</h4>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="text-sm font-medium text-red-800">Close Workshop</h5>
                      <p className="text-sm text-red-600">This will prevent new enrollments and set capacity to current enrollments.</p>
                    </div>
                    <Button variant="destructive" size="sm" onClick={() => setShowCloseModal(true)}>
                      Close Workshop
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      <Dialog open={showCloseModal} onOpenChange={setShowCloseModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Close Workshop</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-yellow-800 mb-2">Warning</h4>
            <p className="text-sm text-yellow-700">
              Closing this workshop will:
            </p>
            <ul className="text-sm text-yellow-700 mt-2 list-disc list-inside">
              <li>Set capacity to current enrollments ({workshop.enrollmentsCount})</li>
              <li>Prevent new enrollments</li>
              <li>Move all waitlisted participants to a rejected state</li>
            </ul>
            <p className="text-sm text-yellow-700 mt-2 font-medium">
              This action cannot be undone.
            </p>
          </div>
          
          <DialogFooter>
            <Button variant="secondary" onClick={() => setShowCloseModal(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={async () => {
              try { await congressWorkshopsApi.close(String(id), String(workshopId)); setShowCloseModal(false); } catch (e) { console.error(e); }
            }}>
              Close Workshop
            </Button>
          </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
