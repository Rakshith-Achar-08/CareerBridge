import { mockState } from '../data/mockData';
import type { Notification } from '../types';

export const notificationService = {
  getNotificationsForUser(userId: string): Notification[] {
    return mockState.notifications
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  markAsRead(notificationId: string): void {
    const n = mockState.notifications.find(x => x.id === notificationId);
    if (n) n.read = true;
  },

  toggleRead(notificationId: string): void {
    const n = mockState.notifications.find(x => x.id === notificationId);
    if (n) n.read = !n.read;
  },

  markAllAsRead(userId: string): void {
    mockState.notifications.filter(n => n.userId === userId).forEach(n => {
      n.read = true;
    });
  },

  publishAnnouncement(params: {
    title: string;
    message: string;
    type: Notification['type'];
    targetDepartmentIds?: string[];
    driveId?: string;
  }): number {
    const targetStudents = params.targetDepartmentIds && params.targetDepartmentIds.length > 0
      ? mockState.students.filter(s => params.targetDepartmentIds!.includes(s.departmentId))
      : mockState.students;

    const now = new Date().toISOString();
    targetStudents.forEach((student, idx) => {
      mockState.notifications.unshift({
        id: `notif-${Date.now()}-${idx}`,
        userId: student.userId,
        title: params.title,
        message: params.message,
        type: params.type,
        read: false,
        createdAt: now,
        driveId: params.driveId,
      });
    });

    return targetStudents.length;
  },

  notifyUser(params: {
    userId: string;
    title: string;
    message: string;
    type: Notification['type'];
    driveId?: string;
    applicationId?: string;
  }): void {
    mockState.notifications.unshift({
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: params.userId,
      title: params.title,
      message: params.message,
      type: params.type,
      read: false,
      createdAt: new Date().toISOString(),
      driveId: params.driveId,
      applicationId: params.applicationId,
    });
  },
};
