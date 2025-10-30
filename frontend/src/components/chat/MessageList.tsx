import React, { useEffect, useRef } from 'react';
import { useMessages } from '../../hooks/useMessages';
import { useAuthStatus } from '../../hooks/useAuthStatus';
import { Message } from '../../types/chat';
import { Avatar, AvatarImage, AvatarFallback } from '../../components/ui/avatar';
import { Card } from '../../components/ui/card';
import { safeFormatDateTime } from '../../lib/dateUtils';

interface MessageListProps {
  conversationId: string;
}

export const MessageList: React.FC<MessageListProps> = ({ conversationId }) => {
  const { messages, isLoading } = useMessages(conversationId);
  const { user } = useAuthStatus();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (isLoading) {
    return <div>Loading messages...</div>;
  }

  return (
    <Card className="flex-1 overflow-y-auto p-4">
      <div className="flex flex-col space-y-4">
        {messages?.map((message) => (
          <div
            key={message._id}
            className={`flex ${
              message.senderId === user?.id ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`flex max-w-[70%] space-x-2 ${
                message.senderId === user?.id ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              <Avatar className="h-8 w-8">
                <AvatarImage src="/placeholder-user.jpg" alt="User" />
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
              <div>
                <div
                  className={`rounded-lg p-3 ${
                    message.senderId === user?.id
                      ? 'bg-primary text-white'
                      : 'bg-gray-100'
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {safeFormatDateTime(message.createdAt)}
                </p>
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
    </Card>
  );
};