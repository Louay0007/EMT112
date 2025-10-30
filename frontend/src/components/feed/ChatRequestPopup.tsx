
import { useEffect, useState, useRef } from "react";
import { MessageSquare, X, Send, Loader2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/use-toast";
import { useSocket } from "@/hooks/useSocket";
import { useMessages } from "@/hooks/useMessages";
import { useSendMessage } from "@/hooks/useSendMessage";
import { safeFormatDateTime } from "@/lib/dateUtils";
import chatService from "@/services/chat.service";

interface ChatRequestPopupProps {
  recipientId: string;
  recipientName: string;
}

export function ChatRequestPopup({
  recipientId,
  recipientName,
}: ChatRequestPopupProps) {
  const [message, setMessage] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [requestSent, setRequestSent] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [sentMessage, setSentMessage] = useState<string>("");
  const [hasActiveRequest, setHasActiveRequest] = useState(false);
  const socket = useSocket();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { messages, isLoading: messagesLoading } = useMessages(conversationId || "");
  const { sendMessage: sendConversationMessage, isPending: messageSending } = useSendMessage(conversationId || undefined);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    setIsLoggedIn(!!token);

    // Extract user ID from JWT token
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userId = payload?.sub || payload?.userId || payload?.id || payload?._id;
        if (userId) {
          setCurrentUserId(userId);
          checkExistingConversation(userId);
        }
      } catch (error) {
        console.error('Error parsing JWT token:', error);
      }
    }
  }, []);

  const checkExistingConversation = async (userId: string) => {
    try {
      // Check if user has existing conversations
      const conversations = await chatService.getUserConversations(userId);
      const userConversation = conversations.find((conv: any) =>
        conv.members?.includes(userId)
      );

      if (userConversation) {
        setConversationId(userConversation._id);
        setHasActiveRequest(true);
        // Join the conversation room for real-time updates
        if (socket) {
          socket.emit('join', `conversation:${userConversation._id}`);
        }
        return;
      }

      // If no conversation, check for pending requests
      // Note: getPendingChatRequests is admin-only, so we can't use it here
      // We'll rely on the chat request flow to handle this
    } catch (error) {
      console.error('Error checking existing conversation:', error);
    }
  };

  // Listen for chat request acceptance
  useEffect(() => {
    if (!socket || !isOpen) return;

    const handleChatRequestAccepted = (data: { conversationId: string }) => {
      console.log('Chat request accepted:', data);
      setConversationId(data.conversationId);

      // Join the conversation room for real-time messages
      socket.emit('join', `conversation:${data.conversationId}`);

      toast({
        title: "Chat request accepted!",
        description: "You can now chat with the admin.",
      });
    };

    const handleNewMessage = (newMessage: any) => {
      console.log('New message received:', newMessage);
      // The useMessages hook will automatically refetch messages
    };

    socket.on('user:chatRequestAccepted', handleChatRequestAccepted);
    socket.on('message', handleNewMessage);

    return () => {
      socket.off('user:chatRequestAccepted', handleChatRequestAccepted);
      socket.off('message', handleNewMessage);
    };
  }, [socket, isOpen]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendRequest = async () => {
    if (!message.trim()) {
      toast({
        title: "Message cannot be empty",
        description: "Please type a message before sending.",
        variant: "destructive",
      });
      return;
    }

    const messageToSend = message.trim();
    setIsPending(true);
    try {
      const result = await chatService.sendToAdmin(messageToSend);
      console.log('Message sent to admin:', result);

      // Set the conversation ID immediately
      setConversationId(result.conversationId);
      setSentMessage(messageToSend);
      setMessage("");
      setRequestSent(true);
      setHasActiveRequest(true);

      // Join the conversation room for real-time updates
      if (socket) {
        socket.emit('join', `conversation:${result.conversationId}`);
      }

      toast({
        title: "Message sent!",
        description: "Your message has been sent to Admin. You can continue chatting.",
      });
    } catch (error) {
      toast({
        title: "Failed to send message",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsPending(false);
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim() || !conversationId) return;

    try {
      await sendConversationMessage(message);
      setMessage("");
    } catch (error) {
      toast({
        title: "Failed to send message",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!isOpen && (
        <Button
          variant="default"
          size="icon"
          className="rounded-full h-12 w-12 shadow-lg bg-blue-600 hover:bg-blue-700 text-white"
          onClick={() => setIsOpen(true)}
        >
          <MessageSquare className="h-6 w-6" />
        </Button>
      )}

      {isOpen && (
        <Card className="w-80 sm:w-96 rounded-lg shadow-2xl flex flex-col h-[32rem] max-h-[80vh] border border-gray-200 bg-white animate-in slide-in-from-bottom-10 duration-300 ease-out overflow-hidden">
          {/* Header */}
          <div className="flex justify-between items-center px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white border-b border-blue-800">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              <h3 className="text-lg font-semibold">Chat with {recipientName}</h3>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full h-8 w-8 text-white hover:bg-white/20 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto bg-gray-50 space-y-3">
            {!isLoggedIn ? (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                  <MessageSquare className="h-8 w-8 text-blue-600" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">Login Required</h4>
                  <p className="text-sm text-gray-600 mt-1">Please log in to send a chat request.</p>
                </div>
              </div>
            ) : hasActiveRequest && conversationId ? (
              // User has an active conversation
              <div className="flex flex-col space-y-3">
                {messagesLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Loading messages...</p>
                    </div>
                  </div>
                ) : messages && messages.length > 0 ? (
                  messages.map((msg: any) => {
                    const isCurrentUser = msg.senderId === currentUserId;
                    return (
                      <div key={msg._id} className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'} mb-4`}>
                        <div className={`flex items-end gap-2 max-w-[85%] ${isCurrentUser ? 'flex-row-reverse' : 'flex-row'}`}>
                          <Avatar className="h-8 w-8 flex-shrink-0">
                            <AvatarImage src={msg.sender?.avatar} />
                            <AvatarFallback className={`text-white text-xs ${isCurrentUser ? 'bg-blue-600' : 'bg-gray-600'}`}>
                              {msg.sender?.name?.charAt(0) || "U"}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <div className={`rounded-2xl px-4 py-2 ${
                              isCurrentUser 
                                ? 'bg-blue-600 text-white rounded-br-sm' 
                                : 'bg-white text-gray-900 border border-gray-200 rounded-bl-sm'
                            }`}>
                              <p className="text-sm break-words whitespace-pre-wrap">{msg.content}</p>
                            </div>
                            <p className={`text-xs text-gray-500 mt-1 px-1 ${
                              isCurrentUser ? 'text-right' : 'text-left'
                            }`}>
                              {safeFormatDateTime(msg.createdAt)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="flex items-center justify-center h-full text-center">
                    <div>
                      <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center mx-auto mb-3">
                        <MessageSquare className="h-8 w-8 text-gray-400" />
                      </div>
                      <p className="text-sm text-gray-600">No messages yet</p>
                      <p className="text-xs text-gray-500 mt-1">Start the conversation!</p>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            ) : hasActiveRequest && requestSent && !conversationId ? (
              // User has a pending request
              <div className="flex items-center justify-center h-full">
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mx-auto">
                    <Loader2 className="h-8 w-8 animate-spin text-yellow-600" />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900">Request Sent</h4>
                    <p className="text-sm text-gray-600 mt-1">Waiting for {recipientName} to accept...</p>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-200 p-4 bg-white">
            {conversationId ? (
              <div className="flex items-end gap-2">
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Type your message..."
                  className="flex-1 resize-none min-h-[44px] max-h-[120px] rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  disabled={!isLoggedIn}
                  rows={1}
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={messageSending || !message.trim()}
                  className="h-11 w-11 rounded-lg bg-blue-600 hover:bg-blue-700 flex-shrink-0"
                  size="icon"
                >
                  {messageSending ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Send className="h-5 w-5" />
                  )}
                </Button>
              </div>
            ) : (
              <div className="flex items-end gap-2">
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendRequest();
                    }
                  }}
                  placeholder="Type your message to start chat..."
                  className="flex-1 resize-none min-h-[44px] max-h-[120px] rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  disabled={!isLoggedIn}
                  rows={1}
                />
                <Button
                  onClick={handleSendRequest}
                  disabled={isPending || !isLoggedIn || !message.trim()}
                  className="h-11 w-11 rounded-lg bg-blue-600 hover:bg-blue-700 flex-shrink-0"
                  size="icon"
                >
                  {isPending ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Send className="h-5 w-5" />
                  )}
                </Button>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}