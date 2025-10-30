import React from 'react';
import { useConversations } from '../../hooks/useConversations';
import { useNavigate } from 'react-router-dom';
import { Avatar, AvatarImage, AvatarFallback } from '../../components/ui/avatar';
import { Card } from '../../components/ui/card';
import { safeFormatDateTime } from '../../lib/dateUtils';

export const ConversationList = () => {
  const { data: conversations, isLoading } = useConversations();
  const navigate = useNavigate();

  if (isLoading) {
    return <div>Loading conversations...</div>;
  }

  return (
    <Card className="p-4">
      <h4 className="text-lg font-semibold mb-4">
        Conversations
      </h4>
      <div className="space-y-2">
        {conversations?.map((conversation) => (
          <div
            key={conversation._id}
            className="cursor-pointer hover:bg-gray-100 p-3 rounded-lg border"
            onClick={() => navigate(`/chat/${conversation._id}`)}
          >
            <div className="flex items-center space-x-4">
              <Avatar className="h-10 w-10">
                <AvatarImage src="/placeholder-user.jpg" alt="User" />
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium">
                  {conversation.participants[0] || 'Unknown User'}
                </div>
                <div className="text-sm text-gray-500">
                  {safeFormatDateTime(conversation.lastMessageAt)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};