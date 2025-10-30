import { api } from './api';
import { 
  Conversation, 
  Message, 
  CreateConversationDto, 
  GetMessagesDto, 
  ChatRequest 
} from '../types/chat';

export const chatService = {
  // ============================================================================
  // CONVERSATIONS
  // ============================================================================
  
  async getConversations(): Promise<Conversation[]> {
    try {
      // Try multiple possible endpoints for getting conversations
      const endpoints = [
        '/chat/conversations',
        '/admin/chat/conversations',
        '/chat/admin/conversations'
      ];

      let lastError: any = null;

      for (const endpoint of endpoints) {
        try {
          const response = await api.get<Conversation[]>(endpoint);
          console.log(`[chatService.getConversations] Success using endpoint: ${endpoint}`);
          return response.data || [];
        } catch (err: any) {
          lastError = err;
          console.warn(`[chatService.getConversations] Failed with endpoint ${endpoint}:`, err.message);
          // Continue to next endpoint
        }
      }

      // If all endpoints failed, throw the last error
      console.error('[chatService.getConversations] All endpoints failed:', lastError);
      throw lastError || new Error('Failed to fetch conversations');
    } catch (error) {
      console.error('[chatService.getConversations] Error:', error);
      throw error;
    }
  },

  async getUserConversations(userId: string): Promise<Conversation[]> {
    try {
      const response = await api.get<Conversation[]>(`/chat/conversations/${userId}`);
      return response.data;
    } catch (error) {
      console.error(`[chatService.getUserConversations] Error for user ${userId}:`, error);
      throw error;
    }
  },

  async getConversation(id: string): Promise<Conversation> {
    try {
      const response = await api.get<Conversation>(`/chat/conversations/${id}`);
      return response.data;
    } catch (error) {
      console.error(`[chatService.getConversation] Error fetching conversation ${id}:`, error);
      throw error;
    }
  },

  async createConversation(data: CreateConversationDto): Promise<Conversation> {
    try {
      const response = await api.post<Conversation>('/chat/conversations', data);
      return response.data;
    } catch (error) {
      console.error('[chatService.createConversation] Error:', error);
      throw error;
    }
  },

  async archiveConversation(id: string): Promise<void> {
    try {
      await api.post(`/chat/conversations/${id}/archive`);
    } catch (error) {
      console.error(`[chatService.archiveConversation] Error archiving conversation ${id}:`, error);
      throw error;
    }
  },

  // ============================================================================
  // MESSAGES
  // ============================================================================

  async getMessages(conversationId: string, params?: GetMessagesDto): Promise<Message[]> {
    try {
      const response = await api.get<Message[]>(
        `/chat/messages/${conversationId}`, 
        { params }
      );
      return response.data;
    } catch (error) {
      console.error(`[chatService.getMessages] Error fetching messages for conversation ${conversationId}:`, error);
      throw error;
    }
  },

  async sendMessage(data: {
    conversationId: string;
    senderId: string;
    content: string;
    createdAt?: string;
    updatedAt?: string;
    type?: string;
  }): Promise<Message> {
    try {
      // Prepare message payload
      const messagePayload = {
        conversationId: data.conversationId,
        senderId: data.senderId,
        content: data.content,
        type: data.type || 'text',
        createdAt: data.createdAt || new Date().toISOString(),
        updatedAt: data.updatedAt || new Date().toISOString(),
      };

      // Try multiple endpoint patterns that servers commonly use
      const endpoints = [
        `/chat/conversations/${data.conversationId}/messages`,
        `/chat/messages/${data.conversationId}`,
      ];

      let lastError: any = null;

      for (const endpoint of endpoints) {
        try {
          const response = await api.post<Message>(endpoint, messagePayload);
          console.log(`[chatService.sendMessage] Success using endpoint: ${endpoint}`);
          return response.data;
        } catch (err: any) {
          lastError = err;
          console.warn(`[chatService.sendMessage] Failed with endpoint ${endpoint}:`, err.message);
          // Continue to next endpoint
        }
      }

      // If all attempts failed, throw detailed error
      const errorMessage = `Failed to send message. Tried endpoints: ${endpoints.join(', ')}. Last error: ${lastError?.message || 'Unknown error'}`;
      console.error('[chatService.sendMessage]', errorMessage);
      throw new Error(errorMessage);
    } catch (error) {
      console.error('[chatService.sendMessage] Error:', error);
      throw error;
    }
  },

  async getUnreadCount(conversationId: string): Promise<{ count: number }> {
    try {
      const response = await api.get<{ count: number }>(
        `/chat/conversations/${conversationId}/unread`
      );
      return response.data;
    } catch (error) {
      console.error(`[chatService.getUnreadCount] Error for conversation ${conversationId}:`, error);
      throw error;
    }
  },

  // ============================================================================
  // DIRECT MESSAGING TO ADMIN (User Side)
  // ============================================================================

  async sendToAdmin(message: string): Promise<{ conversationId: string; message: any }> {
    try {
      const response = await api.post('/chat/send-to-admin', { message });
      return response.data;
    } catch (error) {
      console.error('[chatService.sendToAdmin] Error:', error);
      throw error;
    }
  },

  // LEGACY: Keep for backwards compatibility
  async requestAdminChat(message: string): Promise<any> {
    console.warn('requestAdminChat is deprecated, use sendToAdmin instead');
    return this.sendToAdmin(message);
  },

  // ============================================================================
  // CHAT REQUESTS (Admin Side)
  // ============================================================================

  async getPendingChatRequests(): Promise<ChatRequest[]> {
    try {
      const response = await api.get<ChatRequest[]>('/chat/requests/pending');
      return response.data;
    } catch (error) {
      console.error('[chatService.getPendingChatRequests] Error:', error);
      throw error;
    }
  },

  async assignChatRequest(requestId: string, adminId: string): Promise<ChatRequest> {
    try {
      const endpoints = [
        `/chat/requests/${requestId}/assign`,
        `/chat/requests/${requestId}/accept`,
        `/chat/admin/requests/${requestId}/assign`,
      ];

      let lastError: any = null;

      for (const endpoint of endpoints) {
        try {
          const response = await api.post<ChatRequest>(endpoint, { adminId });
          console.log(`[chatService.assignChatRequest] Success using endpoint: ${endpoint}`);
          return response.data;
        } catch (err: any) {
          lastError = err;
          console.warn(`[chatService.assignChatRequest] Failed with endpoint ${endpoint}:`, err.message);
          // Continue to next endpoint
        }
      }

      // If all attempts failed
      const errorMessage = `Failed to assign chat request ${requestId}. Tried endpoints: ${endpoints.join(', ')}. Last error: ${lastError?.message || 'Unknown error'}`;
      console.error('[chatService.assignChatRequest]', errorMessage);
      throw new Error(errorMessage);
    } catch (error) {
      console.error('[chatService.assignChatRequest] Error:', error);
      throw error;
    }
  },

  async closeChatRequest(requestId: string): Promise<ChatRequest> {
    try {
      const response = await api.post<ChatRequest>(`/chat/requests/${requestId}/close`);
      return response.data;
    } catch (error) {
      console.error(`[chatService.closeChatRequest] Error closing request ${requestId}:`, error);
      throw error;
    }
  },

  // ============================================================================
  // USERS
  // ============================================================================

  async getUser(userId: string): Promise<{
    _id: string;
    name: string;
    email: string;
    avatar?: string;
  } | null> {
    try {
      const response = await api.get(`/chat/users/${userId}`);
      return response.data || null;
    } catch (error) {
      console.error(`[chatService.getUser] Error fetching user ${userId}:`, error);
      // Return null instead of throwing to allow graceful degradation
      return null;
    }
  },

  // ============================================================================
  // ORGANIZER TO ADMIN CHAT
  // ============================================================================

  async organizerSendToAdmin(message: string): Promise<{ conversationId: string; message: any }> {
    try {
      const response = await api.post('/chat/organizer/send-to-admin', { message });
      console.log('[chatService.organizerSendToAdmin] Success:', response.data);
      return response.data;
    } catch (error) {
      console.error('[chatService.organizerSendToAdmin] Error:', error);
      throw error;
    }
  },

  async getOrganizerConversations(): Promise<Conversation[]> {
    try {
      const response = await api.get<Conversation[]>('/chat/organizer/conversations');
      console.log('[chatService.getOrganizerConversations] Success:', response.data);
      return response.data || [];
    } catch (error) {
      console.error('[chatService.getOrganizerConversations] Error:', error);
      throw error;
    }
  },
};

export default chatService;
