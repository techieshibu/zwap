import { create } from 'zustand';
import { User, useGetMe, login, register, LoginRequest, RegisterRequest } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

interface AuthState {
  token: string | null;
  setToken: (token: string | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('campus_bazaar_token'),
  setToken: (token) => {
    if (token) {
      localStorage.setItem('campus_bazaar_token', token);
    } else {
      localStorage.removeItem('campus_bazaar_token');
    }
    set({ token });
  },
  logout: () => {
    localStorage.removeItem('campus_bazaar_token');
    set({ token: null });
    window.location.href = '/login';
  },
}));

export function useAuth() {
  const { token, setToken, logout } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: user, isLoading, isError } = useGetMe({
    query: {
      enabled: !!token,
      retry: false,
    }
  });

  // Handle unauthorized resets
  useEffect(() => {
    if (isError) {
      logout();
    }
  }, [isError, logout]);

  const loginMutation = async (data: LoginRequest) => {
    const res = await login(data);
    setToken(res.token);
    queryClient.setQueryData(['/api/auth/me'], res.user);
    return res;
  };

  const registerMutation = async (data: RegisterRequest) => {
    const res = await register(data);
    setToken(res.token);
    queryClient.setQueryData(['/api/auth/me'], res.user);
    return res;
  };

  return {
    user: user as User | undefined,
    isLoading: isLoading && !!token,
    isAuthenticated: !!user,
    login: loginMutation,
    register: registerMutation,
    logout,
  };
}
