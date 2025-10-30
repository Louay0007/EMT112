import React, { useEffect, useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { safeFormatTime, safeFormatDateTime } from '@/lib/dateUtils';
import { getImageUrl } from '@/utils/imageUtils';
import {
  Loader2,
  Search,
  MessageSquare,
  Users,
  Send,
  Clock,
  Check,
  CheckCheck,
  AlertCircle,
  Filter,
  Volume2,
  VolumeX,
  UserCheck,
  UserX
} from 'lucide-react';
import { toast } from 'sonner';
import chatService from '@/services/chat.service';
import { api } from '@/services/api';
import { ChatRequest, ChatMessage, Conversation } from '@/types/chat';
import { useSocket } from '@/hooks/useSocket';

interface ChatRoom extends Conversation {
  name: string; // This will be derived from participants or event name
  type: 'direct' | 'group' | 'event'; // This will be derived
  participants: {
    id: string;
    name: string;
    role: 'ADMIN' | 'ORGANIZER' | 'SPEAKER' | 'USER';
    avatar?: string;
    isOnline: boolean;
    lastSeen?: string;
  }[];
  lastMessage?: ChatMessage;
  unreadCount: number;
  isPinned: boolean;
  isArchived: boolean;
  eventId?: string;
  eventName?: string;
  hasAdminResponded?: boolean; // Track if admin has responded
}

export default function AdminChatRooms() {
  const socket = useSocket();
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [filteredChatRooms, setFilteredChatRooms] = useState<ChatRoom[]>([]);
  const [selectedChatRoom, setSelectedChatRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [currentAdminId, setCurrentAdminId] = useState<string>('admin_user_id_1'); // Placeholder for current admin ID
  const messagesEndRef = useRef<HTMLDivElement>(null);
  // Shared in-memory cache for resolved users to avoid duplicate network calls
  const userCacheRef = useRef<Map<string, { _id: string; name: string; email?: string; avatar?: string } | null>>(new Map());

  // Resolve a user by id with caching. Returns null if user cannot be resolved.
  const resolveUser = async (userId?: string | null) => {
    if (!userId) return null;
    const cache = userCacheRef.current;
    if (cache.has(userId)) return cache.get(userId) || null;
    try {
      const u = await chatService.getUser(userId);
      cache.set(userId, u || null);
      return u || null;
    } catch (err) {
      cache.set(userId, null);
      return null;
    }
  };

  useEffect(() => {
    // Try to derive admin id from stored JWT token
    try {
      const token = localStorage.getItem('access_token');
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const id = payload?.userId || payload?.sub || payload?.id || payload?._id;
        if (id) setCurrentAdminId(id);
      }
    } catch (e) {
      // ignore malformed token
    }

    let mounted = true;
  const loadData = async () => {
      try {
        setLoading(true);
        console.log('Loading chat conversations...');
        const conversations = await chatService.getConversations();
        console.log('Conversations fetched successfully:', conversations?.length || 0, 'conversations');

        // Transform conversations to ChatRoom format and resolve participant display names
        const userCache = userCacheRef.current;

        const transformedChatRooms: ChatRoom[] = await Promise.all(conversations.map(async conv => {
          // Use participantsInfo from backend if available, otherwise resolve manually
          let membersInfo: any[] = [];
          
          if ((conv as any).participantsInfo && Array.isArray((conv as any).participantsInfo)) {
            // Backend provided participantsInfo with photos
            membersInfo = (conv as any).participantsInfo.map((p: any) => ({
              id: p._id,
              name: p.name || p.email || `User ${String(p._id).slice(0,4)}`,
              email: p.email,
              avatar: p.avatar,
              role: p.role || 'USER'
            }));
          } else {
            // Fallback: manually resolve members
            membersInfo = await Promise.all(conv.members.map(async (m: any) => {
              if (!m) return { id: m, name: 'Unknown' } as any;
              if (typeof m === 'string') {
                const cached: any = userCache.get(m);
                if (cached) return { id: m, name: cached.name || `User ${String(m).slice(0,4)}`, email: cached.email, avatar: cached.avatar } as any;
                try {
                  const u = await resolveUser(m);
                  return { id: m, name: u?.name || `User ${String(m).slice(0,4)}`, email: u?.email, avatar: u?.avatar } as any;
                } catch (e) {
                  return { id: m, name: `User ${String(m).slice(0,4)}` } as any;
                }
              }

              const obj: any = m;
              const id = obj._id || obj.id || obj.userId || null;
              return { id, name: obj.name || obj.email || `User ${String(id).slice(0,4)}`, email: obj.email, avatar: obj.avatar } as any;
            }));
          }

          const otherInfo = membersInfo.find(mi => mi.id !== currentAdminId) || null;
          const displayName = otherInfo?.name || 'Unknown User';

          // Get the last message for this conversation
          let lastMessage = null;
          try {
            const messages = await chatService.getMessages(conv._id, { limit: 1 });
            lastMessage = messages.length > 0 ? messages[0] : null;
          } catch (e) {
            // Ignore message fetch errors for initial load
            console.warn(`Could not fetch last message for conversation ${conv._id}`);
          }

          return {
            ...conv,
            // store normalized member ids (strings) on the conversation to keep other code working
            members: membersInfo.map(mi => mi.id),
            name: displayName,
            type: 'direct', // Assuming all fetched conversations are direct for now
            participants: membersInfo.map(mi => ({ 
              id: mi.id, 
              name: mi.name, 
              role: mi.role || (mi.id === currentAdminId ? 'ADMIN' : 'USER'), 
              avatar: mi.avatar, 
              isOnline: false 
            })),
            lastMessage,
            unreadCount: 0, // This would come from backend
            isPinned: false, // This would come from backend
            isArchived: false, // This would come from backend
            hasAdminResponded: conv.hasAdminResponded || false,
          } as ChatRoom;
        }));

        // Sort conversations by last message time (most recent first)
        transformedChatRooms.sort((a, b) => {
          const aTime = a.lastMessage?.createdAt || a.updatedAt || a.createdAt;
          const bTime = b.lastMessage?.createdAt || b.updatedAt || b.createdAt;
          return new Date(bTime).getTime() - new Date(aTime).getTime();
        });

        if (mounted) {
          setChatRooms(transformedChatRooms);
          setFilteredChatRooms(transformedChatRooms);
        }
      } catch (error) {
        console.error('Error loading chat data:', error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, [currentAdminId]);

  // Periodic refresh to ensure conversations are up to date
  useEffect(() => {
    const interval = setInterval(async () => {
      if (!currentAdminId) return;

      try {
        const conversations = await chatService.getConversations();
        console.log('Periodic refresh - Conversations:', conversations.length);

        const transformedChatRooms: ChatRoom[] = await Promise.all(conversations.map(async conv => {
          // Use participantsInfo from backend if available
          let membersInfo: any[] = [];
          
          if ((conv as any).participantsInfo && Array.isArray((conv as any).participantsInfo)) {
            membersInfo = (conv as any).participantsInfo.map((p: any) => ({
              id: p._id,
              name: p.name || p.email || `User ${String(p._id).slice(0,4)}`,
              email: p.email,
              avatar: p.avatar,
              role: p.role || 'USER'
            }));
          } else {
            membersInfo = await Promise.all(conv.members.map(async (m: any) => {
              if (!m) return { id: m, name: 'Unknown' } as any;
              if (typeof m === 'string') {
                const cached: any = userCacheRef.current.get(m);
                if (cached) return { id: m, name: cached.name || `User ${String(m).slice(0,4)}`, email: cached.email, avatar: cached.avatar } as any;
                try {
                  const u = await resolveUser(m);
                  return { id: m, name: u?.name || `User ${String(m).slice(0,4)}`, email: u?.email, avatar: u?.avatar } as any;
                } catch (e) {
                  return { id: m, name: `User ${String(m).slice(0,4)}` } as any;
                }
              }

              const obj: any = m;
              const id = obj._id || obj.id || obj.userId || null;
              return { id, name: obj.name || obj.email || `User ${String(id).slice(0,4)}`, email: obj.email, avatar: obj.avatar } as any;
            }));
          }

          const otherInfo = membersInfo.find(mi => mi.id !== currentAdminId) || null;
          const displayName = otherInfo?.name || 'Unknown User';

          // Get the last message for this conversation
          let lastMessage = null;
          try {
            const messages = await chatService.getMessages(conv._id, { limit: 1 });
            lastMessage = messages.length > 0 ? messages[0] : null;
          } catch (e) {
            // Ignore message fetch errors for periodic refresh
          }

          return {
            ...conv,
            members: membersInfo.map(mi => mi.id),
            name: displayName,
            type: 'direct',
            participants: membersInfo.map(mi => ({ 
              id: mi.id, 
              name: mi.name, 
              role: mi.role || (mi.id === currentAdminId ? 'ADMIN' : 'USER'), 
              avatar: mi.avatar, 
              isOnline: false 
            })),
            lastMessage,
            unreadCount: 0,
            isPinned: false,
            isArchived: false,
            hasAdminResponded: conv.hasAdminResponded || false,
          } as ChatRoom;
        }));

        // Sort conversations by last message time (most recent first)
        transformedChatRooms.sort((a, b) => {
          const aTime = a.lastMessage?.createdAt || a.updatedAt || a.createdAt;
          const bTime = b.lastMessage?.createdAt || b.updatedAt || b.createdAt;
          return new Date(bTime).getTime() - new Date(aTime).getTime();
        });

        setChatRooms(transformedChatRooms);
        setFilteredChatRooms(transformedChatRooms);
      } catch (error) {
        console.error('Error in periodic refresh:', error);
      }
    }, 10000); // Refresh every 10 seconds

    return () => clearInterval(interval);
  }, [currentAdminId]);


  const handleOpenChat = async (chatRoom: ChatRoom) => {
    setSelectedChatRoom(chatRoom);
    setIsChatOpen(true);
    // Messages will be loaded by the useEffect that depends on selectedChatRoom
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedChatRoom) return;

    try {
      // Determine the recipient ID (the user ID that is not the current admin ID)
      const recipientId = selectedChatRoom.members.find(memberId => memberId !== currentAdminId);
      if (!recipientId) {
        console.error('Recipient ID could not be determined.');
        toast.error('Failed to send message: Recipient not found.');
        return;
      }

      // Prepare the message payload
      const messagePayload = {
        conversationId: selectedChatRoom._id,
        senderId: currentAdminId,
        recipientId, // Set the recipient ID
        content: newMessage.trim(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        type: 'text',
      };

      // Send the message via chatService or API directly
      let sentMessage: any;
      try {
        if (typeof chatService?.sendMessage === 'function') {
          console.debug('[ChatRooms] Attempting to send via chatService');
          sentMessage = await chatService.sendMessage(messagePayload as any);
        } else {
          throw new Error('chatService.sendMessage is not available');
        }
      } catch (err) {
        console.error('[ChatRooms] chatService.sendMessage threw:', err);
        // Fall back to direct API call immediately
        console.debug('[ChatRooms] Falling back to direct API call');
        try {
          const resp = await api.post(`/chat/conversations/${messagePayload.conversationId}/messages`, messagePayload);
          sentMessage = resp.data;
          console.debug('[ChatRooms] Direct API POST sendMessage succeeded');
        } catch (apiErr) {
          console.error('[ChatRooms] Direct API POST failed:', apiErr);
          throw apiErr;
        }
      }

      if (!sentMessage) {
        // Direct API POST fallback (ensures message can still be sent even if module interop fails)
        try {
          const resp = await api.post(`/chat/conversations/${messagePayload.conversationId}/messages`, messagePayload);
          sentMessage = resp.data;
          console.debug('[ChatRooms] Direct API POST sendMessage succeeded');
        } catch (err) {
          console.error('[ChatRooms] Direct API POST failed:', err);
          throw err;
        }
      }

      // Update the local state with the sent message
      setMessages((prev) => {
        const newMessage = {
          ...sentMessage,
          senderName: 'Admin User',
          senderRole: 'ADMIN',
          isRead: true, // Assuming the message is read immediately after sending
          type: 'text', // Adding the required `type` property
        };

        // Insert message in chronological order
        const updatedMessages = [...prev, newMessage];
        updatedMessages.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

        return updatedMessages;
      });

      // Mark the conversation as responded (admin has replied)
      setChatRooms((prev) =>
        prev.map((room) =>
          room._id === selectedChatRoom._id
            ? { ...room, hasAdminResponded: true, lastAdminResponseAt: new Date().toISOString() }
            : room
        )
      );
      setFilteredChatRooms((prev) =>
        prev.map((room) =>
          room._id === selectedChatRoom._id
            ? { ...room, hasAdminResponded: true, lastAdminResponseAt: new Date().toISOString() }
            : room
        )
      );

      // Clear the input field
      setNewMessage('');
      toast.success('Message sent successfully');
      
      // Auto-scroll to bottom
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message');
    }
  };

  useEffect(() => {
    if (socket && currentAdminId) {
      // Listen for new messages to update conversation list and current chat
      socket.on('message', (message: any) => {
        console.log('New message received in admin interface:', message);

        if (message && message.conversationId) {
          // If this message is for the currently selected chat room, add it to the messages
          if (selectedChatRoom && message.conversationId === selectedChatRoom._id) {
            setMessages((prev) => {
              const newMessage = {
                ...message,
                senderName: message.senderId === currentAdminId ? 'Admin User' : selectedChatRoom.participants.find(p => p.id === message.senderId)?.name || 'Unknown',
                senderRole: message.senderId === currentAdminId ? 'ADMIN' : selectedChatRoom.participants.find(p => p.id === message.senderId)?.role || 'USER',
                isRead: true,
                type: message.type || 'text',
              };

              // Insert message in chronological order
              const updatedMessages = [...prev, newMessage];
              updatedMessages.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

              // Auto-scroll to bottom
              setTimeout(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
              }, 100);

              return updatedMessages;
            });
          }

          // Refresh conversation list
          const refreshConversations = async () => {
            try {
              const conversations = await chatService.getConversations();
              console.log('Refreshing conversations after new message:', conversations.length, 'conversations');

              const transformedChatRooms: ChatRoom[] = await Promise.all(conversations.map(async conv => {
                // Use participantsInfo from backend if available
                let membersInfo: any[] = [];
                
                if ((conv as any).participantsInfo && Array.isArray((conv as any).participantsInfo)) {
                  membersInfo = (conv as any).participantsInfo.map((p: any) => ({
                    id: p._id,
                    name: p.name || p.email || `User ${String(p._id).slice(0,4)}`,
                    email: p.email,
                    avatar: p.avatar,
                    role: p.role || 'USER'
                  }));
                } else {
                  membersInfo = await Promise.all(conv.members.map(async (m: any) => {
                    if (!m) return { id: m, name: 'Unknown' } as any;
                    if (typeof m === 'string') {
                      const cached: any = userCacheRef.current.get(m);
                      if (cached) return { id: m, name: cached.name || `User ${String(m).slice(0,4)}`, email: cached.email, avatar: cached.avatar } as any;
                      try {
                        const u = await resolveUser(m);
                        return { id: m, name: u?.name || `User ${String(m).slice(0,4)}`, email: u?.email, avatar: u?.avatar } as any;
                      } catch (e) {
                        return { id: m, name: `User ${String(m).slice(0,4)}` } as any;
                      }
                    }

                    const obj: any = m;
                    const id = obj._id || obj.id || obj.userId || null;
                    return { id, name: obj.name || obj.email || `User ${String(id).slice(0,4)}`, email: obj.email, avatar: obj.avatar } as any;
                  }));
                }

                const otherInfo = membersInfo.find(mi => mi.id !== currentAdminId) || null;
                const displayName = otherInfo?.name || 'Unknown User';

                // Get last message for this conversation
                let lastMessage = null;
                try {
                  const messages = await chatService.getMessages(conv._id, { limit: 1 });
                  lastMessage = messages.length > 0 ? messages[0] : null;
                } catch (e) {
                  // Ignore message fetch errors
                }

                return {
                  ...conv,
                  members: membersInfo.map(mi => mi.id),
                  name: displayName,
                  type: 'direct',
                  participants: membersInfo.map(mi => ({ 
                    id: mi.id, 
                    name: mi.name, 
                    role: mi.role || (mi.id === currentAdminId ? 'ADMIN' : 'USER'), 
                    avatar: mi.avatar, 
                    isOnline: false 
                  })),
                  lastMessage,
                  unreadCount: 0,
                  isPinned: false,
                  isArchived: false,
                  hasAdminResponded: conv.hasAdminResponded || false,
                } as ChatRoom;
              }));

              // Sort by last message time (most recent first)
              transformedChatRooms.sort((a, b) => {
                const aTime = a.lastMessage?.createdAt || a.updatedAt || a.createdAt;
                const bTime = b.lastMessage?.createdAt || b.updatedAt || b.createdAt;
                return new Date(bTime).getTime() - new Date(aTime).getTime();
              });

              setChatRooms(transformedChatRooms);
              setFilteredChatRooms(transformedChatRooms);
            } catch (error) {
              console.error('Error refreshing conversations:', error);
            }
          };

          refreshConversations();
        }
      });

      // Listen for conversation status changes (when another admin responds)
      socket.on('admin:conversationStatusChanged', (data: any) => {
        console.log('Conversation status changed:', data);
        if (data && data.conversationId) {
          setChatRooms((prev) =>
            prev.map((room) =>
              room._id === data.conversationId
                ? {
                    ...room,
                    hasAdminResponded: data.hasAdminResponded,
                    lastAdminResponseAt: data.lastAdminResponseAt
                  }
                : room
            )
          );
          setFilteredChatRooms((prev) =>
            prev.map((room) =>
              room._id === data.conversationId
                ? {
                    ...room,
                    hasAdminResponded: data.hasAdminResponded,
                    lastAdminResponseAt: data.lastAdminResponseAt
                  }
                : room
            )
          );
        }
      });

      return () => {
        socket.off('message');
        socket.off('admin:conversationStatusChanged');
      };
    }
  }, [socket, currentAdminId, selectedChatRoom]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setSearchTerm(q);
    filterChatRooms(q, selectedFilter);
  };

  const filterChatRooms = (search: string, filter: string) => {
    let filtered = chatRooms;

    if (search) {
      filtered = filtered.filter(room =>
        room.name.toLowerCase().includes(search.toLowerCase()) ||
        room.participants.some(p => p.name.toLowerCase().includes(search.toLowerCase()))
      );
    }

    if (filter !== 'all') {
      switch (filter) {
        case 'responded':
          filtered = filtered.filter(room => room.hasAdminResponded);
          break;
        case 'unresponded':
          filtered = filtered.filter(room => !room.hasAdminResponded);
          break;
      }
    }

    setFilteredChatRooms(filtered);
  };

  const openChat = (chatRoom: ChatRoom) => {
    setSelectedChatRoom(chatRoom);
    setMessages([]);
    setIsChatOpen(true);
  };

  
  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return <Badge className="bg-red-100 text-red-800 border-red-200">Admin</Badge>;
      case 'ORGANIZER':
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Organizer</Badge>;
      case 'SPEAKER':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Speaker</Badge>;
      default:
        return <Badge variant="secondary">{role}</Badge>;
    }
  };


  const getChatRoomDisplayName = (room: ChatRoom) => {
    // Prefer participant names (non-admin) to keep Pending Requests and Chat Room label consistent
    const other = room.participants?.find(p => p.id !== currentAdminId);
    if (other && other.name) return other.name;
    if (room.name) return room.name.replace(/^Chat with\s*/, '');
    return 'Unknown';
  };

  // Load messages when component mounts and when a chat room is selected
  useEffect(() => {
    const loadMessages = async () => {
      if (selectedChatRoom) {
        try {
          console.log('[ChatRooms] Loading messages for conversation:', selectedChatRoom._id);
          const fetchedMessages = await chatService.getMessages(selectedChatRoom._id);
          setMessages(fetchedMessages.map(msg => ({
            ...msg,
            senderName: msg.senderId === currentAdminId ? 'Admin User' : selectedChatRoom.participants.find(p => p.id === msg.senderId)?.name || 'Unknown',
            senderRole: msg.senderId === currentAdminId ? 'ADMIN' : selectedChatRoom.participants.find(p => p.id === msg.senderId)?.role || 'USER',
            isRead: true,
            type: 'text',
          })));
        } catch (error) {
          console.error('Failed to fetch messages:', error);
          toast.error('Failed to fetch messages');
        }
      }
    };

    loadMessages();
    
    // Auto-scroll when messages load
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }, [selectedChatRoom, currentAdminId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-12 w-12 animate-spin text-gray-600 mx-auto mb-4" />
        <p className="text-lg text-gray-600">Loading chat rooms...</p>
      </div>
    );
  }

  // Show error state if no chat rooms loaded and not loading
  if (chatRooms.length === 0 && !loading) {
    return (
      <div className="space-y-6">
        {/* Header Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Chat Rooms</h1>
              <p className="text-gray-600 mt-1">Direct messaging with users - respond to unresponded conversations</p>
            </div>
          </div>
        </div>

        {/* Error/Empty State */}
        <Card className="bg-white border-gray-200">
          <CardContent className="p-12 text-center">
            <MessageSquare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Chat Conversations</h3>
            <p className="text-gray-600 mb-4">
              There are no active conversations yet. When users send messages, they will appear here.
            </p>
            <Button
              onClick={() => window.location.reload()}
              variant="outline"
              className="border-gray-300"
            >
              Refresh Page
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Chat Rooms</h1>
            <p className="text-gray-600 mt-1">Direct messaging with users - respond to unresponded conversations</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-white border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gray-100">
                <MessageSquare className="h-5 w-5 text-gray-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{chatRooms.length}</div>
                <div className="text-sm text-gray-600">Total Chats</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-white border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{chatRooms.filter(r => r.type === 'direct').length}</div>
                <div className="text-sm text-gray-600">Direct Messages</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-white border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-100">
                <AlertCircle className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{chatRooms.filter(r => !r.hasAdminResponded).length}</div>
                <div className="text-sm text-gray-600">Unresponded</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
      </div>

      {/* Filters and Search */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search chats or participants..."
                value={searchTerm}
                onChange={handleSearch}
                className="pl-10 border-gray-300"
              />
            </div>
            
            <Select value={selectedFilter} onValueChange={(value) => {
              setSelectedFilter(value);
              filterChatRooms(searchTerm, value);
            }}>
              <SelectTrigger className="border-gray-300">
                <SelectValue placeholder="Filter chats" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Chats</SelectItem>
                <SelectItem value="responded">Responded</SelectItem>
                <SelectItem value="unresponded">Unresponded</SelectItem>
              </SelectContent>
            </Select>

          </div>
        </CardContent>
      </Card>

      {/* Chat Rooms List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat Rooms Sidebar */}
        <div className="lg:col-span-1">
          <Card className="bg-white border-gray-200">
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-gray-900">Chat Rooms</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-[500px] overflow-y-auto">
                <div className="space-y-1">
                  {filteredChatRooms.map((chatRoom) => (
                  <div
                    key={chatRoom._id}
                    className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                      selectedChatRoom?._id === chatRoom._id ? 'bg-gray-100' : ''
                    }`}
                    onClick={() => openChat(chatRoom)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative">
                        {chatRoom.type === 'direct' ? (
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={getImageUrl(chatRoom.participants.find(p => p.id !== currentAdminId)?.avatar)} />
                            <AvatarFallback className="bg-gray-200 text-gray-700">
                              {chatRoom.participants.find(p => p.id !== currentAdminId)?.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                        ) : (
                          <div className="relative">
                            <Avatar className="h-12 w-12">
                              <AvatarImage src={getImageUrl(chatRoom.participants[1]?.avatar)} />
                              <AvatarFallback className="bg-gray-200 text-gray-700">
                                {(getChatRoomDisplayName(chatRoom) || '?').charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-gray-300 border-2 border-white flex items-center justify-center">
                              <span className="text-xs font-medium text-gray-700">
                                {chatRoom.participants.length}
                              </span>
                            </div>
                          </div>
                        )}
                        {chatRoom.participants.find(p => p.id !== currentAdminId)?.isOnline && (
                          <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-green-500 rounded-full border-2 border-white"></div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-semibold text-gray-900 truncate">
                              {getChatRoomDisplayName(chatRoom)}
                            </h3>
                            {!chatRoom.hasAdminResponded && (
                              <Badge className="bg-orange-100 text-orange-800 border-orange-200 text-xs">
                                Unresponded
                              </Badge>
                            )}
                          </div>
                          <span className="text-xs text-gray-500">
                            {safeFormatTime(chatRoom.updatedAt)}
                          </span>
                        </div>
                        
                        {chatRoom.lastMessage && (
                          <div className="flex items-center justify-between mt-1">
                            <p className="text-sm text-gray-600 truncate">
                              {chatRoom.lastMessage.senderName}: {chatRoom.lastMessage.content}
                            </p>
                            {chatRoom.unreadCount > 0 && (
                              <Badge className="ml-2 bg-blue-500 text-white text-xs">
                                {chatRoom.unreadCount}
                              </Badge>
                            )}
                          </div>
                        )}
                        
                      </div>
                    </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chat Interface */}
        <div className="lg:col-span-2">
          {selectedChatRoom ? (
            <Card className="bg-white border-gray-200 h-[calc(100vh-400px)] min-h-[600px] flex flex-col">
              {/* Chat Header */}
              <CardHeader className="border-b border-gray-200 pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={getImageUrl(selectedChatRoom.participants.find(p => p.id !== currentAdminId)?.avatar)} />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {(getChatRoomDisplayName(selectedChatRoom) || '?').charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-lg">{getChatRoomDisplayName(selectedChatRoom)}</CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <span>Direct Message</span>
                        {selectedChatRoom.participants.find(p => p.id !== currentAdminId)?.isOnline && (
                          <>
                            <span className="text-xs">•</span>
                            <span className="text-green-600 text-xs font-medium">Online</span>
                          </>
                        )}
                      </CardDescription>
                    </div>
                  </div>
                  {!selectedChatRoom.hasAdminResponded && (
                    <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      Needs Response
                    </Badge>
                  )}
                </div>
              </CardHeader>

              {/* Messages */}
              <CardContent className="flex-1 p-0 flex flex-col">
                <ScrollArea className="flex-1 p-4">
                  {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center p-8">
                      <MessageSquare className="h-16 w-16 text-muted-foreground mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No messages yet</h3>
                      <p className="text-muted-foreground text-sm">
                        Start the conversation by sending a message below
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {messages.map((message) => {
                        const isCurrentUser = message.senderId === currentAdminId;
                        const participant = selectedChatRoom.participants.find(p => p.id === message.senderId);
                        
                        return (
                          <div
                            key={message._id}
                            className={`flex gap-3 ${isCurrentUser ? 'flex-row-reverse' : 'flex-row'}`}
                          >
                            <Avatar className="h-8 w-8 flex-shrink-0">
                              <AvatarImage src={getImageUrl(participant?.avatar)} />
                              <AvatarFallback className={isCurrentUser ? 'bg-primary text-primary-foreground' : 'bg-muted'}>
                                {(participant?.name || 'U').charAt(0)}
                              </AvatarFallback>
                            </Avatar>

                            <div className={`flex flex-col gap-1 max-w-[70%] ${isCurrentUser ? 'items-end' : 'items-start'}`}>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-medium text-muted-foreground">
                                  {isCurrentUser ? 'You' : participant?.name || 'User'}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {safeFormatTime(message.createdAt)}
                                </span>
                              </div>
                              <div
                                className={`rounded-lg px-4 py-2 ${
                                  isCurrentUser
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted'
                                }`}
                              >
                                <p className="text-sm whitespace-pre-wrap break-words">
                                  {message.content}
                                </p>
                              </div>
                              {isCurrentUser && (
                                <div className="flex items-center gap-1">
                                  {message.isRead ? (
                                    <CheckCheck className="h-3 w-3 text-primary" />
                                  ) : (
                                    <Check className="h-3 w-3 text-muted-foreground" />
                                  )}
                                  <span className="text-xs text-muted-foreground">
                                    {message.isRead ? 'Read' : 'Sent'}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </ScrollArea>

                <Separator />

                {/* Message Input */}
                <div className="p-4">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendMessage();
                    }}
                    className="flex gap-2"
                  >
                    <Input
                      placeholder="Type your message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      className="flex-1"
                    />
                    <Button 
                      type="submit" 
                      disabled={!newMessage.trim()}
                      size="icon"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                  <p className="text-xs text-muted-foreground mt-2">
                    Press Enter to send • {selectedChatRoom.hasAdminResponded ? 'Conversation active' : 'First response will mark as responded'}
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-white border-gray-200 h-[600px] flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Select a Chat</h3>
                <p className="text-gray-600">Choose a chat room to start messaging</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
