// src/context/AuthContext.tsx
import React, { useReducer, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { loginApi, registerApi, createEmployeeAccountApi, changePasswordApi, requestPasswordResetApi, resetPasswordApi } from '../api/auth';

import type { AuthState, AuthAction } from './AuthContext.def';

// Initial State
const initialAuthState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true, // Start as loading to check local storage/session
  error: null,
};

// Auth Reducer
const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'LOGIN_START':
      return { ...state, isLoading: true, error: null };
    case 'LOGIN_SUCCESS':
      return { ...state, user: action.payload, isAuthenticated: true, isLoading: false, error: null };
    case 'LOGIN_FAILURE':
      return { ...state, user: null, isAuthenticated: false, isLoading: false, error: action.payload };
    case 'LOGOUT':
      return { ...state, user: null, isAuthenticated: false, isLoading: false, error: null };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
};

// Auth Context
import { AuthContext } from './AuthContext.def';

// Auth Provider
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialAuthState);

  // Load user from storage on initial render
  useEffect(() => {
    const storedUser = localStorage.getItem('user') || sessionStorage.getItem('user');
    if (storedUser) {
      dispatch({ type: 'LOGIN_SUCCESS', payload: JSON.parse(storedUser) });
    } else {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const login = useCallback(async (email: string, password: string, rememberMe: boolean) => {
    dispatch({ type: 'LOGIN_START' });
    try {
      const user = await loginApi(email, password);
      if (rememberMe) {
        localStorage.setItem('user', JSON.stringify(user));
      } else {
        sessionStorage.setItem('user', JSON.stringify(user));
      }
      dispatch({ type: 'LOGIN_SUCCESS', payload: user });
    } catch (err) {
      dispatch({ type: 'LOGIN_FAILURE', payload: (err as Error).message });
    }
  }, []);

  const register = useCallback(async (email: string, password: string, firstName?: string, lastName?: string, phoneNumber?: string) => {
    dispatch({ type: 'LOGIN_START' }); // Use login start for loading state during registration
    try {
      const user = await registerApi(email, password, firstName, lastName, phoneNumber);
      // For simplicity, auto-login after registration
      localStorage.setItem('user', JSON.stringify(user));
      dispatch({ type: 'LOGIN_SUCCESS', payload: user });
    } catch (err) {
      dispatch({ type: 'LOGIN_FAILURE', payload: (err as Error).message });
    }
  }, []);

  const createEmployeeAccount = useCallback(async (email: string, password: string, role: 'employee' | 'manager' | 'barista' | 'roaster', firstName?: string, lastName?: string) => {
    try {
      const user = await createEmployeeAccountApi(email, password, role, firstName, lastName);
      return user;
    } catch (err) {
      throw new Error((err as Error).message);
    }
  }, []);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    if (!state.user) {
      throw new Error('User not authenticated');
    }
    try {
      const message = await changePasswordApi(state.user.email, currentPassword, newPassword);
      return message;
    } catch (err) {
      throw new Error((err as Error).message);
    }
  }, [state.user]);

  const logout = useCallback(() => {
    localStorage.removeItem('user');
    sessionStorage.removeItem('user');
    dispatch({ type: 'LOGOUT' });
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const message = await requestPasswordResetApi(email);
      dispatch({ type: 'SET_LOADING', payload: false });
      return message;
    } catch (err) {
      dispatch({ type: 'SET_LOADING', payload: false });
      dispatch({ type: 'SET_ERROR', payload: (err as Error).message });
      throw err;
    }
  }, []);

  const resetPassword = useCallback(async (email: string, token: string, newPassword: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const message = await resetPasswordApi(email, token, newPassword);
      dispatch({ type: 'SET_LOADING', payload: false });
      return message;
    } catch (err) {
      dispatch({ type: 'SET_LOADING', payload: false });
      dispatch({ type: 'SET_ERROR', payload: (err as Error).message });
      throw err;
    }
  }, []);

  return (
    <AuthContext.Provider value={{ state, dispatch, login, register, createEmployeeAccount, changePassword, logout, requestPasswordReset, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
};