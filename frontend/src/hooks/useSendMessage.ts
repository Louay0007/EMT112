import { useState } from 'react';
import chatService from '@/services/chat.service';

export const useSendMessage = (conversationId?: string) => {
  const [isPending, setIsPending] = useState(false);

  const sendMessage = async (content: string) => {
    if (!conversationId) {
      throw new Error('Conversation ID is required to send a message');
    }

    setIsPending(true);
    try {
      console.log('Sending message to conversation:', conversationId, content);
      const response = await chatService.sendMessage({
        conversationId,
        senderId: '', // Will be set by backend from JWT
        content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        type: 'text'
      });
      console.log('Message sent successfully:', response);
      return response;
    } catch (error) {
      console.error('Failed to send message:', error);
      throw error;
    } finally {
      setIsPending(false);
    }
  };

  return { sendMessage, isPending };
};