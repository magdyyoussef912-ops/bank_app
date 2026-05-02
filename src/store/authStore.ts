import { create } from 'zustand';
import { IUser } from '@/types';

interface AuthState {
  accessToken: string | null;
  user: IUser | null;
  setAccessToken: (token: string) => void;
  setUser: (user: IUser) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,
  user: null,
  setAccessToken: (token) => set({ accessToken: token }),
  setUser: (user) => set({ user }),
  logout: () => {
    set({ accessToken: null, user: null });
    localStorage.removeItem('refresh_token');
  },
  isAuthenticated: () => !!get().accessToken,
}));
