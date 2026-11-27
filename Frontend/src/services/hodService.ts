import { mockState } from '../data/mockData';
import type { HodProfile, StudentProfile, Application, PlacementDrive } from '../types';

export const hodService = {
  getHodByUserId(userId: string): HodProfile | null {
    return mockState.hods.find(h => h.userId === userId) ?? null;
  },

  // Strictly scoped to the HOD's assigned department
  getDepartmentStudents(hodUserId: string): StudentProfile[] {
    const hod = this.getHodByUserId(hodUserId);
    if (!hod) return [];
    return mockState.students.filter(s => s.departmentId === hod.departmentId);
  },

  // Enforces department isolation: returns null if student belongs to another department
  getDepartmentStudentById(hodUserId: string, studentId: string): StudentProfile | null {
    const hod = this.getHodByUserId(hodUserId);
    if (!hod) return null;
    const student = mockState.students.find(s => s.id === studentId);
    if (!student || student.departmentId !== hod.departmentId) return null;
    return student;
  },

  getDepartmentApplications(hodUserId: string): Application[] {
    const deptStudents = this.getDepartmentStudents(hodUserId);
    const ids = new Set(deptStudents.map(s => s.id));
    return mockState.applications.filter(a => ids.has(a.studentId));
  },

  getDepartmentDrives(hodUserId: string): PlacementDrive[] {
    const hod = this.getHodByUserId(hodUserId);
    if (!hod) return [];
    return mockState.drives.filter(
      d => (d.status === 'OPEN' || d.status === 'CLOSED') && d.eligibleDepartmentIds.includes(hod.departmentId)
    );
  },

  // HOD may flag an incorrect record for correction without overwriting verified academic fields
  flagStudentRecord(hodUserId: string, studentId: string, reason: string): StudentProfile | null {
    const student = this.getDepartmentStudentById(hodUserId, studentId);
    if (!student) return null;
    student.flaggedForCorrection = true;
    student.flagReason = reason;
    return student;
  },

  clearStudentFlag(hodUserId: string, studentId: string): StudentProfile | null {
    const student = this.getDepartmentStudentById(hodUserId, studentId);
    if (!student) return null;
    student.flaggedForCorrection = false;
    student.flagReason = undefined;
    return student;
  },
};
