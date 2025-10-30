import React, { useState } from 'react';
import { Users, Bed, UserPlus, ClipboardList } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { CreateRoomsModal } from './CreateRoomsModal';
import { Room, Participant } from '@/types/rooming';
import { useEffect } from 'react';
import { roomingApi } from '@/services/roomingApi';

interface RoomingDashboardProps {
  eventId: number | string;
  congressId?: string;
  eventData?: any; // Event data to check completion status
}

export const RoomingDashboard: React.FC<RoomingDashboardProps> = ({ eventId, congressId, eventData }) => {
  const navigate = useNavigate();
  const params = useParams<{ slug?: string; id?: string }>();
  // Use congressId or eventId for eventKey
  const eventKey = congressId || eventId;
  const [rooms, setRooms] = useState<Room[]>([]);
  const [unassignedParticipants, setUnassignedParticipants] = useState<Participant[]>([]);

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
        const [roomList, unassigned] = await Promise.all([
          roomingApi.getRooms(String(congressId)),
          roomingApi.getUnassigned(String(congressId))
        ]);
        setRooms(roomList);
        setUnassignedParticipants(unassigned);
      } catch (e) {
        
      }
    };
    load();
  }, [congressId]);

  const [showCreateModal, setShowCreateModal] = useState(false);

  const maleRooms = rooms.filter(room => room?.gender?.toLowerCase() === 'male');
  const femaleRooms = rooms.filter(room => room?.gender?.toLowerCase() === 'female');

  const totalMaleCapacity = maleRooms.reduce((sum, room) => sum + (room?.capacity || 0), 0);
  const totalMaleOccupancy = maleRooms.reduce((sum, room) => sum + (room?.currentOccupancy || 0), 0);

  const totalFemaleCapacity = femaleRooms.reduce((sum, room) => sum + (room?.capacity || 0), 0);
  const totalFemaleOccupancy = femaleRooms.reduce((sum, room) => sum + (room?.currentOccupancy || 0), 0);

  

  const handleCreateRooms = async (roomData: any[]) => {
    try {
      console.log('[RoomingDashboard] Creating rooms:', roomData);
      const result = await roomingApi.createRooms(String(congressId), roomData);
      console.log('[RoomingDashboard] createRooms result:', result);
      const list = await roomingApi.getRooms(String(congressId));
      console.log('[RoomingDashboard] getRooms after create:', list);
      setRooms(list);
      console.log('[RoomingDashboard] setRooms:', list);
    } catch (e) {
      console.error('[RoomingDashboard] Error creating rooms:', e);
    }
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rooming</h1>
          <p className="text-gray-600 text-sm sm:text-base">Manage participant room assignments</p>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={() => navigate(`/event/${eventKey}/eventdetails?tab=rooming&room=manual`)}
            className="flex-1 lg:flex-none"
          >
            Manual Assignment
          </Button>
        </div>
      </div>

      {/* Enhanced Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-8">
        {/* Male Rooms Card */}
        <Card className="relative overflow-hidden border-l-4 border-l-blue-500 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="absolute top-0 right-0 w-20 h-20 bg-blue-50 rounded-bl-full opacity-60" />
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg lg:text-xl font-bold text-gray-900 mb-1">Male Rooms</h3>
                <p className="text-sm text-gray-600">Gender-segregated accommodation</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <Users className="w-6 h-6 text-blue-700" />
              </div>
            </div>

            {/* Occupancy Stats */}
            <div className="space-y-3 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Occupancy Rate</span>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-gray-900">
                    {totalMaleCapacity ? Math.round((totalMaleOccupancy / totalMaleCapacity) * 100) : 0}%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Occupied Beds</span>
                <span className="font-semibold text-gray-900">{totalMaleOccupancy}/{totalMaleCapacity}</span>
              </div>

              <Progress
                value={totalMaleCapacity ? (totalMaleOccupancy / totalMaleCapacity) * 100 : 0}
                className="h-2"
              />
            </div>

            {/* Room Count */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <span className="text-sm text-gray-600">Available Rooms</span>
              <span className="text-sm font-semibold text-blue-700">{maleRooms.length}</span>
            </div>
          </CardContent>
        </Card>

        {/* Female Rooms Card */}
        <Card className="relative overflow-hidden border-l-4 border-l-pink-500 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="absolute top-0 right-0 w-20 h-20 bg-pink-50 rounded-bl-full opacity-60" />
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg lg:text-xl font-bold text-gray-900 mb-1">Female Rooms</h3>
                <p className="text-sm text-gray-600">Gender-segregated accommodation</p>
              </div>
              <div className="p-3 bg-pink-100 rounded-xl">
                <Users className="w-6 h-6 text-pink-700" />
              </div>
            </div>

            {/* Occupancy Stats */}
            <div className="space-y-3 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Occupancy Rate</span>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-gray-900">
                    {totalFemaleCapacity ? Math.round((totalFemaleOccupancy / totalFemaleCapacity) * 100) : 0}%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Occupied Beds</span>
                <span className="font-semibold text-gray-900">{totalFemaleOccupancy}/{totalFemaleCapacity}</span>
              </div>

              <Progress
                value={totalFemaleCapacity ? (totalFemaleOccupancy / totalFemaleCapacity) * 100 : 0}
                className="h-2"
              />
            </div>

            {/* Room Count */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <span className="text-sm text-gray-600">Available Rooms</span>
              <span className="text-sm font-semibold text-pink-700">{femaleRooms.length}</span>
            </div>
          </CardContent>
        </Card>

        {/* Unassigned Participants Card */}
        <Card className="relative overflow-hidden border-l-4 border-l-amber-500 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="absolute top-0 right-0 w-20 h-20 bg-amber-50 rounded-bl-full opacity-60" />
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg lg:text-xl font-bold text-gray-900 mb-1">Unassigned</h3>
                <p className="text-sm text-gray-600">Participants awaiting room allocation</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-xl">
                <UserPlus className="w-6 h-6 text-amber-700" />
              </div>
            </div>

            {/* Main Metric */}
            <div className="mb-6">
              <div className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                {unassignedParticipants.length}
              </div>
              <div className="text-sm text-gray-600">
                participants need rooms
              </div>
            </div>

            {/* Action Button */}
            {unassignedParticipants.length > 0 ? (
              <Button
                size="sm"
                className="w-full bg-amber-600 hover:bg-amber-700 text-white"
                onClick={() => navigate(`/event/${eventKey}/eventdetails?tab=rooming&room=manual`)}
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Start Assignment
              </Button>
            ) : (
              <div className="flex items-center justify-center p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-2 text-green-700">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium">All Assigned</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Action Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Quick Actions Card */}
        <Card className="shadow-sm border-0 bg-gradient-to-br from-indigo-50 to-blue-50 hover:shadow-md transition-all duration-200">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-3 text-lg">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <Bed className="w-5 h-5 text-indigo-700" />
              </div>
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              variant="secondary"
              onClick={() => setShowCreateModal(true)}
              className="w-full justify-start h-11 bg-white hover:bg-indigo-50 border-indigo-200 hover:border-indigo-300 transition-all duration-200"
            >
              <div className="p-1 bg-indigo-100 rounded mr-3">
                <Bed className="w-4 h-4 text-indigo-700" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-gray-900">Create Rooms</div>
                <div className="text-xs text-gray-600">Add new accommodation</div>
              </div>
            </Button>

            <Button
              variant="secondary"
              onClick={() => navigate(`/event/${eventKey}/eventdetails?tab=rooming&view=manage`)}
              className="w-full justify-start h-11 bg-white hover:bg-indigo-50 border-indigo-200 hover:border-indigo-300 transition-all duration-200"
            >
              <div className="p-1 bg-green-100 rounded mr-3">
                <ClipboardList className="w-4 h-4 text-green-700" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-gray-900">Manage Rooms</div>
                <div className="text-xs text-gray-600">Edit existing rooms</div>
              </div>
            </Button>

            <Button
              variant="secondary"
              onClick={() => navigate(`/event/${eventKey}/eventdetails?tab=rooming&view=reports`)}
              className="w-full justify-start h-11 bg-white hover:bg-indigo-50 border-indigo-200 hover:border-indigo-300 transition-all duration-200"
            >
              <div className="p-1 bg-purple-100 rounded mr-3">
                <ClipboardList className="w-4 h-4 text-purple-700" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-gray-900">View Reports</div>
                <div className="text-xs text-gray-600">Analytics and insights</div>
              </div>
            </Button>

            <Button
              variant="secondary"
              onClick={() => navigate(`/event/${eventKey}/eventdetails?tab=rooming&room=manual`)}
              className="w-full justify-start h-11 bg-white hover:bg-indigo-50 border-indigo-200 hover:border-indigo-300 transition-all duration-200"
            >
              <div className="p-1 bg-orange-100 rounded mr-3">
                <UserPlus className="w-4 h-4 text-orange-700" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-gray-900">Manual Assignment</div>
                <div className="text-xs text-gray-600">Assign participants manually</div>
              </div>
            </Button>
          </CardContent>
        </Card>

        {/* Recent Changes Card */}
        <Card className="shadow-sm border-0 bg-gradient-to-br from-green-50 to-emerald-50 hover:shadow-md transition-all duration-200">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-3 text-lg">
              <div className="p-2 bg-green-100 rounded-lg">
                <Users className="w-5 h-5 text-green-700" />
              </div>
              Activity Timeline
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Recent Activity Items */}
            <div className="space-y-4">
              {/* Assignment Activity */}
              <div className="flex items-start gap-3 pb-3 border-b border-green-100 last:border-0">
                <div className="p-1.5 bg-blue-100 rounded-full mt-0.5">
                  <UserPlus className="w-3 h-3 text-blue-700" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-gray-900">John Doe</span>
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                      assigned
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mb-1">Assigned to room M1 (Male)</p>
                  <p className="text-xs text-gray-400">2 hours ago</p>
                </div>
              </div>

              {/* Room Creation Activity */}
              <div className="flex items-start gap-3 pb-3 border-b border-green-100 last:border-0">
                <div className="p-1.5 bg-green-100 rounded-full mt-0.5">
                  <Bed className="w-3 h-3 text-green-700" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-gray-900">Room F2</span>
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                      created
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mb-1">Female double room added</p>
                  <p className="text-xs text-gray-400">5 hours ago</p>
                </div>
              </div>

              {/* Batch Operation Activity */}
              <div className="flex items-start gap-3 pb-3 border-b border-green-100 last:border-0">
                <div className="p-1.5 bg-purple-100 rounded-full mt-0.5">
                  <ClipboardList className="w-3 h-3 text-purple-700" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-gray-900">Batch Assignment</span>
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                      completed
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mb-1">12 participants assigned automatically</p>
                  <p className="text-xs text-gray-400">1 day ago</p>
                </div>
              </div>

              {/* System Generated Empty State */}
              {(!rooms.length || rooms.length === 0) && (
                <div className="text-center py-8">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-gray-100 rounded-full mb-3">
                    <Users className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-sm text-gray-500">No activity yet</p>
                  <p className="text-xs text-gray-400 mt-1">Room assignments will appear here</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <CreateRoomsModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreateRooms={handleCreateRooms}
        congressId={String(congressId)}
      />
    </div>
  );
};
