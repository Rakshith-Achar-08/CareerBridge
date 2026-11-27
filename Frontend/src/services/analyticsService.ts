import { mockState } from '../data/mockData';
import type { DepartmentPlacementSummary, InstitutionSummary } from '../types';

const SELECTED_STATUSES = ['SELECTED', 'OFFERED', 'ACCEPTED'];
const PROGRESS_STATUSES = ['SHORTLISTED', 'ASSESSMENT', 'INTERVIEW', 'SELECTED', 'OFFERED', 'ACCEPTED'];

export const analyticsService = {
  getDepartmentSummary(departmentId: string): DepartmentPlacementSummary {
    const dept = mockState.departments.find(d => d.id === departmentId);
    const students = mockState.students.filter(s => s.departmentId === departmentId);
    const studentIds = students.map(s => s.id);
    const apps = mockState.applications.filter(a => studentIds.includes(a.studentId));

    const appliedStudents = new Set(apps.map(a => a.studentId)).size;
    const shortlistedStudents = new Set(
      apps.filter(a => PROGRESS_STATUSES.includes(a.status)).map(a => a.studentId)
    ).size;
    const selectedStudents = new Set(
      apps.filter(a => SELECTED_STATUSES.includes(a.status)).map(a => a.studentId)
    ).size;

    return {
      departmentId,
      departmentName: dept?.name ?? 'Unknown',
      totalStudents: students.length,
      applied: appliedStudents,
      shortlisted: shortlistedStudents,
      selected: selectedStudents,
      placementPercentage: students.length > 0 ? Math.round((selectedStudents / students.length) * 100) : 0,
    };
  },

  getInstitutionSummary(): InstitutionSummary {
    const totalStudents = mockState.students.length;
    const activeDrives = mockState.drives.filter(d => d.status === 'OPEN').length;
    const totalApplications = mockState.applications.filter(a => a.status !== 'WITHDRAWN').length;
    const shortlisted = new Set(
      mockState.applications.filter(a => PROGRESS_STATUSES.includes(a.status)).map(a => a.studentId)
    ).size;
    const selected = new Set(
      mockState.applications.filter(a => SELECTED_STATUSES.includes(a.status)).map(a => a.studentId)
    ).size;

    const departmentSummaries = mockState.departments.map(d => this.getDepartmentSummary(d.id));

    return {
      totalStudents,
      activeDrives,
      totalApplications,
      shortlisted,
      selected,
      placementPercentage: totalStudents > 0 ? Math.round((selected / totalStudents) * 100) : 0,
      departmentSummaries,
    };
  },

  getDriveApplicationFunnel(driveId: string) {
    const apps = mockState.applications.filter(a => a.driveId === driveId && a.status !== 'WITHDRAWN');
    return {
      total: apps.length,
      underReview: apps.filter(a => a.status === 'UNDER_REVIEW').length,
      shortlisted: apps.filter(a => PROGRESS_STATUSES.includes(a.status)).length,
      selected: apps.filter(a => SELECTED_STATUSES.includes(a.status)).length,
      rejected: apps.filter(a => a.status === 'REJECTED').length,
    };
  },
};
