import { createContext } from 'react';
import type { Dispatch } from 'react';

// Define User and Role types
export type UserRole = 'customer' | 'employee' | 'owner' | 'guest' | 'manager' | 'barista' | 'casual';

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
}

// Define AuthState
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Define AuthActions
export type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: User }
  | { type: 'LOGIN_FAILURE'; payload: string }
  | { type: 'LOGOUT' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

export interface AuthContextType {
  state: AuthState;
  login: (username: string, password: string, rememberMe: boolean) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  requestPasswordReset: (email: string) => Promise<string>;
  resetPassword: (email: string, token: string, newPassword: string) => Promise<string>;
  dispatch: Dispatch<AuthAction>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
