import { mockState } from '../data/mockData';
import type { Resume } from '../types';

export const resumeService = {
  getResumeByStudent(studentId: string): Resume | null {
    return mockState.resumes.find(r => r.studentId === studentId) ?? null;
  },

  uploadResume(studentId: string, fileName: string, fileSize: number): Resume {
    // Remove existing resume
    const existing = mockState.resumes.findIndex(r => r.studentId === studentId);
    if (existing !== -1) mockState.resumes.splice(existing, 1);

    // Simulate parsing
    const student = mockState.students.find(s => s.id === studentId);
    const parsedSkills = student?.skills ?? [];

    const resume: Resume = {
      id: `resume-${Date.now()}`,
      studentId,
      fileName,
      fileSize,
      uploadedAt: new Date().toISOString(),
      parsedSkills,
      parsedEducation: [
        { degree: 'B.E.', institution: 'Engineering College', year: String(student?.graduationYear ?? 2027), score: `${student?.cgpa.toFixed(2)} CGPA` },
      ],
    };
    mockState.resumes.push(resume);

    // Update student resumeId
    const s = mockState.students.find(st => st.id === studentId);
    if (s) s.resumeId = resume.id;

    return resume;
  },

  deleteResume(studentId: string): boolean {
    const idx = mockState.resumes.findIndex(r => r.studentId === studentId);
    if (idx === -1) return false;
    mockState.resumes.splice(idx, 1);
    const s = mockState.students.find(st => st.id === studentId);
    if (s) delete s.resumeId;
    return true;
  },

  getAllResumes(): Resume[] {
    return mockState.resumes;
  },
};
