import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, RefreshCw, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import customRegApi, { type PendingRegistrations, type AllRegistrations, type RegistrationResponse } from '@/services/customRegApi';

interface AdminRegistration extends RegistrationResponse {
  [key: string]: any; // For additional fields like name, title, etc.
}

export function CustomRegistrations() {
  const [pendingData, setPendingData] = useState<PendingRegistrations | null>(null);
  const [allData, setAllData] = useState<AllRegistrations | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pendingRes, allRes] = await Promise.all([
        customRegApi.getPendingRegistrations(),
        customRegApi.getAllRegistrations(),
      ]);
      setPendingData(pendingRes);
      setAllData(allRes);
    } catch (error) {
      toast.error('Failed to fetch registrations');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id: string, action: 'accept' | 'reject', type: 'organizer' | 'speaker') => {
    try {
      let result;
      if (type === 'organizer') {
        result = action === 'accept'
          ? await customRegApi.acceptOrganizer(id)
          : await customRegApi.rejectOrganizer(id);
      } else {
        result = action === 'accept'
          ? await customRegApi.acceptSpeaker(id)
          : await customRegApi.rejectSpeaker(id);
      }
      toast.success(`${action.toUpperCase()}D ${type} registration`);
      fetchData(); // Refresh data
    } catch (error) {
      toast.error(`Failed to ${action} ${type} registration`);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const displayRegistrations = (registrations: AdminRegistration[], type: 'organizer' | 'speaker') => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name/Full Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Submitted</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {registrations.map((reg) => (
          <TableRow key={reg._id}>
            <TableCell className="font-medium">
              {type === 'organizer' ? `${reg.name} (${reg.title})` : reg.fullName}
            </TableCell>
            <TableCell>{reg.email}</TableCell>
            <TableCell>
              <Badge variant={reg.status === 'PENDING' ? 'default' : reg.status === 'ACCEPTED' ? 'secondary' : 'destructive'}>
                {reg.status}
              </Badge>
            </TableCell>
            <TableCell>{formatDate(reg.createdAt)}</TableCell>
            <TableCell>
              {reg.status === 'PENDING' && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleAction(reg._id, 'accept', type)}
                  >
                    Accept
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleAction(reg._id, 'reject', type)}
                  >
                    Reject
                  </Button>
                </div>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto"
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-blue-900">Custom Registration Management</CardTitle>
            <p className="text-gray-600">Manage pending and all organizer/speaker registrations</p>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="pending">Pending ({pendingData?.counts.total || 0})</TabsTrigger>
                <TabsTrigger value="all">All ({allData?.counts.total || 0})</TabsTrigger>
              </TabsList>
              <TabsContent value="pending" className="mt-6">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Organizers ({pendingData?.counts.organizers || 0})</h3>
                    {pendingData?.organizers && pendingData.organizers.length > 0 ? (
                      displayRegistrations(pendingData.organizers, 'organizer')
                    ) : (
                      <p className="text-gray-500">No pending organizer registrations</p>
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Speakers ({pendingData?.counts.speakers || 0})</h3>
                    {pendingData?.speakers && pendingData.speakers.length > 0 ? (
                      displayRegistrations(pendingData.speakers, 'speaker')
                    ) : (
                      <p className="text-gray-500">No pending speaker registrations</p>
                    )}
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="all" className="mt-6">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-2">All Organizers ({allData?.counts.organizers || 0})</h3>
                    {allData?.organizers && allData.organizers.length > 0 ? (
                      displayRegistrations(allData.organizers, 'organizer')
                    ) : (
                      <p className="text-gray-500">No organizer registrations</p>
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">All Speakers ({allData?.counts.speakers || 0})</h3>
                    {allData?.speakers && allData.speakers.length > 0 ? (
                      displayRegistrations(allData.speakers, 'speaker')
                    ) : (
                      <p className="text-gray-500">No speaker registrations</p>
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
            <Button
              variant="outline"
              className="mt-4"
              onClick={fetchData}
            >
              Refresh
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default CustomRegistrations;
