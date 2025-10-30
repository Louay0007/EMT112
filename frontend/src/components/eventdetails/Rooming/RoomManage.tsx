import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, Edit, Plus } from 'lucide-react';
import { roomingApi } from '@/services/roomingApi';
import { Room } from '@/types/rooming';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

interface RoomManageProps {
  eventId: string | number;
  congressId?: string;
}

export const RoomManage: React.FC<RoomManageProps> = ({ eventId, congressId: propCongressId }) => {
  const params = useParams();
  const navigate = useNavigate();
  const congressId = propCongressId || String(eventId); // Use prop congressId or fallback to eventId
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    capacity: 4,
    gender: 'male' as 'male' | 'female',
    notes: ''
  });

  useEffect(() => {
    loadRooms();
  }, [congressId]);

  const loadRooms = async () => {
    try {
      setLoading(true);
      const loadedRooms = await roomingApi.getRooms(congressId);
      setRooms(loadedRooms);
    } catch (error) {
      toast.error('Failed to load rooms');
      
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoom = async (data: typeof formData) => {
    try {
      await roomingApi.createRoom(congressId, data);
      toast.success('Room created successfully');
      setShowCreateModal(false);
      loadRooms();
    } catch (error) {
      toast.error('Failed to create room');
      
    }
  };

  const handleUpdateRoom = async (roomId: string, data: Partial<typeof formData>) => {
    try {
      await roomingApi.updateRoom(congressId, roomId, data);
      toast.success('Room updated successfully');
      setShowEditModal(false);
      loadRooms();
    } catch (error) {
      toast.error('Failed to update room');
      
    }
  };

  const handleDeleteRoom = async (roomId: string) => {
    if (!confirm('Are you sure you want to delete this room?')) return;
    try {
      await roomingApi.deleteRoom(congressId, roomId);
      toast.success('Room deleted successfully');
      loadRooms();
    } catch (error) {
      toast.error('Failed to delete room');
      
    }
  };

  const openEditModal = (room: Room) => {
    setEditingRoom(room);
    setFormData({
      name: room.name,
      capacity: room.capacity,
      gender: room.gender,
      notes: ''
    });
    setShowEditModal(true);
  };

  const handleFormChange = (field: keyof typeof formData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (showEditModal && editingRoom) {
      handleUpdateRoom(editingRoom.id, formData);
    } else {
      handleCreateRoom(formData);
    }
    // Reset form for create
    if (!showEditModal) {
      setFormData({ name: '', capacity: 4, gender: 'male', notes: '' });
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-64">
        <div className="text-lg text-gray-500 animate-pulse">Loading rooms...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Rooms</h1>
          <p className="text-gray-600">View and edit room configurations</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="bg-green-600 hover:bg-green-700">
          <Plus className="mr-2 h-4 w-4" />
          Add Room
        </Button>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Active Rooms ({rooms.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Gender</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Capacity</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Occupancy</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {rooms.map((room) => (
                    <tr key={room.id}>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{room.name}</td>
                      <td className="px-4 py-3">
                        <Badge variant={room.gender === 'male' ? 'default' : 'secondary'}>{room.gender}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{room.capacity}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{room.currentOccupancy}/{room.capacity}</td>
                      <td className="px-4 py-3 text-sm">
                        <Button variant="ghost" size="sm" onClick={() => openEditModal(room)} className="mr-2">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteRoom(room.id)} className="text-red-600 hover:text-red-800">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create/Edit Modal */}
      <Dialog open={showCreateModal || showEditModal} onOpenChange={(open) => {
        if (!open) {
          setShowCreateModal(false);
          setShowEditModal(false);
          setEditingRoom(null);
        }
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{showEditModal ? 'Edit Room' : 'Create Room'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Room Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleFormChange('name', e.target.value)}
                placeholder="e.g., Male Room 101"
                required
              />
            </div>
            <div>
              <Label htmlFor="gender">Gender</Label>
              <Select value={formData.gender} onValueChange={(value) => handleFormChange('gender', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="capacity">Capacity</Label>
              <Input
                id="capacity"
                type="number"
                min="1"
                value={formData.capacity}
                onChange={(e) => handleFormChange('capacity', parseInt(e.target.value) || 1)}
                placeholder="4"
                required
              />
            </div>
            <div>
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Input
                id="notes"
                value={formData.notes}
                onChange={(e) => handleFormChange('notes', e.target.value)}
                placeholder="Any special notes"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => {
                setShowCreateModal(false);
                setShowEditModal(false);
                setEditingRoom(null);
              }}>
                Cancel
              </Button>
              <Button type="submit">
                {showEditModal ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
