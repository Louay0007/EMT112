import React, { useState } from 'react';
import { Download, Users, Building } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { mockRooms, mockParticipants } from '@/utils/mockData';

interface RoomingReportsProps {
  eventId?: string | number;
  congressId?: string;
}

export const RoomingReports: React.FC<RoomingReportsProps> = ({ eventId, congressId }) => {
  const { id } = useParams();
  const [rooms] = useState(mockRooms);
  const [unassignedParticipants] = useState(mockParticipants);

  // Calculate statistics
  const allAssignments = rooms.flatMap(room => room.assignments);
  const branchStats = allAssignments.reduce((acc, assignment) => {
    const branch = assignment.user.branch;
    if (!acc[branch]) {
      acc[branch] = { male: 0, female: 0, total: 0 };
    }
    acc[branch][assignment.user.gender.toLowerCase() as 'male' | 'female']++;
    acc[branch].total++;
    return acc;
  }, {} as Record<string, { male: number; female: number; total: number }>);

  const totalCapacity = rooms.reduce((sum, room) => sum + room.capacity, 0);
  const totalOccupancy = rooms.reduce((sum, room) => sum + room.currentOccupancy, 0);
  const utilizationRate = (totalOccupancy / totalCapacity) * 100;

  const exportBranchReport = () => {};

  const exportRoomRoster = () => {};

  const exportUnassigned = () => {};

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rooming Reports</h1>
          <p className="text-gray-600">Comprehensive reports and analytics for room assignments</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="secondary">
            <Download className="mr-2 h-4 w-4" />
            Export All Reports
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">Total Rooms</span>
            <Building className="w-5 h-5 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{rooms.length}</div>
          <div className="text-xs text-gray-500">
            {rooms.filter(r => r.gender === 'Male').length} Male, {rooms.filter(r => r.gender === 'Female').length} Female
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">Utilization Rate</span>
            <Users className="w-5 h-5 text-green-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{utilizationRate.toFixed(1)}%</div>
          <div className="text-xs text-gray-500">{totalOccupancy}/{totalCapacity} beds</div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">Assigned</span>
            <Users className="w-5 h-5 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{allAssignments.length}</div>
          <div className="text-xs text-gray-500">participants</div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">Unassigned</span>
            <Users className="w-5 h-5 text-yellow-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{unassignedParticipants.length}</div>
          <div className="text-xs text-gray-500">need rooms</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Branch Allocation Report */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Branch Allocation</h3>
            <Button variant="ghost" size="sm" onClick={exportBranchReport}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Branch</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Male</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Female</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {Object.entries(branchStats).map(([branch, stats]) => (
                  <tr key={branch}>
                    <td className="px-4 py-2 text-sm font-medium text-gray-900">{branch}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">{(stats as any).male}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">{(stats as any).female}</td>
                    <td className="px-4 py-2 text-sm font-medium text-gray-900">{(stats as any).total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Room Roster */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Room Roster</h3>
            <Button variant="ghost" size="sm" onClick={exportRoomRoster}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
          
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {rooms.map((room) => (
              <div key={room.id} className="border border-gray-200 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-900">{room.name}</span>
                    <Badge>{room.gender}</Badge>
                  </div>
                  <span className="text-xs text-gray-500">{room.currentOccupancy}/{room.capacity}</span>
                </div>
                
                {room.assignments.length === 0 ? (
                  <p className="text-xs text-gray-400">No assignments</p>
                ) : (
                  <div className="space-y-1">
                    {room.assignments.map((assignment) => (
                      <div key={assignment.id} className="text-xs text-gray-600">
                        {assignment.user.name} - {assignment.user.branch}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Unassigned Participants */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Unassigned Participants ({unassignedParticipants.length})
            </h3>
            <Button variant="ghost" size="sm" onClick={exportUnassigned}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
          
          {unassignedParticipants.length === 0 ? (
            <div className="text-center py-8">
              <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p className="text-gray-500">All participants have been assigned to rooms</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Branch</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Gender</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {unassignedParticipants.map((participant) => (
                    <tr key={participant.id}>
                      <td className="px-4 py-2 text-sm font-medium text-gray-900">{participant.name}</td>
                      <td className="px-4 py-2 text-sm text-gray-600">{participant.email}</td>
                      <td className="px-4 py-2 text-sm text-gray-600">{participant.branch}</td>
                      <td className="px-4 py-2">
                        <Badge>{participant.gender}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};