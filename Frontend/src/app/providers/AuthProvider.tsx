import { useState, type ReactNode } from 'react';
import { authService } from '../../services/authService';
import { AuthContext, type RegisterStudentPayload } from '../../hooks/useAuth';
import type { User } from '../../types';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => authService.getCurrentUser());

  const login = async (email: string, password: string, portal: 'academic' | 'management') => {
    const result = authService.login(email, password, portal);
    if (result.success && result.user) {
      setUser(result.user);
      return { success: true, redirectTo: authService.getRedirectPath(result.user.role) };
    }
    return { success: false, error: result.error };
  };

  const registerStudent = async (payload: RegisterStudentPayload) => {
    const result = authService.registerStudent(payload);
    if (result.success && result.user) {
      setUser(result.user);
      return { success: true, redirectTo: authService.getRedirectPath(result.user.role) };
    }
    return { success: false, error: result.error };
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading: false, login, registerStudent, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
