import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Send, 
  MessageCircle, 
  AlertCircle,
  CheckCircle2,
  Loader2,
  User,
  Shield
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import chatService from "@/services/chat.service";
import { getAuthToken } from "@/services/api";
import { toast } from "sonner";
import { io, Socket } from 'socket.io-client';

// Helper function to parse JWT and get user info
function parseJwt(token: string): any {
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

// Get current user info from token
function getCurrentUser() {
  const token = getAuthToken();
  if (!token) return null;
  const payload = parseJwt(token);
  return {
    id: payload?.userId || payload?.sub || payload?.id,
    name: payload?.name || 'Organizer',
    role: payload?.role || 'ORGANIZER'
  };
}

interface Message {
  _id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
}

interface Conversation {
  _id: string;
  members: string[];
  type: string;
  hasAdminResponded: boolean;
  lastAdminResponseAt?: string;
  messages?: Message[];
  otherUser?: {
    _id: string;
    name: string;
    email: string;
    avatar?: string;
  };
}

export default function OrganizerChat() {
  const [messageInput, setMessageInput] = useState('');
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const currentUser = getCurrentUser();

  // Initialize WebSocket connection
  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;

    const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    const socketUrl = baseURL.replace(/^http/, 'ws');

    const newSocket = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    newSocket.on('connect', () => {
      console.log('WebSocket connected');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
    });

    newSocket.on('connection_established', (data) => {
      console.log('Connection established:', data);
    });

    // Listen for new messages
    newSocket.on('message', (message: Message) => {
      console.log('New message received:', message);
      queryClient.invalidateQueries({ queryKey: ['organizerConversations'] });
      queryClient.invalidateQueries({ queryKey: ['messages', message.conversationId] });
    });

    // Listen for admin responses
    newSocket.on('admin:responseToOrganizer', (data) => {
      console.log('Admin responded:', data);
      toast.success('Admin has responded to your message!');
      queryClient.invalidateQueries({ queryKey: ['organizerConversations'] });
      queryClient.invalidateQueries({ queryKey: ['messages', data.conversationId] });
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [queryClient]);

  // Fetch organizer conversations
  const { data: conversations = [], isLoading: conversationsLoading } = useQuery({
    queryKey: ['organizerConversations'],
    queryFn: () => chatService.getOrganizerConversations(),
    refetchInterval: 10000, // Refetch every 10 seconds
  });

  // Get the active conversation (should only be one organizer-admin conversation)
  const activeConversation = conversations.find(conv => conv.type === 'organizer_admin');

  // Fetch messages for the active conversation
  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ['messages', activeConversation?._id],
    queryFn: () => activeConversation ? chatService.getMessages(activeConversation._id) : Promise.resolve([]),
    enabled: !!activeConversation,
    refetchInterval: 5000, // Refetch every 5 seconds
  });

  // Send first message mutation (creates conversation)
  const sendFirstMessageMutation = useMutation({
    mutationFn: (message: string) => chatService.organizerSendToAdmin(message),
    onSuccess: (data) => {
      setCurrentConversationId(data.conversationId);
      queryClient.invalidateQueries({ queryKey: ['organizerConversations'] });
      toast.success('Message sent to admin!');
      setMessageInput('');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to send message');
    },
  });

  // Send message mutation (for existing conversation)
  const sendMessageMutation = useMutation({
    mutationFn: (data: { conversationId: string; senderId: string; content: string }) =>
      chatService.sendMessage(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', activeConversation?._id] });
      queryClient.invalidateQueries({ queryKey: ['organizerConversations'] });
      setMessageInput('');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to send message');
    },
  });

  // Handle sending a message
  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    if (!currentUser?.id) {
      toast.error('User not authenticated');
      return;
    }

    if (activeConversation) {
      // Send message to existing conversation
      sendMessageMutation.mutate({
        conversationId: activeConversation._id,
        senderId: currentUser.id,
        content: messageInput.trim(),
      });
    } else {
      // Send first message (creates conversation)
      sendFirstMessageMutation.mutate(messageInput.trim());
    }
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Format timestamp
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const isLoading = conversationsLoading || messagesLoading;
  const isSending = sendFirstMessageMutation.isPending || sendMessageMutation.isPending;

  return (
    <div className="container mx-auto p-6 max-w-5xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <MessageCircle className="h-8 w-8" />
          Support Chat
        </h1>
        <p className="text-muted-foreground mt-2">
          Contact the admin team for help with your events and questions
        </p>
      </div>

      <Card className="h-[calc(100vh-250px)] flex flex-col">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Admin Support Team
              </CardTitle>
              <CardDescription>
                {activeConversation?.hasAdminResponded 
                  ? 'Admin has responded to your message'
                  : 'Send a message to get help from the admin team'}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {isConnected ? (
                <Badge variant="outline" className="gap-1">
                  <CheckCircle2 className="h-3 w-3 text-green-500" />
                  Connected
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-1">
                  <AlertCircle className="h-3 w-3 text-yellow-500" />
                  Connecting...
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 p-0 flex flex-col">
          {/* Messages Area */}
          <ScrollArea className="flex-1 p-4">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-8">
                <MessageCircle className="h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No messages yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start a conversation with the admin team
                </p>
                <p className="text-sm text-muted-foreground max-w-md">
                  Send your first message below and an admin will respond as soon as possible.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((message) => {
                  const isCurrentUser = message.senderId === currentUser?.id;
                  
                  return (
                    <div
                      key={message._id}
                      className={`flex gap-3 ${isCurrentUser ? 'flex-row-reverse' : 'flex-row'}`}
                    >
                      <Avatar className="h-8 w-8">
                        {isCurrentUser ? (
                          <>
                            <AvatarFallback>
                              <User className="h-4 w-4" />
                            </AvatarFallback>
                          </>
                        ) : (
                          <>
                            <AvatarFallback className="bg-primary text-primary-foreground">
                              <Shield className="h-4 w-4" />
                            </AvatarFallback>
                          </>
                        )}
                      </Avatar>

                      <div className={`flex flex-col gap-1 max-w-[70%] ${isCurrentUser ? 'items-end' : 'items-start'}`}>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium">
                            {isCurrentUser ? 'You' : 'Admin'}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatTime(message.createdAt)}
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
                handleSendMessage();
              }}
              className="flex gap-2"
            >
              <Input
                placeholder="Type your message..."
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                disabled={isSending}
                className="flex-1"
              />
              <Button 
                type="submit" 
                disabled={!messageInput.trim() || isSending}
                size="icon"
              >
                {isSending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </form>
            <p className="text-xs text-muted-foreground mt-2">
              Press Enter to send • Your messages are sent directly to the admin team
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
