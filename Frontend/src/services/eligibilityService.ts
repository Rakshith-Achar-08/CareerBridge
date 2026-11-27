import { mockState } from '../data/mockData';
import type { EligibilityResult, SkillMatchResult } from '../types';

export const eligibilityService = {
  checkEligibility(studentId: string, driveId: string): EligibilityResult {
    const student = mockState.students.find(s => s.id === studentId);
    const drive = mockState.drives.find(d => d.id === driveId);

    if (!student || !drive) {
      return { eligible: false, reasons: [{ criterion: 'Data', met: false, detail: 'Student or drive not found.' }] };
    }

    const deptOk = drive.eligibleDepartmentIds.includes(student.departmentId);
    const deptName = mockState.departments.find(d => d.id === student.departmentId)?.code ?? student.departmentId;
    const eligibleDeptCodes = drive.eligibleDepartmentIds
      .map(id => mockState.departments.find(d => d.id === id)?.code ?? id)
      .join(', ');

    const yearOk = student.graduationYear === drive.graduationYear;
    const cgpaOk = student.cgpa >= drive.minimumCgpa;
    const backlogOk = student.activeBacklogs <= drive.maximumBacklogs;

    const reasons = [
      {
        criterion: 'Department',
        met: deptOk,
        detail: deptOk
          ? `Your department (${deptName}) is eligible for this drive.`
          : `Your department (${deptName}) is not in the eligible list: ${eligibleDeptCodes}.`,
      },
      {
        criterion: 'Graduation Year',
        met: yearOk,
        detail: yearOk
          ? `Graduation year ${student.graduationYear} matches the drive requirement.`
          : `Drive requires batch ${drive.graduationYear}; your graduation year is ${student.graduationYear}.`,
      },
      {
        criterion: 'CGPA',
        met: cgpaOk,
        detail: cgpaOk
          ? `Your CGPA ${student.cgpa.toFixed(2)} meets the minimum requirement of ${drive.minimumCgpa.toFixed(2)}.`
          : `Your CGPA ${student.cgpa.toFixed(2)} is below the minimum of ${drive.minimumCgpa.toFixed(2)}.`,
      },
      {
        criterion: 'Active Backlogs',
        met: backlogOk,
        detail: backlogOk
          ? `You have ${student.activeBacklogs} active backlog(s), within the allowed maximum of ${drive.maximumBacklogs}.`
          : `You have ${student.activeBacklogs} active backlog(s), exceeding the maximum of ${drive.maximumBacklogs}.`,
      },
    ];

    return { eligible: reasons.every(r => r.met), reasons };
  },

  getSkillMatch(studentSkills: string[], driveId: string): SkillMatchResult {
    const drive = mockState.drives.find(d => d.id === driveId);
    if (!drive || drive.requiredSkills.length === 0) {
      return { matchScore: 100, matchedSkills: studentSkills, missingSkills: [], requiredSkills: [] };
    }

    const matched = drive.requiredSkills.filter(s => studentSkills.includes(s));
    const missing = drive.requiredSkills.filter(s => !studentSkills.includes(s));
    const score = Math.round((matched.length / drive.requiredSkills.length) * 100);

    return { matchScore: score, matchedSkills: matched, missingSkills: missing, requiredSkills: drive.requiredSkills };
  },

  checkEligibilityRaw(
    cgpa: number, backlogs: number, departmentId: string, graduationYear: number, driveId: string
  ): EligibilityResult {
    const drive = mockState.drives.find(d => d.id === driveId);
    if (!drive) return { eligible: false, reasons: [{ criterion: 'Data', met: false, detail: 'Drive not found.' }] };

    const deptOk = drive.eligibleDepartmentIds.includes(departmentId);
    const yearOk = graduationYear === drive.graduationYear;
    const cgpaOk = cgpa >= drive.minimumCgpa;
    const backlogOk = backlogs <= drive.maximumBacklogs;

    return {
      eligible: deptOk && yearOk && cgpaOk && backlogOk,
      reasons: [
        { criterion: 'Department', met: deptOk, detail: deptOk ? 'Department eligible.' : 'Department not eligible for this drive.' },
        { criterion: 'Graduation Year', met: yearOk, detail: yearOk ? 'Batch matches.' : `Batch mismatch: required ${drive.graduationYear}.` },
        { criterion: 'CGPA', met: cgpaOk, detail: cgpaOk ? `CGPA ${cgpa.toFixed(2)} meets cutoff.` : `CGPA ${cgpa.toFixed(2)} below cutoff ${drive.minimumCgpa.toFixed(2)}.` },
        { criterion: 'Backlogs', met: backlogOk, detail: backlogOk ? `${backlogs} backlog(s) within limit.` : `${backlogs} backlog(s) exceeds limit of ${drive.maximumBacklogs}.` },
      ],
    };
  },
};
