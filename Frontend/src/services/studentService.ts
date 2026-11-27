import { mockState } from '../data/mockData';
import type { StudentProfile, Application, Notification } from '../types';

export const studentService = {
  getProfile(userId: string): StudentProfile | null {
    return mockState.students.find(s => s.userId === userId) ?? null;
  },

  getStudentById(studentId: string): StudentProfile | null {
    return mockState.students.find(s => s.id === studentId) ?? null;
  },

  getAllStudents(): StudentProfile[] {
    return mockState.students;
  },

  getStudentsByDepartment(departmentId: string): StudentProfile[] {
    return mockState.students.filter(s => s.departmentId === departmentId);
  },

  updateProfile(
    studentId: string,
    updates: Partial<Pick<StudentProfile, 'skills' | 'phone' | 'linkedIn' | 'github'>>
  ): StudentProfile | null {
    const idx = mockState.students.findIndex(s => s.id === studentId);
    if (idx === -1) return null;
    mockState.students[idx] = { ...mockState.students[idx], ...updates };
    return mockState.students[idx];
  },

  getApplications(studentId: string): Application[] {
    return mockState.applications.filter(a => a.studentId === studentId);
  },

  getNotifications(userId: string): Notification[] {
    return mockState.notifications.filter(n => n.userId === userId);
  },

  markNotificationRead(notificationId: string): void {
    const n = mockState.notifications.find(n => n.id === notificationId);
    if (n) n.read = true;
  },

  markAllNotificationsRead(userId: string): void {
    mockState.notifications
      .filter(n => n.userId === userId)
      .forEach(n => { n.read = true; });
  },
};
