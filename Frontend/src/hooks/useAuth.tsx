import { createContext, useContext, useState, type ReactNode } from 'react';
import { authService } from '../services/authService';
import type { User } from '../types';

interface RegisterStudentPayload {
  name: string;
  email: string;
  password: string;
  registrationNumber: string;
  departmentId: string;
  graduationYear: number;
  phone: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, portal: 'academic' | 'management') => Promise<{ success: boolean; error?: string; redirectTo?: string }>;
  registerStudent: (payload: RegisterStudentPayload) => Promise<{ success: boolean; error?: string; redirectTo?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: false,
  login: async () => ({ success: false }),
  registerStudent: async () => ({ success: false }),
  logout: () => { },
});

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

export function useAuth() {
  return useContext(AuthContext);
}
