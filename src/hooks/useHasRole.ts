
// src/hooks/useHasRole.ts
import { useAuth } from './useAuth';
import type { UserRole } from '../context/AuthContext.def';

export const useHasRole = (requiredRoles: UserRole[]): boolean => {
  const { state } = useAuth();

  if (!state.isAuthenticated || !state.user) {
    return false;
  }

  return requiredRoles.includes(state.user.role);
};
