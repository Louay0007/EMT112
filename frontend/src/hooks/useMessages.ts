import { useState, useEffect } from 'react';
import { Message } from '../types/chat';
import chatService from '../services/chat.service';

export function useMessages(conversationId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadMessages = async () => {
      if (!conversationId) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const fetchedMessages = await chatService.getMessages(conversationId);
        setMessages(fetchedMessages);
      } catch (error) {
        console.error('Failed to load messages:', error);
        setMessages([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadMessages();
  }, [conversationId]);

  return { messages, isLoading };
}