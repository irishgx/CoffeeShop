import { createContext } from 'react';
import type { Dispatch } from 'react';

// Define User and Role types
export type UserRole = 'customer' | 'employee' | 'owner' | 'guest' | 'manager' | 'barista' | 'roaster';

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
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
  login: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  register: (email: string, password: string, firstName?: string, lastName?: string, phoneNumber?: string) => Promise<void>;
  createEmployeeAccount: (email: string, password: string, role: 'employee' | 'manager' | 'barista' | 'roaster', firstName?: string, lastName?: string) => Promise<User>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<string>;
  logout: () => void;
  requestPasswordReset: (email: string) => Promise<string>;
  resetPassword: (email: string, token: string, newPassword: string) => Promise<string>;
  dispatch: Dispatch<AuthAction>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
