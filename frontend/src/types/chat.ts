export interface Conversation {
  _id: string;
  members: string[];
  createdAt: string;
  updatedAt: string;
  requestId?: string; // Optional: Link to the chat request that initiated this conversation
  type?: string;
  hasAdminResponded?: boolean;
  lastAdminResponseAt?: string;
}

export interface Message {
  _id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage extends Message {
  senderName: string;
  senderRole: 'ADMIN' | 'ORGANIZER' | 'SPEAKER' | 'USER';
  senderAvatar?: string;
  type: 'text' | 'image' | 'file' | 'system';
  isRead: boolean;
  isEdited?: boolean;
  timestamp?: string; // Added timestamp property
  attachments?: string[];
}

export interface ChatRequest {
  _id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  initialMessage: string;
  status: 'pending' | 'assigned' | 'closed';
  assignedTo?: string; // Admin ID
  assignedToName?: string; // Admin Name
  conversationId?: string; // Link to the conversation once assigned
  createdAt: string;
  updatedAt: string;
}

export interface SendMessageDto {
  content: string;
  recipientId: string;
  timestamp: string;
  isRead: boolean;
}

export interface CreateConversationDto {
  members: string[];
}

export interface GetMessagesDto {
  limit?: number;
  offset?: number;
}
