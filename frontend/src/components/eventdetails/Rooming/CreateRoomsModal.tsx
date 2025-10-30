import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus } from 'lucide-react';
import { roomingApi } from '@/services/roomingApi';
import { Room } from '@/types/rooming';

interface CreateRoomsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateRooms: (rooms: Array<{ name: string; capacity: number; gender: 'male' | 'female' }>) => void;
  congressId: string;
}

interface RoomConfig {
  prefix: string;
  count: number;
  capacity: number;
  gender: 'male' | 'female';
}


export const CreateRoomsModal: React.FC<CreateRoomsModalProps> = ({
  isOpen,
  onClose,
  onCreateRooms,
  congressId
}) => {
  const [currentRooms, setCurrentRooms] = useState<Room[]>([]);
  const [currentLoading, setCurrentLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadCurrentRooms();
    }
  }, [isOpen, congressId]);

  const loadCurrentRooms = async () => {
    try {
      setCurrentLoading(true);
      const rooms = await roomingApi.getRooms(congressId);
      setCurrentRooms(rooms);
    } catch (error) {
      
    } finally {
      setCurrentLoading(false);
    }
  };

  const currentTotalRooms = currentRooms.length;
  const currentTotalCapacity = currentRooms.reduce((sum, room) => sum + room.capacity, 0);
  
  // Calculate male and female room statistics
  const currentMaleRooms = currentRooms.filter(room => room.gender.toLowerCase() === 'male');
  const currentFemaleRooms = currentRooms.filter(room => room.gender.toLowerCase() === 'female');
  const currentMaleCapacity = currentMaleRooms.reduce((sum, room) => sum + room.capacity, 0);
  const currentFemaleCapacity = currentFemaleRooms.reduce((sum, room) => sum + room.capacity, 0);
  const [roomConfigs, setRoomConfigs] = useState<RoomConfig[]>([
    { prefix: 'M', count: 5, capacity: 4, gender: 'male' },
    { prefix: 'F', count: 3, capacity: 4, gender: 'female' }
  ]);

  const updateConfig = (index: number, field: keyof RoomConfig, value: any) => {
    const newConfigs = [...roomConfigs];
    newConfigs[index] = { ...newConfigs[index], [field]: value };
    setRoomConfigs(newConfigs);
  };

  const addConfig = () => {
    setRoomConfigs([...roomConfigs, { prefix: '', count: 1, capacity: 4, gender: 'male' }]);
  };

  const removeConfig = (index: number) => {
    setRoomConfigs(roomConfigs.filter((_, i) => i !== index));
  };

  const handleCreate = () => {
    const newRooms = roomConfigs.flatMap(config =>
      Array.from({ length: config.count }, (_, i) => ({
        name: `${config.prefix}${i + 1}`,
        capacity: config.capacity,
        gender: config.gender,
      }))
    );

    onCreateRooms(newRooms);
    onClose();
  };

  const newTotalRooms = roomConfigs.reduce((sum, config) => sum + config.count, 0);
  const newTotalCapacity = roomConfigs.reduce((sum, config) => sum + (config.count * config.capacity), 0);

  const grandTotalRooms = currentTotalRooms + newTotalRooms;
  const grandTotalCapacity = currentTotalCapacity + newTotalCapacity;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create Multiple Rooms</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <Card className="border-blue-200">
              <div className="text-center p-4">
                <div className="text-2xl font-bold text-blue-600">
                  {currentLoading ? '...' : currentTotalRooms}
                </div>
                <div className="text-sm text-gray-500 mt-1">Current Rooms</div>
              </div>
            </Card>
            <Card className="border-green-200">
              <div className="text-center p-4">
                <div className="text-2xl font-bold text-green-600">{newTotalRooms}</div>
                <div className="text-sm text-gray-500 mt-1">Rooms to Add</div>
              </div>
            </Card>
            <Card className="border-orange-200">
              <div className="text-center p-4">
                <div className="text-2xl font-bold text-orange-600">{grandTotalRooms}</div>
                <div className="text-sm text-gray-500 mt-1">Total Rooms (After)</div>
              </div>
            </Card>
            <Card className="border-purple-200">
              <div className="text-center p-4">
                <div className="text-2xl font-bold text-purple-600">
                  {currentLoading ? '...' : currentTotalCapacity}
                </div>
                <div className="text-sm text-gray-500 mt-1">Current Capacity</div>
              </div>
            </Card>
            <Card className="border-blue-300">
              <div className="text-center p-4">
                <div className="text-2xl font-bold text-blue-700">
                  {currentLoading ? '...' : currentMaleRooms.length}
                </div>
                <div className="text-sm text-gray-500 mt-1">Male Rooms</div>
                <div className="text-xs text-gray-400 mt-1">
                  {currentLoading ? '...' : `${currentMaleCapacity} beds`}
                </div>
              </div>
            </Card>
            <Card className="border-pink-300">
              <div className="text-center p-4">
                <div className="text-2xl font-bold text-pink-700">
                  {currentLoading ? '...' : currentFemaleRooms.length}
                </div>
                <div className="text-sm text-gray-500 mt-1">Female Rooms</div>
                <div className="text-xs text-gray-400 mt-1">
                  {currentLoading ? '...' : `${currentFemaleCapacity} beds`}
                </div>
              </div>
            </Card>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Adding {newTotalRooms} new rooms for a total of {grandTotalRooms} rooms and {grandTotalCapacity} beds.</p>
            <p className="text-xs text-gray-500 mt-1">Congress ID: {congressId}</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-gray-900">Room Configurations</h4>
              <Button variant="ghost" size="sm" onClick={addConfig}>
                <Plus className="mr-2 h-4 w-4" />
                Add Configuration
              </Button>
            </div>

            {roomConfigs.map((config, index) => (
              <Card key={index} className="border-l-4 border-l-blue-500 p-4">
                <div className="grid grid-cols-5 gap-3 items-end">
                  <div>
                    <Label className="mb-1 block">Prefix</Label>
                    <Input
                      value={config.prefix}
                      onChange={(e) => updateConfig(index, 'prefix', e.target.value)}
                      placeholder="M, F, etc."
                    />
                  </div>
                  <div>
                    <Label className="mb-1 block">Count</Label>
                    <Input
                      type="number"
                      value={config.count.toString()}
                      onChange={(e) => updateConfig(index, 'count', parseInt(e.target.value) || 0)}
                      placeholder="5"
                    />
                  </div>
                  <div>
                    <Label className="mb-1 block">Capacity</Label>
                    <Input
                      type="number"
                      value={config.capacity.toString()}
                      onChange={(e) => updateConfig(index, 'capacity', parseInt(e.target.value) || 0)}
                      placeholder="4"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                    <select
                      value={config.gender}
                      onChange={(e) => updateConfig(index, 'gender', e.target.value as 'male' | 'female')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => removeConfig(index)}
                    disabled={roomConfigs.length === 1}
                  >
                    Remove
                  </Button>
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  Will create: {config.prefix}1, {config.prefix}2, ... {config.prefix}{config.count}
                </div>
              </Card>
            ))}
          </div>

          <DialogFooter className="pt-4 border-t border-gray-200">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={newTotalRooms === 0}>
              Create {newTotalRooms} Rooms
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};
