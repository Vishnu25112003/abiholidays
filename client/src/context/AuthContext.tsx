import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { createContext, useContext, type ReactNode } from 'react';
import { auth } from '@/api/admin';
import type { Admin } from '@/types';

type AuthState = {
  admin: Admin | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<Admin>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);
const ME_KEY = ['admin', 'me'];

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const me = useQuery({
    queryKey: ME_KEY,
    queryFn: async () => {
      try {
        return await auth.me();
      } catch (err) {
        if (err instanceof AxiosError && err.response?.status === 401) return null;
        throw err;
      }
    },
    staleTime: 5 * 60_000,
    retry: false,
  });

  const loginMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => auth.login(email, password),
    onSuccess: (admin) => queryClient.setQueryData(ME_KEY, admin),
  });

  const value: AuthState = {
    admin: me.data ?? null,
    isLoading: me.isLoading,
    login: (email, password) => loginMutation.mutateAsync({ email, password }),
    logout: async () => {
      await auth.logout().catch(() => {});
      queryClient.setQueryData(ME_KEY, null);
      queryClient.removeQueries({ predicate: (q) => q.queryKey[0] === 'admin' && q.queryKey[1] !== 'me' });
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
