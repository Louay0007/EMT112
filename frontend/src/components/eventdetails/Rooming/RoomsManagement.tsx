import React, { useEffect, useState } from 'react';
import { Filter, ChevronDown, ChevronRight } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { roomingApi } from '@/services/congressApi';
import { Room } from '@/types';

export const RoomsManagement: React.FC = () => {
  const { id } = useParams();
  const [rooms, setRooms] = useState<Room[]>([]);
  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        const list = await roomingApi.getRooms(String(id));
        const mapped: Room[] = list.map((r: any) => ({
          id: String(r.id),
          name: r.name,
          gender: (r.gender as 'Male' | 'Female') || 'Male',
          capacity: r.capacity,
          currentOccupancy: r.currentOccupancy,
          assignments: (r.assignments || []).map((a: any) => ({
            id: String(a.id),
            user: {
              id: String(a.user?.id || ''),
              name: a.user?.name || '',
              email: a.user?.email || '',
              branch: a.user?.branch || '',
              gender: (a.user?.gender as 'Male' | 'Female') || 'Male',
            },
          })),
        }))
        setRooms(mapped)
      } catch (e) {
        console.error(e)
      }
    }
    load()
  }, [id])
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState('All');
  const [expandedRooms, setExpandedRooms] = useState<Set<string>>(new Set());

  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGender = genderFilter === 'All' || room.gender === genderFilter;
    return matchesSearch && matchesGender;
  });

  const toggleRoomExpansion = (roomId: string) => {
    const newExpanded = new Set(expandedRooms);
    if (newExpanded.has(roomId)) {
      newExpanded.delete(roomId);
    } else {
      newExpanded.add(roomId);
    }
    setExpandedRooms(newExpanded);
  };

  const getCapacityPercent = (occupancy: number, capacity: number) => {
    return capacity ? (occupancy / capacity) * 100 : 0;
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Rooms Management</h1>
        <p className="text-gray-600">View and manage room assignments</p>
      </div>

      <Card className="mb-6">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-64">
            <Input
              placeholder="Search rooms..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="All">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>

          <Button variant="secondary">
            <Filter className="mr-2 h-4 w-4" />
            More Filters
          </Button>
        </div>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Room
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Gender
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Occupancy
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRooms.map((room) => (
                <React.Fragment key={room.id}>
                  <tr className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => toggleRoomExpansion(room.id)}
                        className="flex items-center space-x-2 text-left"
                      >
                        {expandedRooms.has(room.id) ? (
                          <ChevronDown className="w-4 h-4 text-gray-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        )}
                        <span className="font-medium text-gray-900">{room.name}</span>
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge>
                        {room.gender}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="w-32">
                        <Progress value={getCapacityPercent(room.currentOccupancy, room.capacity)} />
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge>
                        {room.currentOccupancy >= room.capacity ? 'Full' : 'Available'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Button size="sm" variant="ghost">
                        View Occupants
                      </Button>
                    </td>
                  </tr>
                  
                  {expandedRooms.has(room.id) && (
                    <tr>
                      <td colSpan={5} className="px-6 py-4 bg-gray-50">
                        <div className="space-y-2">
                          <h4 className="font-medium text-gray-900">Occupants</h4>
                          {room.assignments.length === 0 ? (
                            <p className="text-sm text-gray-500">No occupants assigned</p>
                          ) : (
                            <div className="space-y-1">
                              {room.assignments.map((assignment) => (
                                <div key={assignment.id} className="flex items-center justify-between bg-white rounded px-3 py-2">
                                  <div>
                                    <span className="text-sm font-medium text-gray-900">
                                      {assignment.user.name}
                                    </span>
                                    <span className="text-sm text-gray-500 ml-2">
                                      {assignment.user.branch}
                                    </span>
                                  </div>
                                  <div className="flex space-x-2">
                                    <Button size="sm" variant="ghost">
                                      Reassign
                                    </Button>
                                    <Button size="sm" variant="ghost">
                                      Remove
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};