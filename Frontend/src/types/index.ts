// ─── Core User & Auth ────────────────────────────────────────────────────────

export type UserRole = 'STUDENT' | 'HOD' | 'PLACEMENT_OFFICER';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  name: string;
}

export interface UserAccount extends User {
  password: string;
}

// ─── Institution ─────────────────────────────────────────────────────────────

export interface Department {
  id: string;
  name: string;
  code: string;
  hodId: string;
}

// ─── Student ──────────────────────────────────────────────────────────────────

export interface StudentProfile {
  id: string;
  userId: string;
  name: string;
  email: string;
  registrationNumber: string;
  departmentId: string;
  graduationYear: number;
  cgpa: number;
  percentage: number;
  activeBacklogs: number;
  skills: string[];
  phone: string;
  linkedIn?: string;
  github?: string;
  profileComplete: number;
  verified: boolean;
  flaggedForCorrection?: boolean;
  flagReason?: string;
  resumeId?: string;
}

export interface HodProfile {
  id: string;
  userId: string;
  name: string;
  email: string;
  departmentId: string;
  employeeId: string;
}

export interface OfficerProfile {
  id: string;
  userId: string;
  name: string;
  email: string;
  employeeId: string;
  designation: string;
}

// ─── Resume ───────────────────────────────────────────────────────────────────

export interface ParsedEducation {
  degree: string;
  institution: string;
  year: string;
  score: string;
}

export interface Resume {
  id: string;
  studentId: string;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
  parsedSkills: string[];
  parsedEducation: ParsedEducation[];
}

// ─── Company ─────────────────────────────────────────────────────────────────

export interface Company {
  id: string;
  name: string;
  industry: string;
  location: string;
  website?: string;
  description: string;
  contactEmail?: string;
  archived: boolean;
  createdAt: string;
}

// ─── Placement Drive ─────────────────────────────────────────────────────────

export type DriveStatus = 'DRAFT' | 'PUBLISHED' | 'OPEN' | 'CLOSED' | 'ARCHIVED';

export interface RecruitmentRound {
  id: string;
  driveId: string;
  name: string;
  order: number;
  scheduledDate?: string;
  instructions?: string;
}

export interface PlacementDrive {
  id: string;
  companyId: string;
  jobTitle: string;
  jobDescription: string;
  employmentType: string;
  location: string;
  ctc?: string;
  vacancies?: number;
  applicationOpenDate: string;
  applicationDeadline: string;
  eligibleDepartmentIds: string[];
  graduationYear: number;
  minimumCgpa: number;
  maximumBacklogs: number;
  requiredSkills: string[];
  rounds: RecruitmentRound[];
  status: DriveStatus;
  createdAt: string;
  updatedAt: string;
}

// ─── Application ─────────────────────────────────────────────────────────────

export type ApplicationStatus =
  | 'APPLIED'
  | 'UNDER_REVIEW'
  | 'SHORTLISTED'
  | 'ASSESSMENT'
  | 'INTERVIEW'
  | 'SELECTED'
  | 'REJECTED'
  | 'OFFERED'
  | 'ACCEPTED'
  | 'WITHDRAWN';

export interface ApplicationStatusHistory {
  status: ApplicationStatus;
  timestamp: string;
  note?: string;
}

export interface OfferDetails {
  package: string;
  role: string;
  offerDate: string;
  offerStatus: 'EXTENDED' | 'ACCEPTED' | 'DECLINED';
}

export interface Application {
  id: string;
  studentId: string;
  driveId: string;
  status: ApplicationStatus;
  statusHistory: ApplicationStatusHistory[];
  appliedAt: string;
  updatedAt: string;
  officerNote?: string;
  offerDetails?: OfferDetails;
}

// ─── Round Results ────────────────────────────────────────────────────────────

export interface RoundResult {
  id: string;
  roundId: string;
  studentId: string;
  driveId: string;
  outcome: 'PASSED' | 'FAILED' | 'PENDING';
  note?: string;
  recordedAt: string;
}

// ─── Eligibility ─────────────────────────────────────────────────────────────

export interface EligibilityReason {
  criterion: string;
  met: boolean;
  detail: string;
}

export interface EligibilityResult {
  eligible: boolean;
  reasons: EligibilityReason[];
}

export interface SkillMatchResult {
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  requiredSkills: string[];
}

// ─── Notifications ────────────────────────────────────────────────────────────

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'DRIVE' | 'APPLICATION' | 'INTERVIEW' | 'OFFER' | 'GENERAL';
  read: boolean;
  createdAt: string;
  driveId?: string;
  applicationId?: string;
}

// ─── Analytics ────────────────────────────────────────────────────────────────

export interface DepartmentPlacementSummary {
  departmentId: string;
  departmentName: string;
  totalStudents: number;
  applied: number;
  shortlisted: number;
  selected: number;
  placementPercentage: number;
}

export interface InstitutionSummary {
  totalStudents: number;
  activeDrives: number;
  totalApplications: number;
  shortlisted: number;
  selected: number;
  placementPercentage: number;
  departmentSummaries: DepartmentPlacementSummary[];
}
