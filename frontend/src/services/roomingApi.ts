import api from './api';

import type { Participant, Room } from '@/types/rooming';

export const roomingApi = {
  getRooms: async (congressId: string): Promise<Room[]> => {
    // Use assignments endpoint as the single source of truth
    const { rooms } = await roomingApi.getRoomAssignments(congressId);
    return rooms as unknown as Room[];
  },

  createRoom: async (congressId: string, roomData: { name: string; capacity: number; gender: string; notes?: string }) => {
    const { data } = await api.post(`/congress/${congressId}/rooming/room`, roomData);
    return data;
  },

  updateRoom: async (congressId: string, roomId: string, updateData: Partial<{ name: string; capacity: number; gender: string; notes?: string }>) => {
    const { data } = await api.put(`/congress/${congressId}/rooming/rooms/${roomId}`, updateData);
    return data;
  },

  deleteRoom: async (congressId: string, roomId: string) => {
    const { data } = await api.delete(`/congress/${congressId}/rooming/rooms/${roomId}`);
    return data;
  },

  createRooms: async (congressId: string, rooms: Array<{ name: string; capacity: number; gender: string }>) => {
    try {
      const { data } = await api.post(`/congress/${congressId}/rooming/rooms`, { rooms });
      return data;
    } catch (err: any) {
      // Fallback: if bulk route not found, create sequentially with single-room endpoint
      if (String(err.message || '').includes('404')) {
        const results = [] as any[];
        for (const r of rooms) {
          const { data } = await api.post(`/congress/${congressId}/rooming/room`, r);
          results.push(data);
        }
        return results;
      }
      throw err;
    }
  },


  manualAssign: async (congressId: string, roomId: string, userId: string, preferences?: any) => {
    const { data } = await api.post(`/congress/${congressId}/rooming/manual-assign`, { roomId, userId, preferences });
    return data;
  },

  unassign: async (congressId: string, userId: string) => {
    const { data } = await api.post(`/congress/${congressId}/rooming/unassign`, { userId });
    return data;
  },

  getUnassigned: async (congressId: string): Promise<Participant[]> => {
    // Compute unassigned client-side: participants − assigned users
    const [participants, { rooms }] = await Promise.all([
      roomingApi.getAllParticipants(congressId),
      roomingApi.getRoomAssignments(congressId),
    ]);
    const assignedIds = new Set<string>();
    (rooms || []).forEach((r: any) => (r.assignments || []).forEach((a: any) => assignedIds.add(String(a.user?.id || a.user?._id))));
    const valid = (participants || []).filter((p: any) => p && (p.id || p._id));
    return valid
      .filter((p: any) => !assignedIds.has(String(p.id || p._id)))
      .map((p: any) => ({
        id: String(p.id || p._id),
        name: p.name ?? (p.email ? String(p.email).split('@')[0] : ''),
        email: p.email || '',
        gender: p.gender ?? 'unknown',
        branch: p.branch ?? '',
        photo: p.photo || '',
        preferences: p.preferences || {}
      }));
  },

  getRoomAssignments: async (congressId: string) => {
    const { data } = await api.get(`/congress/${congressId}/rooming/assignments`);

    const rooms = (data.rooms || []).map((room: any) => {
      const doc = room._doc || room || {};
      return {
        id: doc._id?.toString() || doc.id,
        name: doc.name || '',
        gender: doc.gender || 'male',
        capacity: doc.capacity || 0,
        currentOccupancy: doc.currentOccupancy || (doc.assignments?.length || 0),
        assignments: (doc.assignments || []).map((a: any) => {
          const aDoc = a._doc || a || {};
          const userDoc = aDoc.userId || a.userId || {};
          return {
            id: aDoc._id?.toString() || aDoc.id || '',
            user: {
              id: userDoc._id?.toString() || userDoc.id || '',
              name: userDoc.name ?? (userDoc.email ? String(userDoc.email).split('@')[0] : ''),
              email: userDoc.email || '',
              gender: userDoc.gender ?? 'unknown',
              branch: userDoc.branch ?? '',
              photo: userDoc.photo || '',
              preferences: userDoc.preferences || {}
            }
          };
        })
      };
    }).filter(room => room.id && room.name && room.gender);

    

    return { rooms, assignments: data.assignments || [] };
  },

  getAssignments: async (congressId: string) => {
    // Legacy method, returns just assignments for compatibility
    const fullData = await roomingApi.getRoomAssignments(congressId);
    return fullData.assignments;
  },

  getAllParticipants: async (congressId: string) => {
    const { data } = await api.get(`/congress/${congressId}/rooming/participants-by-event/${congressId}`);
    return data;
  },
};
