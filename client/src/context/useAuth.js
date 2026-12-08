import { useContext } from 'react';
import { AuthContext } from './auth-context.js';

// const { user, loading, isAuthenticated, login, register, logout } = useAuth();
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>');
  return value;
}
