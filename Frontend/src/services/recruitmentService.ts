import { mockState } from '../data/mockData';
import type { PlacementDrive, RecruitmentRound } from '../types';

export const recruitmentService = {
  getPublishedDrives(): PlacementDrive[] {
    return mockState.drives.filter(d => d.status === 'OPEN');
  },

  getDrivesForStudent(departmentId: string, graduationYear: number): PlacementDrive[] {
    return mockState.drives.filter(
      d => d.status === 'OPEN' &&
           d.eligibleDepartmentIds.includes(departmentId) &&
           d.graduationYear === graduationYear
    );
  },

  getDrivesForDepartment(departmentId: string): PlacementDrive[] {
    return mockState.drives.filter(
      d => (d.status === 'OPEN' || d.status === 'CLOSED') &&
           d.eligibleDepartmentIds.includes(departmentId)
    );
  },

  getAllDrives(): PlacementDrive[] {
    return mockState.drives;
  },

  getDriveById(id: string): PlacementDrive | null {
    return mockState.drives.find(d => d.id === id) ?? null;
  },

  createDrive(drive: Omit<PlacementDrive, 'id' | 'createdAt' | 'updatedAt'>): PlacementDrive {
    const now = new Date().toISOString();
    const newDrive: PlacementDrive = {
      ...drive,
      id: `drive-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    mockState.drives.push(newDrive);
    return newDrive;
  },

  updateDrive(id: string, updates: Partial<Omit<PlacementDrive, 'id' | 'createdAt'>>): PlacementDrive | null {
    const idx = mockState.drives.findIndex(d => d.id === id);
    if (idx === -1) return null;
    mockState.drives[idx] = { ...mockState.drives[idx], ...updates, updatedAt: new Date().toISOString() };
    return mockState.drives[idx];
  },

  publishDrive(id: string): PlacementDrive | null {
    return this.updateDrive(id, { status: 'OPEN' });
  },

  closeDrive(id: string): PlacementDrive | null {
    return this.updateDrive(id, { status: 'CLOSED' });
  },

  deleteDrive(id: string): boolean {
    const idx = mockState.drives.findIndex(d => d.id === id);
    if (idx === -1) return false;
    if (mockState.drives[idx].status !== 'DRAFT') return false;
    mockState.drives.splice(idx, 1);
    return true;
  },

  addRound(driveId: string, round: Omit<RecruitmentRound, 'id' | 'driveId'>): PlacementDrive | null {
    const drive = mockState.drives.find(d => d.id === driveId);
    if (!drive) return null;
    const newRound: RecruitmentRound = { ...round, id: `round-${Date.now()}`, driveId };
    drive.rounds = [...drive.rounds, newRound].sort((a, b) => a.order - b.order);
    return drive;
  },
};
