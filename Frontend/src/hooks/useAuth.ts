import { createContext, useContext } from 'react';
import type { User } from '../types';

export interface RegisterStudentPayload {
  name: string;
  email: string;
  password: string;
  registrationNumber: string;
  departmentId: string;
  graduationYear: number;
  phone: string;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, portal: 'academic' | 'management') => Promise<{ success: boolean; error?: string; redirectTo?: string }>;
  registerStudent: (payload: RegisterStudentPayload) => Promise<{ success: boolean; error?: string; redirectTo?: string }>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: false,
  login: async () => ({ success: false }),
  registerStudent: async () => ({ success: false }),
  logout: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}
