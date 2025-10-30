import React, { useState, useEffect } from 'react';
import { Search, Save, RotateCcw, Users, Bed, AlertCircle, CheckCircle, Loader2, Eye, EyeOff } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { roomingApi } from '@/services/roomingApi';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';
import { Room, Participant } from '@/types/rooming';

export const ManualAssignBoard: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [unassignedParticipants, setUnassignedParticipants] = useState<Participant[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState('All');
  const [branchFilter, setBranchFilter] = useState('All');
  const [hasChanges, setHasChanges] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showEmptyRooms, setShowEmptyRooms] = useState(true);
  const [stats, setStats] = useState({
    totalParticipants: 0,
    assignedParticipants: 0,
    unassignedParticipants: 0,
    totalRooms: 0,
    occupiedRooms: 0,
    utilizationRate: 0
  });
  const [selectedParticipantId, setSelectedParticipantId] = useState<string>('');
  const [targetRoomId, setTargetRoomId] = useState<string>('');
  const [baselineAssignments, setBaselineAssignments] = useState<Record<string, string>>({}); // userId -> roomId

  const normalizeGender = (g: unknown): 'male' | 'female' | 'unknown' => {
    const v = String(g || '').toLowerCase();
    if (v === 'male' || v === 'm') return 'male';
    if (v === 'female' || v === 'f') return 'female';
    return 'unknown';
  };
  const isValidObjectId = (s: string) => /^[a-fA-F0-9]{24}$/.test(s);

  const filteredUnassigned = unassignedParticipants.filter(participant => {
    const matchesSearch = participant.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGender = genderFilter === 'All' || participant.gender === genderFilter;
    const matchesBranch = branchFilter === 'All' || participant.branch === branchFilter;
    return matchesSearch && matchesGender && matchesBranch;
  });

  // Load live data
  useEffect(() => {
    if (!id) return;
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      
      // Prefer full room assignments endpoint; fall back gracefully
      let roomsData: any[] = [];
      try {
        const full = await roomingApi.getRoomAssignments(String(id));
        console.debug('[Rooming][Debug] getRoomAssignments raw:', full);
        roomsData = (full?.rooms || []);
      } catch (e) {
        console.log('[Rooming] getRoomAssignments failed, fallback getRooms', e);
        roomsData = await roomingApi.getRooms(String(id)).catch(error => {
          console.log('[Rooming] getRooms failed', error);
          return [];
        });
      }
      const [unassignedData, allParticipants] = await Promise.all([
        roomingApi.getUnassigned(String(id)).catch(error => {
          console.log('[Rooming] getUnassigned failed', error);
          return [];
        }),
        roomingApi.getAllParticipants(String(id)).catch((err) => { console.log('[Rooming] getAllParticipants failed', err); return []; })
      ]);
      console.debug('[Rooming][Debug] participants (all):', allParticipants);
      console.debug('[Rooming][Debug] unassigned (pre-process):', unassignedData);
      
      
      // Assignments are expected within rooms payload; no extra call
      
      // Process rooms with proper assignments
      if (!roomsData || !Array.isArray(roomsData)) {
        
        setRooms([]);
        setUnassignedParticipants([]);
        return;
      }
      
      const processedRooms = roomsData.map((room, roomIndex) => {
        const roomRawId: any = (room as any).id ?? (room as any)._id;
        let normalizedRoomId = typeof roomRawId === 'string' ? roomRawId : '';
        if (!normalizedRoomId) {
          const candidate = (roomRawId && (roomRawId._id || roomRawId.$oid)) || '';
          normalizedRoomId = candidate ? String(candidate) : '';
        }
        if (!normalizedRoomId || normalizedRoomId === '[object Object]') {
          normalizedRoomId = `room-${roomIndex}`;
        }
        const embeddedAssignments = Array.isArray((room as any).assignments) ? (room as any).assignments : [];
        const userIndex: Record<string, any> = {};
        (allParticipants || []).forEach((u: any) => {
          if (u && u.id) userIndex[String(u.id)] = u;
        });

        return {
          ...room,
          id: normalizedRoomId,
          gender: normalizeGender((room as any).gender),
          assignments: embeddedAssignments.map((assignment: any, aIndex: number) => {
            const rawAId: any = assignment._id || assignment.id;
            let normalizedAId = typeof rawAId === 'string' ? rawAId : '';
            if (!normalizedAId) {
              const candidate = (rawAId && (rawAId._id || rawAId.$oid)) || '';
              normalizedAId = candidate ? String(candidate) : '';
            }
            if (!normalizedAId || normalizedAId === '[object Object]') {
              normalizedAId = `assign-${roomIndex}-${aIndex}`;
            }
            // Prefer explicit user object; fallback to populated userId or minimal id
            const userObj = (assignment as any).user || (assignment as any).userId || (assignment as any).participant;
            const userIdStr = String((userObj as any)?.id || (userObj as any)?._id || userObj || '');
            const baseUser = typeof userObj === 'object' && userObj !== null
              ? { ...userObj, id: userIdStr }
              : { id: userIdStr };
            const indexUser = userIndex[userIdStr] || {};
            const enrichedUser = baseUser?.name ? baseUser : { ...indexUser, ...baseUser };
            console.debug('[Rooming][Debug] assignment user enrich', { userIdStr, baseUser, indexUser, enrichedUser });
            return {
              id: normalizedAId,
              user: {
                id: enrichedUser?.id || userIdStr,
                name: enrichedUser?.name || (enrichedUser?.email ? String(enrichedUser.email).split('@')[0] : ''),
                email: enrichedUser?.email || '',
                gender: normalizeGender(enrichedUser?.gender),
                branch: enrichedUser?.branch || '',
                photo: enrichedUser?.photo || ''
              }
            };
          }),
          currentOccupancy: embeddedAssignments.length
        };
      });

      // Update state
      setRooms(processedRooms);
      // Build assigned id set to de-duplicate unassigned list if backend lags
      const assignedIds = new Set<string>();
      processedRooms.forEach(r => (r.assignments || []).forEach(a => { const uid = String(a.user?.id || ''); if (uid) assignedIds.add(uid); }));
      const normalizedUnassigned = (unassignedData || []).map((p: any, idx: number) => {
        const rawPid: any = p?.id ?? p?._id;
        let normalizedPid = typeof rawPid === 'string' ? rawPid : '';
        if (!normalizedPid) {
          const candidate = (rawPid && (rawPid._id || rawPid.$oid)) || '';
          normalizedPid = candidate ? String(candidate) : '';
        }
        if (!normalizedPid || normalizedPid === '[object Object]') {
          normalizedPid = `p-${idx}`;
        }
        const out = { ...p, id: normalizedPid, gender: normalizeGender(p?.detected_gender || p?.gender) };
        console.debug('[Rooming][Debug] unassigned mapped', out);
        return out;
      }).filter((p: any) => !assignedIds.has(String(p.id)));
      setUnassignedParticipants(normalizedUnassigned);
      console.log('[Rooming] loadData processed', { rooms: processedRooms.length, unassigned: normalizedUnassigned.length });
      // Build baseline assignments map (userId -> roomId)
      const base: Record<string, string> = {};
      processedRooms.forEach(r => {
        (r.assignments || []).forEach(a => {
          const uId = String(a.user?.id || '');
          if (uId) base[uId] = String(r.id);
        });
      });
      setBaselineAssignments(base);
      
      // Calculate stats
      const totalParticipants = (unassignedData?.length || 0) + processedRooms.reduce((sum, room) => sum + room.currentOccupancy, 0);
      const assignedParticipants = processedRooms.reduce((sum, room) => sum + room.currentOccupancy, 0);
      const totalRooms = processedRooms.length;
      const occupiedRooms = processedRooms.filter(room => room.currentOccupancy > 0).length;
      const utilizationRate = totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0;

      setStats({
        totalParticipants,
        assignedParticipants,
        unassignedParticipants: unassignedData?.length || 0,
        totalRooms,
        occupiedRooms,
        utilizationRate
      });

      

    } catch (error) {
      
      toast({
        title: "Error",
        description: "Failed to load rooming data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const assignSelected = () => {
    if (!selectedParticipantId || !targetRoomId) return;
    const participant = unassignedParticipants.find(p => p.id === selectedParticipantId);
    const targetRoom = rooms.find(r => r.id === targetRoomId);
    if (!participant || !targetRoom) return;
    if (!isValidObjectId(String(participant.id)) || !isValidObjectId(String(targetRoom.id))) {
      toast({ title: 'Invalid IDs', description: 'Assignment failed due to invalid identifiers.', variant: 'destructive' });
      return;
    }
        if (targetRoom.currentOccupancy >= targetRoom.capacity) {
      toast({ title: 'Room Full', description: 'Cannot assign participant to full room', variant: 'destructive' });
          return;
        }
    if (normalizeGender(targetRoom.gender) !== normalizeGender(participant.gender)) {
      toast({ title: 'Gender Mismatch', description: 'Participant gender does not match room', variant: 'destructive' });
          return;
        }
    setHasChanges(true);
    // optimistic update
    setUnassignedParticipants(prev => prev.filter(p => p.id !== selectedParticipantId));
    setRooms(prev => prev.map(room => room.id === targetRoomId
      ? { ...room, assignments: [...room.assignments, { id: `temp-${Date.now()}`, user: participant }], currentOccupancy: room.currentOccupancy + 1 }
      : room
    ));
    const selectedIdSnapshot = selectedParticipantId;
    const targetRoomSnapshot = targetRoomId;
    setSelectedParticipantId('');
    setTargetRoomId('');
    // persist immediately
    console.log('[Rooming] manualAssign start', { congressId: id, roomId: targetRoomSnapshot, userId: selectedIdSnapshot });
    roomingApi.manualAssign(String(id), targetRoomSnapshot, selectedIdSnapshot)
      .then(() => {
        console.log('[Rooming] manualAssign success');
        setBaselineAssignments(prev => ({ ...prev, [selectedIdSnapshot]: targetRoomSnapshot }));
        loadData();
        toast({ title: 'Assigned', description: 'Participant assigned successfully.' });
      })
      .catch((error) => {
        console.log('[Rooming] manualAssign error', error);
        setRooms(prev => prev.map(room => room.id === targetRoomSnapshot
          ? { ...room, assignments: room.assignments.filter(a => a.user.id !== selectedIdSnapshot), currentOccupancy: Math.max(0, room.currentOccupancy - 1) }
          : room
        ));
        setUnassignedParticipants(prev => [...prev, participant]);
        toast({ title: 'Error', description: 'Failed to save assignment', variant: 'destructive' });
      });
  };

  const moveAssignment = (fromRoomId: string, toRoomId: string, assignmentId: string) => {
    const fromRoom = rooms.find(r => r.id === fromRoomId);
    const toRoom = rooms.find(r => r.id === toRoomId);
    if (!fromRoom || !toRoom) return;
    const assignment = fromRoom.assignments.find(a => a.id === assignmentId);
        if (!assignment) return;
    if (!isValidObjectId(String(assignment.user.id)) || !isValidObjectId(String(toRoom.id))) {
      toast({ title: 'Invalid IDs', description: 'Move failed due to invalid identifiers.', variant: 'destructive' });
      return;
    }
    if (toRoom.currentOccupancy >= toRoom.capacity) {
      toast({ title: 'Room Full', description: 'Cannot move to a full room', variant: 'destructive' });
          return;
        }
    if (normalizeGender(toRoom.gender) !== normalizeGender(assignment.user.gender)) {
      toast({ title: 'Gender Mismatch', description: 'Cannot move to different gender room', variant: 'destructive' });
          return;
        }
    setHasChanges(true);
    // optimistic update
        setRooms(prev => prev.map(room => {
      if (room.id === fromRoomId) {
        return { ...room, assignments: room.assignments.filter(a => a.id !== assignmentId), currentOccupancy: room.currentOccupancy - 1 };
      }
      if (room.id === toRoomId) {
        return { ...room, assignments: [...room.assignments, assignment], currentOccupancy: room.currentOccupancy + 1 };
          }
          return room;
        }));
    const userId = String(assignment.user.id);
    console.log('[Rooming] move manualAssign start', { congressId: id, toRoomId, userId });
    roomingApi.manualAssign(String(id), toRoomId, userId)
      .then(() => {
        console.log('[Rooming] move manualAssign success');
        setBaselineAssignments(prev => ({ ...prev, [userId]: toRoomId }));
        loadData();
        toast({ title: 'Moved', description: 'Participant moved successfully.' });
      })
      .catch((error) => {
        console.log('[Rooming] move manualAssign error', error);
        // revert on failure
        setRooms(prev => prev.map(room => {
          if (room.id === toRoomId) {
            return { ...room, assignments: room.assignments.filter(a => a.id !== assignmentId), currentOccupancy: room.currentOccupancy - 1 };
          }
          if (room.id === fromRoomId) {
            return { ...room, assignments: [...room.assignments, assignment], currentOccupancy: room.currentOccupancy + 1 };
          }
          return room;
        }));
        toast({ title: 'Error', description: 'Failed to move assignment', variant: 'destructive' });
      });
  };

  const unassign = (fromRoomId: string, assignmentId: string) => {
    const fromRoom = rooms.find(r => r.id === fromRoomId);
    if (!fromRoom) return;
    const assignment = fromRoom.assignments.find(a => a.id === assignmentId);
    if (!assignment) return;
    setHasChanges(true);
    // optimistic update
    setRooms(prev => prev.map(room => room.id === fromRoomId
      ? { ...room, assignments: room.assignments.filter(a => a.id !== assignmentId), currentOccupancy: room.currentOccupancy - 1 }
      : room
    ));
    setUnassignedParticipants(prev => [...prev, assignment.user]);
    console.log('[Rooming] unassign start', { congressId: id, userId: String(assignment.user.id) });
    roomingApi.unassign(String(id), String(assignment.user.id))
      .then(() => {
        console.log('[Rooming] unassign success');
        const userId = String(assignment.user.id);
        setBaselineAssignments(prev => { const next = { ...prev }; delete next[userId]; return next; });
        loadData();
        toast({ title: 'Unassigned', description: 'Participant removed from room.' });
      })
      .catch((error) => {
        console.log('[Rooming] unassign error', error);
        // revert
        setRooms(prev => prev.map(room => room.id === fromRoomId
          ? { ...room, assignments: [...room.assignments, assignment], currentOccupancy: room.currentOccupancy + 1 }
          : room
        ));
        setUnassignedParticipants(prev => prev.filter(p => p.id !== String(assignment.user.id)));
        toast({ title: 'Error', description: 'Failed to unassign', variant: 'destructive' });
      });
  };

  const saveChanges = async () => {
    try {
      setSaving(true);
      await loadData();
      setHasChanges(false);
    } catch (error) {
      
      toast({
        title: "Error",
        description: "Failed to save changes",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const resetChanges = () => {
    setHasChanges(false);
    loadData();
  };

  const filteredRooms = showEmptyRooms 
    ? rooms 
    : rooms.filter(room => room.currentOccupancy > 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading rooming data...</span>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Manual Room Assignment</h1>
            <p className="text-gray-600 text-sm sm:text-base">Assign participants to rooms using simple controls</p>
          </div>
          <div className="flex gap-2 sm:gap-3">
            <Button
              variant="outline"
              onClick={resetChanges}
              disabled={loading}
              className="flex-1 lg:flex-none text-xs sm:text-sm"
            >
              <RotateCcw className="h-3 w-3 mr-1 sm:h-4 sm:w-4 sm:mr-2" />
              <span className="sm:inline">Refresh</span>
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4 shadow-sm">
            <div className="flex items-center">
              <Users className="h-5 w-5 text-blue-500 mr-2" />
              <div>
                <p className="text-sm text-gray-600">Total Participants</p>
                <p className="text-2xl font-bold">{stats.totalParticipants}</p>
              </div>
            </div>
          </Card>
          <Card className="p-4 shadow-sm">
            <div className="flex items-center">
              <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
              <div>
                <p className="text-sm text-gray-600">Assigned</p>
                <p className="text-2xl font-bold">{stats.assignedParticipants}</p>
              </div>
            </div>
          </Card>
          <Card className="p-4 shadow-sm">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-orange-500 mr-2" />
              <div>
                <p className="text-sm text-gray-600">Unassigned</p>
                <p className="text-2xl font-bold">{stats.unassignedParticipants}</p>
              </div>
            </div>
          </Card>
          <Card className="p-4 shadow-sm">
            <div className="flex items-center">
              <Bed className="h-5 w-5 text-purple-500 mr-2" />
              <div>
                <p className="text-sm text-gray-600">Room Utilization</p>
                <p className="text-2xl font-bold">{Math.round(stats.utilizationRate)}%</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Mobile Search and Filters */}
        <Card className="space-y-4">
          <div className="p-4 space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search participants..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filter Row */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Select value={genderFilter} onValueChange={setGenderFilter}>
                  <SelectTrigger className="w-32 sm:w-40 h-9">
                    <SelectValue placeholder="Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All</SelectItem>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={branchFilter} onValueChange={setBranchFilter}>
                  <SelectTrigger className="w-36 sm:w-44 h-9">
                    <SelectValue placeholder="Branch" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All</SelectItem>
                    <SelectItem value="Computer">Computer</SelectItem>
                    <SelectItem value="Electrical">Electrical</SelectItem>
                    <SelectItem value="Mechanical">Mechanical</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                variant="outline"
                onClick={() => setShowEmptyRooms(!showEmptyRooms)}
                size="sm"
                className="h-9"
              >
                {showEmptyRooms ? <EyeOff className="h-4 w-4 mr-1.5 sm:mr-2" /> : <Eye className="h-4 w-4 mr-1.5 sm:mr-2" />}
                <span className="hidden sm:inline">{showEmptyRooms ? 'Hide Empty' : 'Show Empty'}</span>
              </Button>
            </div>
          </div>

          {/* Quick Assignment Section */}
          <div className="p-4 pt-0 border-t border-gray-200">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-900">Quick Assignment</h3>
              <p className="text-xs text-gray-500 mt-1">Select a participant and room, then click Assign.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Participant
                </label>
                <Select value={selectedParticipantId} onValueChange={setSelectedParticipantId}>
                  <SelectTrigger className="w-full h-9">
                    <SelectValue placeholder="Choose participant" />
                  </SelectTrigger>
                  <SelectContent className="max-h-64 overflow-y-auto">
                    {filteredUnassigned.map(p => (
                      <SelectItem key={String(p.id)} value={String(p.id)}>
                        {p.name.length > 20 ? `${p.name.substring(0, 20)}...` : p.name} ({p.gender}, {p.branch})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Room
                </label>
                <Select value={targetRoomId} onValueChange={setTargetRoomId}>
                  <SelectTrigger className="w-full h-9">
                    <SelectValue placeholder="Choose room" />
                  </SelectTrigger>
                  <SelectContent className="max-h-64 overflow-y-auto">
                    {filteredRooms.map((r) => (
                      <SelectItem key={String(r.id)} value={String(r.id)}>
                        {r.name} ({r.gender}) • {r.currentOccupancy}/{r.capacity}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 opacity-0">
                  Assign
                </label>
                <Button
                  className="w-full h-9"
                  onClick={assignSelected}
                  disabled={!selectedParticipantId || !targetRoomId}
                >
                  Assign
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Lists */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Unassigned Participants */}
            <div className="lg:col-span-1">
            <Card className="h-full shadow-sm">
              <div className="p-4 border-b bg-gray-50/60">
                  <h3 className="font-semibold text-gray-900">Unassigned</h3>
                  <p className="text-sm text-gray-600">{filteredUnassigned.length} participants</p>
                </div>
              <div className="p-4 min-h-96 bg-white">
                    {filteredUnassigned.map((participant) => (
                  <div key={participant?.id || Math.random().toString(36)} className={`mb-3 p-3 bg-white rounded-lg border hover:shadow transition-shadow` }>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={participant?.photo || ''} />
                                  <AvatarFallback>
                            {(participant?.name || 'U N').split(' ').map(n => n?.[0] || '').join('')}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{participant?.name || (participant?.email ? String(participant.email).split('@')[0] : '')}</p>
                          <p className="text-xs text-gray-500 truncate max-w-[220px]">{participant?.email || ''}</p>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <Badge variant="secondary" className="text-xs px-2 py-0.5">{participant?.gender || 'unknown'}</Badge>
                            <Badge variant="outline" className="text-xs px-2 py-0.5">{participant?.branch || ''}</Badge>
                                  </div>
                        </div>
                      </div>
                      <div className="shrink-0 self-start">
                        <Button size="sm" variant="secondary" onClick={() => { if (participant?.id) setSelectedParticipantId(participant.id); }} disabled={!participant?.id}>
                          Select
                        </Button>
                                </div>
                              </div>
                            </div>
                      ))}
                    </div>
              </Card>
            </div>

            {/* Rooms */}
            <div className="lg:col-span-3">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredRooms.map((room) => (
                <Card key={room.id} className="h-full shadow-sm">
                  <div className="p-4 border-b bg-gray-50/60">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-gray-900">{room.name}</h3>
                        <p className="text-sm text-gray-600">{room.currentOccupancy}/{room.capacity} occupied</p>
                        </div>
                        <Badge variant={room.gender === 'male' ? 'default' : 'secondary'}>
                          {room.gender}
                        </Badge>
                      </div>
                    <Progress value={(room.currentOccupancy / room.capacity) * 100} className="mt-2" />
                    </div>
                  <div className="p-4 space-y-2">
                    {room.assignments.map((assignment) => (
                      <div key={assignment?.id || Math.random().toString(36)} className="p-2 bg-white rounded border shadow-sm">
                                  <div className="flex items-center space-x-2">
                                    <Avatar className="h-6 w-6">
                            <AvatarImage src={assignment?.user?.photo || ''} />
                                      <AvatarFallback className="text-xs">
                              {(assignment?.user?.name || 'U N').split(' ').map(n => n?.[0] || '').join('')}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-gray-900 truncate">{assignment?.user?.name || (assignment?.user?.email ? String(assignment.user.email).split('@')[0] : '')}</p>
                            <p className="text-xs text-gray-500 truncate">{assignment?.user?.branch || ''}</p>
                                    </div>
                                  </div>
                        <div className="mt-2 flex items-center gap-2">
                          <Select
                            key={`move-${room.id}-${assignment.id}`}
                            defaultValue={undefined as any}
                            onValueChange={(val) => assignment?.id && moveAssignment(String(room.id), val, String(assignment.id))}
                          >
                            <SelectTrigger className="h-8 w-full">
                              <SelectValue placeholder="Move to..." />
                            </SelectTrigger>
                            <SelectContent className="max-h-64 overflow-y-auto">
                              {rooms.filter(r => r.id !== room.id).map(r => (
                                <SelectItem key={String(r.id)} value={String(r.id)}>{r.name} ({r.gender}) • {r.currentOccupancy}/{r.capacity}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Button size="sm" variant="outline" onClick={() => assignment?.id && unassign(String(room.id), String(assignment.id))} disabled={!assignment?.id}>Remove</Button>
                                  </div>
                                </div>
                    ))}
                    {room.assignments.length === 0 && (
                      <div className="text-xs text-gray-500">No occupants yet.</div>
                              )}
                        </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
      </div>
    </TooltipProvider>
  );
};
