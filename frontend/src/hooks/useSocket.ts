import { useEffect } from 'react';
import { socketManager, initializeSocket } from '../lib/socket';
import { getAuthToken } from '@/services/api';

function decodeJwt(token: string | null) {
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const payload = JSON.parse(atob(parts[1]));
    return payload;
  } catch (e) {
    return null;
  }
}

export const useSocket = () => {
  useEffect(() => {
    const token = getAuthToken();
    const payload = decodeJwt(token);
    const userId = payload?.sub || payload?.userId || null;
    const roles: string[] = payload?.roles || payload?.role ? (Array.isArray(payload.roles) ? payload.roles : [payload.role]) : [];

    if (userId) {
      // Initialize socket with user context (will set auth token internally)
      initializeSocket(userId, roles);
    }

    // Initialize the socket when the component mounts
    const socket = socketManager.getSocket();
    if (socket && !socket.connected) {
      socket.connect();
    }

    return () => {
      // Cleanup the socket when the component unmounts
      socketManager.cleanup();
    };
  }, []);

  return socketManager.getSocket();
};
