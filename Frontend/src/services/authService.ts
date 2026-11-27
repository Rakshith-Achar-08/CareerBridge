import { mockState } from '../data/mockData';
import type { User, UserRole } from '../types';

const SESSION_KEY = 'cb_auth_user';

interface LoginResult {
  success: boolean;
  user?: User;
  error?: string;
}

export const authService = {
  login(email: string, password: string, portal: 'academic' | 'management'): LoginResult {
    const account = mockState.users.find(
      u => u.email.toLowerCase() === email.toLowerCase() && (u as any).password === password
    );
    if (!account) return { success: false, error: 'Invalid email or password.' };

    const { password: _pw, ...user } = account as any;

    if (portal === 'academic' && user.role === 'PLACEMENT_OFFICER') {
      return {
        success: false,
        error: 'Placement Officer accounts require the Management Portal. Please sign in at /management/login.',
      };
    }
    if (portal === 'management' && user.role !== 'PLACEMENT_OFFICER') {
      return {
        success: false,
        error: 'Student and HOD accounts use the Academic Portal. Please sign in at /academic/login.',
      };
    }

    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return { success: true, user: user as User };
  },

  logout() {
    sessionStorage.removeItem(SESSION_KEY);
  },

  registerStudent(params: {
    name: string;
    email: string;
    password: string;
    registrationNumber: string;
    departmentId: string;
    graduationYear: number;
    phone: string;
  }): LoginResult {
    const exists = mockState.users.some(u => u.email.toLowerCase() === params.email.toLowerCase());
    if (exists) return { success: false, error: 'An account with this email already exists.' };

    const regExists = mockState.students.some(
      s => s.registrationNumber.toLowerCase() === params.registrationNumber.toLowerCase()
    );
    if (regExists) return { success: false, error: 'A student with this registration number already exists.' };

    const userId = `user-s-${Date.now()}`;
    const studentId = `student-${Date.now()}`;

    // Always assigns STUDENT role — privileged roles cannot be self-registered
    const newUser = {
      id: userId,
      email: params.email.trim(),
      password: params.password,
      role: 'STUDENT' as const,
      name: params.name.trim(),
    };
    mockState.users.push(newUser);

    mockState.students.push({
      id: studentId,
      userId,
      name: params.name.trim(),
      email: params.email.trim(),
      registrationNumber: params.registrationNumber.trim().toUpperCase(),
      departmentId: params.departmentId,
      graduationYear: params.graduationYear,
      cgpa: 7.5,
      percentage: 75.0,
      activeBacklogs: 0,
      skills: [],
      phone: params.phone.trim(),
      profileComplete: 50,
      verified: false,
    });

    const { password: _pw, ...user } = newUser;
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return { success: true, user };
  },

  getCurrentUser(): User | null {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (!stored) return null;
    try { return JSON.parse(stored) as User; } catch { return null; }
  },

  isAuthenticated(): boolean {
    return !!this.getCurrentUser();
  },

  getRedirectPath(role: UserRole): string {
    switch (role) {
      case 'STUDENT': return '/academic/student/dashboard';
      case 'HOD': return '/academic/hod/dashboard';
      case 'PLACEMENT_OFFICER': return '/management/officer/dashboard';
    }
  },

  getDemoAccounts() {
    return [
      { label: 'Demo Student', email: 'rahul@college.edu', password: 'demo123', portal: 'academic' as const, hint: 'STUDENT role' },
      { label: 'Demo HOD (CSE)', email: 'hod.cse@college.edu', password: 'demo123', portal: 'academic' as const, hint: 'HOD role' },
      { label: 'Demo Placement Officer', email: 'placement@college.edu', password: 'demo123', portal: 'management' as const, hint: 'OFFICER role' },
    ];
  },
};
