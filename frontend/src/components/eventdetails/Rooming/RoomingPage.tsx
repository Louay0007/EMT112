import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RoomingDashboard } from './RoomingDashboard';
import { RoomManage } from './RoomManage';
import { RoomingReports } from './RoomingReports';
import { Button } from '@/components/ui/button';

interface RoomingPageProps {
  eventId: string | number;
  congressId?: string; // Optional for congress resolution
}

export const RoomingPage: React.FC<RoomingPageProps> = ({ eventId, congressId }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const view = searchParams.get('view') || 'dashboard';

  const updateView = (newView: string) => {
    setSearchParams({ view: newView });
  };

  return (
    <div className="container mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Rooming Management</h1>
          <p className="text-gray-600 mt-1">Organize accommodations for event participants</p>
        </div>
        <div className="flex space-x-3">
          <Button onClick={() => updateView('dashboard')} variant={view === 'dashboard' ? 'default' : 'outline'}>
            Dashboard
          </Button>
          <Button onClick={() => updateView('manage')} variant={view === 'manage' ? 'default' : 'outline'}>
            Manage Rooms
          </Button>
          <Button onClick={() => updateView('reports')} variant={view === 'reports' ? 'default' : 'outline'}>
            Reports
          </Button>
        </div>
      </div>

      {/* Tabs Content */}
      <Tabs value={view} className="w-full">
        <TabsContent value="dashboard" className="mt-0">
          <RoomingDashboard eventId={eventId} congressId={congressId} />
        </TabsContent>
        <TabsContent value="manage" className="mt-0">
          <RoomManage eventId={eventId} congressId={congressId} />
        </TabsContent>
        <TabsContent value="reports" className="mt-0">
          <RoomingReports eventId={eventId} congressId={congressId} />
        </TabsContent>
      </Tabs>
    </div>
  );
};
