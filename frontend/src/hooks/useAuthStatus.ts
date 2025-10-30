import { useState, useEffect } from 'react';
import { getAuthToken } from '@/services/api';

interface AuthStatus {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: any | null;
}

export function useAuthStatus(): AuthStatus {
  const [authStatus, setAuthStatus] = useState<AuthStatus>({
    isAuthenticated: false,
    isLoading: true,
    user: null,
  });

  useEffect(() => {
    const checkAuthStatus = () => {
      try {
        const token = getAuthToken();
        if (token) {
          // Parse JWT token to get user info
          const payload = JSON.parse(atob(token.split('.')[1]));
          setAuthStatus({
            isAuthenticated: true,
            isLoading: false,
            user: {
              id: payload.id,
              email: payload.email,
              name: payload.name,
              role: payload.role,
            },
          });
        } else {
          setAuthStatus({
            isAuthenticated: false,
            isLoading: false,
            user: null,
          });
        }
      } catch (error) {
        console.error('Error checking auth status:', error);
        setAuthStatus({
          isAuthenticated: false,
          isLoading: false,
          user: null,
        });
      }
    };

    checkAuthStatus();
  }, []);

  return authStatus;
}
