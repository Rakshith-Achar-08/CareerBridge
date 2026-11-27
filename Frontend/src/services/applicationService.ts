import { mockState } from '../data/mockData';
import type { Application, ApplicationStatus } from '../types';

export const applicationService = {
  apply(studentId: string, driveId: string): Application | { error: string } {
    const existing = mockState.applications.find(
      a => a.studentId === studentId && a.driveId === driveId && a.status !== 'WITHDRAWN'
    );
    if (existing) return { error: 'You have already applied to this drive.' };

    const now = new Date().toISOString();
    const app: Application = {
      id: `app-${Date.now()}`,
      studentId,
      driveId,
      status: 'APPLIED',
      statusHistory: [{ status: 'APPLIED', timestamp: now, note: 'Application submitted by student.' }],
      appliedAt: now,
      updatedAt: now,
    };
    mockState.applications.push(app);
    return app;
  },

  withdraw(applicationId: string): Application | { error: string } {
    const app = mockState.applications.find(a => a.id === applicationId);
    if (!app) return { error: 'Application not found.' };

    const drive = mockState.drives.find(d => d.id === app.driveId);
    if (drive && new Date(drive.applicationDeadline).getTime() < Date.now()) {
      return { error: 'Withdrawal is not permitted after the drive application deadline.' };
    }

    const withdrawable: ApplicationStatus[] = ['APPLIED', 'UNDER_REVIEW'];
    if (!withdrawable.includes(app.status)) {
      return { error: `Applications with status "${app.status}" cannot be withdrawn.` };
    }

    const now = new Date().toISOString();
    app.status = 'WITHDRAWN';
    app.statusHistory.push({ status: 'WITHDRAWN', timestamp: now, note: 'Withdrawn by student.' });
    app.updatedAt = now;
    return app;
  },

  updateNote(applicationId: string, note: string): Application | null {
    const app = mockState.applications.find(a => a.id === applicationId);
    if (!app) return null;
    app.officerNote = note;
    app.updatedAt = new Date().toISOString();
    return app;
  },

  respondToOffer(applicationId: string, decision: 'ACCEPTED' | 'DECLINED'): Application | { error: string } {
    const app = mockState.applications.find(a => a.id === applicationId);
    if (!app || !app.offerDetails) return { error: 'Offer not found.' };

    const now = new Date().toISOString();
    app.offerDetails.offerStatus = decision;
    if (decision === 'ACCEPTED') {
      app.status = 'ACCEPTED';
      app.statusHistory.push({ status: 'ACCEPTED', timestamp: now, note: 'Student accepted the extended offer.' });
    } else {
      app.statusHistory.push({ status: app.status, timestamp: now, note: 'Student declined the extended offer.' });
    }
    app.updatedAt = now;
    return app;
  },

  updateStatus(
    applicationId: string,
    status: ApplicationStatus,
    note?: string
  ): Application | { error: string } {
    const app = mockState.applications.find(a => a.id === applicationId);
    if (!app) return { error: 'Application not found.' };

    const now = new Date().toISOString();
    app.status = status;
    app.statusHistory.push({ status, timestamp: now, note });
    app.updatedAt = now;
    return app;
  },

  recordOffer(
    applicationId: string,
    offerDetails: { package: string; role: string; offerDate: string }
  ): Application | { error: string } {
    const app = mockState.applications.find(a => a.id === applicationId);
    if (!app) return { error: 'Application not found.' };

    const now = new Date().toISOString();
    app.status = 'OFFERED';
    app.statusHistory.push({ status: 'OFFERED', timestamp: now, note: `Offer extended: ${offerDetails.package}` });
    app.updatedAt = now;
    app.offerDetails = { ...offerDetails, offerStatus: 'EXTENDED' };
    return app;
  },

  getApplicationsByDrive(driveId: string): Application[] {
    return mockState.applications.filter(a => a.driveId === driveId);
  },

  getAllApplications(): Application[] {
    return mockState.applications;
  },

  getApplicationById(id: string): Application | null {
    return mockState.applications.find(a => a.id === id) ?? null;
  },

  getApplicationByStudentAndDrive(studentId: string, driveId: string): Application | null {
    return mockState.applications.find(
      a => a.studentId === studentId && a.driveId === driveId && a.status !== 'WITHDRAWN'
    ) ?? null;
  },
};
