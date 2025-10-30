import React, { useEffect, useState } from 'react';
import { Filter, Download, Eye, Check, X, Mail, FileText } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Toaster, toast } from '@/components/ui/sonner';
import { registrationApi } from '@/services/registrationApi';
import { Submission } from '@/types';
import { format } from 'date-fns';

interface SubmissionsManagementProps {
  eventId: string;
}

export const SubmissionsManagement: React.FC<SubmissionsManagementProps> = ({ eventId }) => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  useEffect(() => {
    const load = async () => {
      try {
        const list = await registrationApi.getSubmissions(String(eventId));
        const mapped: Submission[] = list.map((s: any) => ({
          id: String(s.id),
          user: {
            name: s.user?.name || '',
            email: s.user?.email || '',
            branch: s.user?.branch || '',
          },
          answers: s.answers || {},
          status: (s.status as Submission['status']) || 'Pending',
          submittedAt: s.submittedAt || new Date().toISOString(),
        }))
        setSubmissions(mapped)
      } catch (e) {
        console.error(e)
      }
    }
    load()
  }, [eventId])
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedSubmissions, setSelectedSubmissions] = useState<Set<string>>(new Set());
  const [toastState, setToastState] = useState<{ type: 'success' | 'error'; title: string; message?: string } | null>(null);

  const filteredSubmissions = submissions.filter(submission => {
    const matchesSearch = submission.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         submission.user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || submission.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Approved': return 'secondary';
      case 'Rejected': return 'destructive';
      default: return 'outline';
    }
  };

  const handleViewSubmission = (submission: Submission) => {
    setSelectedSubmission(submission);
    setShowDetailModal(true);
  };

  const handleApprove = async (submissionId: string) => {
    try {
      await registrationApi.approveRegistration(String(eventId), submissionId);
      // Update local state
      setSubmissions(prev => 
        prev.map(sub => 
          sub.id === submissionId 
            ? { ...sub, status: 'Approved' as Submission['status'] }
            : sub
        )
      );
      toast.success('Registration approved and QR code sent to user!');
    } catch (error: any) {
      console.error('Failed to approve registration:', error);
      toast.error('Failed to approve registration: ' + (error?.response?.data?.message || 'Unknown error'));
    }
  };

  const handleReject = async (submissionId: string) => {
    try {
      await registrationApi.rejectRegistration(String(eventId), submissionId);
      // Update local state
      setSubmissions(prev => 
        prev.map(sub => 
          sub.id === submissionId 
            ? { ...sub, status: 'Rejected' as Submission['status'] }
            : sub
        )
      );
      toast.success('Registration rejected');
    } catch (error: any) {
      console.error('Failed to reject registration:', error);
      toast.error('Failed to reject registration: ' + (error?.response?.data?.message || 'Unknown error'));
    }
  };

  const handleResendQr = async (submissionId: string) => {
    try {
      await registrationApi.resendQrCode(String(eventId), submissionId);
      toast.success('QR code resent successfully!');
    } catch (error: any) {
      console.error('Failed to resend QR code:', error);
      toast.error('Failed to resend QR code: ' + (error?.response?.data?.message || 'Unknown error'));
    }
  };

  const handleBulkAction = async (action: 'approve' | 'reject' | 'resend') => {
    try {
      const promises = Array.from(selectedSubmissions).map(async (submissionId) => {
        switch (action) {
          case 'approve':
            return await registrationApi.approveRegistration(String(eventId), submissionId);
          case 'reject':
            return await registrationApi.rejectRegistration(String(eventId), submissionId);
          case 'resend':
            return await registrationApi.resendQrCode(String(eventId), submissionId);
          default:
            throw new Error('Unknown action');
        }
      });
      
      await Promise.all(promises);
      
      if (action !== 'resend') {
        // Update local state for approve/reject
        const newStatus = action === 'approve' ? 'Approved' : 'Rejected';
        setSubmissions(prev => 
          prev.map(sub => 
            selectedSubmissions.has(sub.id) 
              ? { ...sub, status: newStatus as Submission['status'] }
              : sub
          )
        );
      }
      
      const actionPastTense = action === 'resend' ? 'QR codes resent' : `${selectedSubmissions.size} registrations ${action}d`;
      toast.success(actionPastTense + (action === 'approve' ? ' and QR codes sent!' : ''));
      setSelectedSubmissions(new Set());
    } catch (error: any) {
      console.error(`Failed to ${action} registrations:`, error);
      toast.error(`Failed to ${action} registrations: ` + (error?.response?.data?.message || 'Unknown error'));
    }
  };

  const toggleSelection = (submissionId: string) => {
    const newSelected = new Set(selectedSubmissions);
    if (newSelected.has(submissionId)) {
      newSelected.delete(submissionId);
    } else {
      newSelected.add(submissionId);
    }
    setSelectedSubmissions(newSelected);
  };

  const selectAll = () => {
    if (selectedSubmissions.size === filteredSubmissions.length) {
      setSelectedSubmissions(new Set());
    } else {
      setSelectedSubmissions(new Set(filteredSubmissions.map(s => s.id)));
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Mobile-First Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Event Registrations</h1>
            <p className="text-gray-600 text-sm mt-1">
              Manage and view all event registrations and submissions
            </p>
          </div>
        </div>

        {/* Mobile Action Buttons - Compact & Responsive */}
        <div className="flex gap-2 sm:gap-3">
          <Button variant="outline" size="sm" className="flex-1 h-9 px-3 py-2 text-sm sm:h-10 sm:px-4 sm:py-2 sm:text-base">
            <Eye className="w-3 h-3 mr-1.5 sm:w-4 sm:h-4 sm:mr-2" />
            <span className="sm:inline">View Details</span>
          </Button>
          <Button variant="outline" size="sm" className="flex-1 h-9 px-3 py-2 text-sm sm:h-10 sm:px-4 sm:py-2 sm:text-base">
            <Download className="w-3 h-3 mr-1.5 sm:w-4 sm:h-4 sm:mr-2" />
            <span className="sm:inline">Export CSV</span>
          </Button>
        </div>

        {/* Mobile Bulk Actions - Only when items selected */}
        {selectedSubmissions.size > 0 && (
          <Card className="p-3 bg-blue-50 border-blue-200">
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-sm font-medium text-blue-900 mr-2">
                {selectedSubmissions.size} selected:
              </span>
              <Button variant="secondary" size="sm" onClick={() => handleBulkAction('approve')} className="text-xs">
                <Check className="w-3 h-3 mr-1" />
                Approve All
              </Button>
              <Button variant="destructive" size="sm" onClick={() => handleBulkAction('reject')} className="text-xs">
                <X className="w-3 h-3 mr-1" />
                Reject All
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleBulkAction('resend')} className="text-xs">
                <Mail className="w-3 h-3 mr-1" />
                Resend
              </Button>
            </div>
          </Card>
        )}

        {/* Mobile Stats - Quick Overview */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-3 text-center">
            <div className="text-2xl font-bold text-blue-600">{filteredSubmissions.length}</div>
            <div className="text-xs text-gray-600">Total Submissions</div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-2xl font-bold text-green-600">
              {filteredSubmissions.filter(s => s.status === 'Approved').length}
            </div>
            <div className="text-xs text-gray-600">Approved</div>
          </Card>
        </div>
      </div>

      {/* Mobile Search and Filter Section */}
      <Card className="mb-6">
        <div className="p-4 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Input
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* Filter Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="All">All Status</option>
                <option value="Pending">⏳ Pending</option>
                <option value="Approved">✅ Approved</option>
                <option value="Rejected">❌ Rejected</option>
              </select>
            </div>

            <Button variant="ghost" size="sm">
              <Filter className="w-4 h-4 mr-1" />
              Filters
            </Button>
          </div>

          {/* Active Filters Display */}
          {(searchTerm || statusFilter !== 'All') && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-gray-500">Active filters:</span>
              {searchTerm && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                  Search: "{searchTerm}"
                  <button
                    onClick={() => setSearchTerm('')}
                    className="ml-1 text-blue-600 hover:text-blue-800"
                  >
                    ×
                  </button>
                </span>
              )}
              {statusFilter !== 'All' && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                  Status: {statusFilter}
                  <button
                    onClick={() => setStatusFilter('All')}
                    className="ml-1 text-green-600 hover:text-green-800"
                  >
                    ×
                  </button>
                </span>
              )}
            </div>
          )}
        </div>
      </Card>

      {filteredSubmissions.length === 0 ? (
        <div className="text-center p-12 border rounded-lg">
          <FileText className="mx-auto h-10 w-10 text-gray-400 mb-2" />
          <h3 className="text-lg font-semibold">
            {searchTerm || statusFilter !== 'All' ? 'No submissions found' : 'No submissions yet'}
          </h3>
          <p className="text-sm text-gray-500">
            {searchTerm || statusFilter !== 'All' 
              ? 'Try adjusting your search or filters'
              : 'Submissions will appear here once participants register'}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <Card className="hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={selectedSubmissions.size === filteredSubmissions.length && filteredSubmissions.length > 0}
                        onChange={selectAll}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </th>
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
                      Submitted
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredSubmissions.map((submission) => (
                    <tr key={submission.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedSubmissions.has(submission.id)}
                          onChange={() => toggleSelection(submission.id)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{submission.user.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">{submission.user.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">{submission.user.branch}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge>
                          {submission.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">
                          {format(new Date(submission.submittedAt), 'MMM d, yyyy')}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-2">
                          <Button size="sm" variant="ghost" onClick={() => handleViewSubmission(submission)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View
                          </Button>
                          {submission.status === 'Pending' && (
                            <>
                              <Button size="sm" variant="ghost" onClick={() => handleApprove(submission.id)}>
                                <Check className="mr-2 h-4 w-4" />
                                Approve
                              </Button>
                              <Button size="sm" variant="ghost" onClick={() => handleReject(submission.id)}>
                                <X className="mr-2 h-4 w-4" />
                                Reject
                              </Button>
                            </>
                          )}
                          {submission.status === 'Approved' && (
                            <Button size="sm" variant="outline" onClick={() => handleResendQr(submission.id)}>
                              <Mail className="mr-2 h-4 w-4" />
                              Resend QR
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-4">
            {filteredSubmissions.map((submission) => (
              <Card key={submission.id} className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={selectedSubmissions.has(submission.id)}
                      onChange={() => toggleSelection(submission.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div>
                      <div className="text-sm font-medium text-gray-900">{submission.user.name}</div>
                      <div className="text-sm text-gray-600">{submission.user.email}</div>
                    </div>
                  </div>
                  <Badge className="text-xs">
                    {submission.status}
                  </Badge>
                </div>

                <div className="mt-3 space-y-2">
                  {submission.user.branch && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Branch:</span>
                      <span className="text-gray-900">{submission.user.branch}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Submitted:</span>
                    <span className="text-gray-900">{format(new Date(submission.submittedAt), 'MMM d, yyyy')}</span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleViewSubmission(submission)} className="text-xs">
                    <Eye className="mr-1 h-3 w-3" />
                    View Details
                  </Button>
                  {submission.status === 'Pending' && (
                    <>
                      <Button size="sm" variant="outline" onClick={() => handleApprove(submission.id)} className="text-xs text-green-600">
                        <Check className="mr-1 h-3 w-3" />
                        Approve
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleReject(submission.id)} className="text-xs text-red-600">
                        <X className="mr-1 h-3 w-3" />
                        Reject
                      </Button>
                    </>
                  )}
                  {submission.status === 'Approved' && (
                    <Button size="sm" variant="outline" onClick={() => handleResendQr(submission.id)} className="text-xs text-blue-600">
                      <Mail className="mr-1 h-3 w-3" />
                      Resend QR
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      <Dialog open={showDetailModal} onOpenChange={setShowDetailModal}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Submission Details</DialogTitle>
          </DialogHeader>
          {selectedSubmission && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Name</label>
                <p className="text-gray-900">{selectedSubmission.user.name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Email</label>
                <p className="text-gray-900">{selectedSubmission.user.email}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Branch</label>
                <p className="text-gray-900">{selectedSubmission.user.branch}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Status</label>
                <Badge variant={getStatusVariant(selectedSubmission.status)}>
                  {selectedSubmission.status}
                </Badge>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500">Additional Information</label>
              <div className="mt-2 space-y-2">
                {Object.entries(selectedSubmission.answers).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="capitalize text-gray-600">{key}:</span>
                    <span className="text-gray-900">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              {selectedSubmission.status === 'Pending' && (
                <>
                  <Button variant="destructive" onClick={() => {
                    handleReject(selectedSubmission.id);
                    setShowDetailModal(false);
                  }}>
                    <X className="mr-2 h-4 w-4" />
                    Reject
                  </Button>
                  <Button onClick={() => {
                    handleApprove(selectedSubmission.id);
                    setShowDetailModal(false);
                  }}>
                    <Check className="mr-2 h-4 w-4" />
                    Approve
                  </Button>
                </>
              )}
              {selectedSubmission.status === 'Approved' && (
                <Button variant="outline" onClick={() => {
                  handleResendQr(selectedSubmission.id);
                }}>
                  <Mail className="mr-2 h-4 w-4" />
                  Resend QR Code
                </Button>
              )}
            </div>
          </div>
          )}
        </DialogContent>
      </Dialog>

      <Toaster />
    </div>
  );
};
