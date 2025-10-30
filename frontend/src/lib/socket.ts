import { io, Socket } from 'socket.io-client';
import { getAuthToken } from '@/services/api';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

class SocketManager {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectTimer: number | null = null;
  private initialized = false;

  private createSocket() {
    if (this.socket) {
      this.cleanup();
    }

    this.socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: false,
      reconnection: false, // We'll handle reconnection manually
      timeout: 20000
    });

    return this.socket;
  }

  initialize(userId: string, roles: string[]) {
    if (!userId) {
      console.error('Cannot initialize socket without userId');
      return;
    }

    const token = getAuthToken();
    if (!token) {
      console.error('Cannot initialize socket without auth token');
      return;
    }

    if (!this.socket) {
      this.socket = this.createSocket();
    }

    // Reset connection state
    this.reconnectAttempts = 0;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    // Set up connection parameters
    this.socket.auth = { token };

    if (!this.initialized) {
      this.setupListeners();
      this.initialized = true;
    }

    if (!this.socket.connected) {
      console.log('Initializing socket connection...');
      this.socket.connect();
    }
  }

  private setupListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Connected to socket server');
      this.reconnectAttempts = 0;
      if (this.reconnectTimer) {
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = null;
      }
    });

    this.socket.on('connection_established', (data) => {
      console.log('Socket connection established with data:', data);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Disconnected from socket server:', reason);
      
      if ((reason === 'io server disconnect' || reason === 'transport close') 
          && this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++;
        const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 10000);
        
        this.reconnectTimer = window.setTimeout(() => {
          console.log(`Reconnect attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
          if (this.socket) {
            this.socket.connect();
          }
        }, delay) as unknown as number;
      }
    });

    this.socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message);
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
      if (error.message === 'Authentication failed' || error.message === 'Invalid token') {
        this.cleanup();
      }
    });
  }

  cleanup() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    
    if (this.socket) {
      this.socket.removeAllListeners();
      if (this.socket.connected) {
        this.socket.disconnect();
      }
      this.socket = null;
    }
    
    this.initialized = false;
    this.reconnectAttempts = 0;
  }

  // Getter for the socket instance
  getSocket() {
    return this.socket;
  }
}

export const socketManager = new SocketManager();

// Export these for compatibility with existing code
export const initializeSocket = (userId: string, roles: string[]) => {
  socketManager.initialize(userId, roles);
};

export const cleanupSocket = () => {
  socketManager.cleanup();
};
