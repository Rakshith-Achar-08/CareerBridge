import type {
  UserAccount, Department, StudentProfile, HodProfile, OfficerProfile,
  Company, PlacementDrive, Application, Notification, Resume
} from '../types';

// ─── Departments ──────────────────────────────────────────────────────────────
export const mockDepartments: Department[] = [
  { id: 'dept-cse', name: 'Computer Science & Engineering', code: 'CSE', hodId: 'hod-1' },
  { id: 'dept-ise', name: 'Information Science & Engineering', code: 'ISE', hodId: 'hod-2' },
  { id: 'dept-ece', name: 'Electronics & Communication Engineering', code: 'ECE', hodId: 'hod-3' },
  { id: 'dept-mech', name: 'Mechanical Engineering', code: 'MECH', hodId: 'hod-4' },
];

// ─── Users (accounts) ─────────────────────────────────────────────────────────
export const mockUsers: UserAccount[] = [
  { id: 'user-s1', email: 'rahul@college.edu', password: 'demo123', role: 'STUDENT', name: 'Rahul D Achar' },
  { id: 'user-s2', email: 'ananya@college.edu', password: 'demo123', role: 'STUDENT', name: 'Ananya Kulkarni' },
  { id: 'user-s3', email: 'karthik@college.edu', password: 'demo123', role: 'STUDENT', name: 'Karthik Hegde' },
  { id: 'user-s4', email: 'meghana@college.edu', password: 'demo123', role: 'STUDENT', name: 'Meghana Rao' },
  { id: 'user-s5', email: 'siddharth@college.edu', password: 'demo123', role: 'STUDENT', name: 'Siddharth Menon' },
  { id: 'user-s6', email: 'nandini@college.edu', password: 'demo123', role: 'STUDENT', name: 'Nandini Sharma' },
  { id: 'user-s7', email: 'preethi@college.edu', password: 'demo123', role: 'STUDENT', name: 'Preethi Iyer' },
  { id: 'user-s8', email: 'arjun@college.edu', password: 'demo123', role: 'STUDENT', name: 'Arjun Reddy' },
  { id: 'user-hod-1', email: 'hod.cse@college.edu', password: 'demo123', role: 'HOD', name: 'Dr. Priya Sharma' },
  { id: 'user-hod-2', email: 'hod.ise@college.edu', password: 'demo123', role: 'HOD', name: 'Dr. Ramesh Kumar' },
  { id: 'user-officer-1', email: 'placement@college.edu', password: 'demo123', role: 'PLACEMENT_OFFICER', name: 'Ms. Kavitha Nair' },
];

// ─── Student Profiles ─────────────────────────────────────────────────────────
export const mockStudents: StudentProfile[] = [
  {
    id: 'student-1', userId: 'user-s1', name: 'Rahul D Achar', email: 'rahul@college.edu',
    registrationNumber: '1EW23CS118', departmentId: 'dept-cse', graduationYear: 2027,
    cgpa: 8.76, percentage: 87.6, activeBacklogs: 0,
    skills: ['Java', 'Spring Boot', 'SQL', 'REST APIs', 'Git', 'PostgreSQL'],
    phone: '9876543210', linkedIn: 'linkedin.com/in/rahul-achar', github: 'github.com/rahul-achar',
    profileComplete: 90, verified: true, resumeId: 'resume-1',
  },
  {
    id: 'student-2', userId: 'user-s2', name: 'Ananya Kulkarni', email: 'ananya@college.edu',
    registrationNumber: '1EW23CS042', departmentId: 'dept-cse', graduationYear: 2027,
    cgpa: 8.92, percentage: 89.2, activeBacklogs: 0,
    skills: ['Java', 'Spring Boot', 'PostgreSQL', 'Docker', 'React', 'TypeScript'],
    phone: '9876543211',
    profileComplete: 85, verified: true, resumeId: 'resume-2',
  },
  {
    id: 'student-3', userId: 'user-s3', name: 'Karthik Hegde', email: 'karthik@college.edu',
    registrationNumber: '1EW23CS064', departmentId: 'dept-cse', graduationYear: 2027,
    cgpa: 8.15, percentage: 81.5, activeBacklogs: 0,
    skills: ['Java', 'REST APIs', 'PostgreSQL', 'Git', 'Linux'],
    phone: '9876543212',
    profileComplete: 75, verified: true,
  },
  {
    id: 'student-4', userId: 'user-s4', name: 'Meghana Rao', email: 'meghana@college.edu',
    registrationNumber: '1EW23IS089', departmentId: 'dept-ise', graduationYear: 2027,
    cgpa: 7.88, percentage: 78.8, activeBacklogs: 0,
    skills: ['Python', 'SQL', 'Pandas', 'Statistics', 'Excel'],
    phone: '9876543213',
    profileComplete: 80, verified: true,
  },
  {
    id: 'student-5', userId: 'user-s5', name: 'Siddharth Menon', email: 'siddharth@college.edu',
    registrationNumber: '1EW23CS041', departmentId: 'dept-cse', graduationYear: 2027,
    cgpa: 8.12, percentage: 81.2, activeBacklogs: 0,
    skills: ['Java', 'SQL', 'Git'],
    phone: '9876543214',
    profileComplete: 60, verified: false,
  },
  {
    id: 'student-6', userId: 'user-s6', name: 'Nandini Sharma', email: 'nandini@college.edu',
    registrationNumber: '1EW23IS079', departmentId: 'dept-ise', graduationYear: 2027,
    cgpa: 7.94, percentage: 79.4, activeBacklogs: 1,
    skills: ['Python', 'SQL', 'Statistics', 'Excel'],
    phone: '9876543215',
    profileComplete: 70, verified: true,
  },
  {
    id: 'student-7', userId: 'user-s7', name: 'Preethi Iyer', email: 'preethi@college.edu',
    registrationNumber: '1EW23EC033', departmentId: 'dept-ece', graduationYear: 2027,
    cgpa: 8.44, percentage: 84.4, activeBacklogs: 0,
    skills: ['Java', 'SQL', 'Git', 'Linux', 'C++'],
    phone: '9876543216',
    profileComplete: 65, verified: true,
  },
  {
    id: 'student-8', userId: 'user-s8', name: 'Arjun Reddy', email: 'arjun@college.edu',
    registrationNumber: '1EW23ME055', departmentId: 'dept-mech', graduationYear: 2027,
    cgpa: 7.20, percentage: 72.0, activeBacklogs: 2,
    skills: ['CAD', 'MATLAB', 'C++'],
    phone: '9876543217',
    profileComplete: 55, verified: false,
  },
];

// ─── HOD Profiles ─────────────────────────────────────────────────────────────
export const mockHods: HodProfile[] = [
  { id: 'hod-1', userId: 'user-hod-1', name: 'Dr. Priya Sharma', email: 'hod.cse@college.edu', departmentId: 'dept-cse', employeeId: 'EMP001' },
  { id: 'hod-2', userId: 'user-hod-2', name: 'Dr. Ramesh Kumar', email: 'hod.ise@college.edu', departmentId: 'dept-ise', employeeId: 'EMP002' },
];

// ─── Officer Profile ──────────────────────────────────────────────────────────
export const mockOfficer: OfficerProfile = {
  id: 'officer-1', userId: 'user-officer-1',
  name: 'Ms. Kavitha Nair', email: 'placement@college.edu',
  employeeId: 'PO001', designation: 'Senior Placement Coordinator',
};

// ─── Resumes ──────────────────────────────────────────────────────────────────
export const mockResumes: Resume[] = [
  {
    id: 'resume-1', studentId: 'student-1',
    fileName: 'Rahul_Achar_Resume.pdf', fileSize: 245760,
    uploadedAt: '2026-10-15T09:30:00Z',
    parsedSkills: ['Java', 'Spring Boot', 'SQL', 'REST APIs', 'Git', 'PostgreSQL'],
    parsedEducation: [
      { degree: 'B.E. Computer Science', institution: 'Engineering College', year: '2027', score: '8.76 CGPA' },
      { degree: 'PUC (Science)', institution: 'Pre-University College', year: '2023', score: '94.5%' },
    ],
  },
  {
    id: 'resume-2', studentId: 'student-2',
    fileName: 'Ananya_Kulkarni_Resume.pdf', fileSize: 198400,
    uploadedAt: '2026-10-20T11:00:00Z',
    parsedSkills: ['Java', 'Spring Boot', 'PostgreSQL', 'Docker', 'React'],
    parsedEducation: [
      { degree: 'B.E. Computer Science', institution: 'Engineering College', year: '2027', score: '8.92 CGPA' },
    ],
  },
];

// ─── Companies ────────────────────────────────────────────────────────────────
export const mockCompanies: Company[] = [
  {
    id: 'comp-1', name: 'Northstar Technologies', industry: 'Software Products',
    location: 'Bengaluru, Karnataka', website: 'northstar.tech',
    description: 'Northstar Technologies builds enterprise SaaS solutions for logistics and supply chain management. They recruit engineering graduates for their core product teams.',
    contactEmail: 'campus@northstar.tech', archived: false, createdAt: '2026-08-01T00:00:00Z',
  },
  {
    id: 'comp-2', name: 'Infosys Ltd.', industry: 'IT Services & Consulting',
    location: 'Mysuru, Karnataka', website: 'infosys.com',
    description: 'Infosys is a global leader in next-generation digital services and consulting. They recruit engineering graduates for their Systems Engineer programme across multiple locations.',
    contactEmail: 'campus@infosys.com', archived: false, createdAt: '2026-08-05T00:00:00Z',
  },
  {
    id: 'comp-3', name: 'Wipro Technologies', industry: 'IT Services',
    location: 'Bengaluru, Karnataka', website: 'wipro.com',
    description: 'Wipro is a leading global information technology, consulting and business process services company.',
    contactEmail: 'campus@wipro.com', archived: false, createdAt: '2026-08-10T00:00:00Z',
  },
  {
    id: 'comp-4', name: 'TCS Digital', industry: 'IT Services & Consulting',
    location: 'Pune, Maharashtra', website: 'tcs.com',
    description: 'TCS Digital is the digital transformation arm of Tata Consultancy Services, focusing on data analytics, AI, and digital engineering.',
    contactEmail: 'campus@tcs.com', archived: false, createdAt: '2026-08-15T00:00:00Z',
  },
  {
    id: 'comp-5', name: 'Capgemini', industry: 'Consulting & IT',
    location: 'Bengaluru, Karnataka', website: 'capgemini.com',
    description: 'Capgemini is a global leader in partnering with companies to transform and manage their business by harnessing the power of technology.',
    contactEmail: 'campus@capgemini.com', archived: false, createdAt: '2026-09-01T00:00:00Z',
  },
];

// ─── Placement Drives ─────────────────────────────────────────────────────────
const now = new Date();
const daysFromNow = (n: number) => new Date(now.getTime() + n * 86400000).toISOString();
const daysAgo = (n: number) => new Date(now.getTime() - n * 86400000).toISOString();

export const mockDrives: PlacementDrive[] = [
  {
    id: 'drive-1', companyId: 'comp-1',
    jobTitle: 'Graduate Software Engineer', jobDescription: 'Join our core product team to build scalable backend services using Java and Spring Boot. You will work on microservices, REST APIs, and database design for our logistics platform.',
    employmentType: 'Full-Time', location: 'Bengaluru, Karnataka',
    ctc: '8.5 LPA', vacancies: 15,
    applicationOpenDate: daysAgo(10), applicationDeadline: daysFromNow(20),
    eligibleDepartmentIds: ['dept-cse', 'dept-ise'],
    graduationYear: 2027, minimumCgpa: 7.5, maximumBacklogs: 0,
    requiredSkills: ['Java', 'Spring Boot', 'SQL', 'REST APIs', 'Git'],
    rounds: [
      { id: 'r1-1', driveId: 'drive-1', name: 'Online Assessment', order: 1, scheduledDate: daysFromNow(5), instructions: 'Aptitude and coding test on HackerRank platform. 90 minutes.' },
      { id: 'r1-2', driveId: 'drive-1', name: 'Technical Interview', order: 2, scheduledDate: daysFromNow(12), instructions: 'Java, Spring Boot, and data structures. 60 minutes via video call.' },
      { id: 'r1-3', driveId: 'drive-1', name: 'HR Interview', order: 3, instructions: 'Culture fit and compensation discussion.' },
    ],
    status: 'OPEN', createdAt: daysAgo(15), updatedAt: daysAgo(10),
  },
  {
    id: 'drive-2', companyId: 'comp-2',
    jobTitle: 'Systems Engineer', jobDescription: 'As a Systems Engineer at Infosys, you will work on large-scale enterprise projects, developing and maintaining software systems for global clients across domains.',
    employmentType: 'Full-Time', location: 'Mysuru, Karnataka',
    ctc: '7.0 LPA', vacancies: 30,
    applicationOpenDate: daysAgo(5), applicationDeadline: daysFromNow(15),
    eligibleDepartmentIds: ['dept-cse', 'dept-ise', 'dept-ece'],
    graduationYear: 2027, minimumCgpa: 7.0, maximumBacklogs: 0,
    requiredSkills: ['Java', 'SQL', 'Git', 'Linux'],
    rounds: [
      { id: 'r2-1', driveId: 'drive-2', name: 'InfyTQ Assessment', order: 1, instructions: 'Complete InfyTQ certification beforehand.' },
      { id: 'r2-2', driveId: 'drive-2', name: 'Technical Interview', order: 2 },
      { id: 'r2-3', driveId: 'drive-2', name: 'HR Interview', order: 3 },
    ],
    status: 'OPEN', createdAt: daysAgo(10), updatedAt: daysAgo(5),
  },
  {
    id: 'drive-3', companyId: 'comp-3',
    jobTitle: 'Software Developer', jobDescription: 'Wipro recruits engineering graduates for their WILP programme, offering project roles in software development, testing, and digital transformation.',
    employmentType: 'Full-Time', location: 'Bengaluru, Karnataka',
    ctc: '6.5 LPA', vacancies: 25,
    applicationOpenDate: daysAgo(60), applicationDeadline: daysAgo(10),
    eligibleDepartmentIds: ['dept-cse', 'dept-ise', 'dept-ece', 'dept-mech'],
    graduationYear: 2027, minimumCgpa: 6.5, maximumBacklogs: 1,
    requiredSkills: ['Java', 'SQL', 'Git'],
    rounds: [
      { id: 'r3-1', driveId: 'drive-3', name: 'Written Test', order: 1 },
      { id: 'r3-2', driveId: 'drive-3', name: 'Technical Interview', order: 2 },
    ],
    status: 'CLOSED', createdAt: daysAgo(65), updatedAt: daysAgo(10),
  },
  {
    id: 'drive-4', companyId: 'comp-4',
    jobTitle: 'Data Analyst', jobDescription: 'TCS Digital is looking for Data Analysts to join their AI and analytics practice. You will work with large datasets to generate business insights using Python and SQL.',
    employmentType: 'Full-Time', location: 'Pune, Maharashtra',
    ctc: '7.5 LPA', vacancies: 10,
    applicationOpenDate: daysAgo(3), applicationDeadline: daysFromNow(12),
    eligibleDepartmentIds: ['dept-cse', 'dept-ise'],
    graduationYear: 2027, minimumCgpa: 7.25, maximumBacklogs: 0,
    requiredSkills: ['Python', 'SQL', 'Pandas', 'Statistics', 'Excel'],
    rounds: [
      { id: 'r4-1', driveId: 'drive-4', name: 'Technical Assessment', order: 1, instructions: 'SQL and Python coding questions. 2 hours.' },
      { id: 'r4-2', driveId: 'drive-4', name: 'Case Study Round', order: 2 },
      { id: 'r4-3', driveId: 'drive-4', name: 'HR Discussion', order: 3 },
    ],
    status: 'OPEN', createdAt: daysAgo(8), updatedAt: daysAgo(3),
  },
  {
    id: 'drive-5', companyId: 'comp-5',
    jobTitle: 'Full Stack Developer', jobDescription: 'Capgemini is hiring Full Stack Developers for their digital engineering projects. You will build end-to-end web applications using React and Spring Boot.',
    employmentType: 'Full-Time', location: 'Bengaluru, Karnataka',
    ctc: '9.0 LPA', vacancies: 8,
    applicationOpenDate: daysFromNow(5), applicationDeadline: daysFromNow(35),
    eligibleDepartmentIds: ['dept-cse', 'dept-ise'],
    graduationYear: 2027, minimumCgpa: 7.0, maximumBacklogs: 0,
    requiredSkills: ['React', 'TypeScript', 'Spring Boot', 'SQL', 'Git'],
    rounds: [],
    status: 'DRAFT', createdAt: daysAgo(2), updatedAt: daysAgo(1),
  },
];

// ─── Applications ─────────────────────────────────────────────────────────────
export const mockApplications: Application[] = [
  // Student 1 (Rahul) - applied to drives 1, 2, 3
  {
    id: 'app-1', studentId: 'student-1', driveId: 'drive-1',
    status: 'SHORTLISTED',
    statusHistory: [
      { status: 'APPLIED', timestamp: daysAgo(8), note: 'Application submitted.' },
      { status: 'UNDER_REVIEW', timestamp: daysAgo(6), note: 'Application under review by placement team.' },
      { status: 'SHORTLISTED', timestamp: daysAgo(3), note: 'Shortlisted by company based on profile review.' },
    ],
    appliedAt: daysAgo(8), updatedAt: daysAgo(3),
    officerNote: 'Strong Java profile. Recommended for technical round.',
  },
  {
    id: 'app-2', studentId: 'student-1', driveId: 'drive-2',
    status: 'INTERVIEW',
    statusHistory: [
      { status: 'APPLIED', timestamp: daysAgo(4), note: 'Application submitted.' },
      { status: 'UNDER_REVIEW', timestamp: daysAgo(3) },
      { status: 'SHORTLISTED', timestamp: daysAgo(2) },
      { status: 'INTERVIEW', timestamp: daysAgo(1), note: 'Technical interview scheduled for the upcoming week.' },
    ],
    appliedAt: daysAgo(4), updatedAt: daysAgo(1),
  },
  {
    id: 'app-3', studentId: 'student-1', driveId: 'drive-3',
    status: 'SELECTED',
    statusHistory: [
      { status: 'APPLIED', timestamp: daysAgo(55) },
      { status: 'UNDER_REVIEW', timestamp: daysAgo(50) },
      { status: 'SHORTLISTED', timestamp: daysAgo(40) },
      { status: 'ASSESSMENT', timestamp: daysAgo(35), note: 'Written test completed.' },
      { status: 'INTERVIEW', timestamp: daysAgo(28) },
      { status: 'SELECTED', timestamp: daysAgo(15), note: 'Company has communicated selection.' },
    ],
    appliedAt: daysAgo(55), updatedAt: daysAgo(15),
    offerDetails: { package: '6.5 LPA', role: 'Software Developer', offerDate: daysAgo(12), offerStatus: 'EXTENDED' },
  },
  // Student 2 (Ananya)
  {
    id: 'app-4', studentId: 'student-2', driveId: 'drive-1',
    status: 'UNDER_REVIEW',
    statusHistory: [
      { status: 'APPLIED', timestamp: daysAgo(7) },
      { status: 'UNDER_REVIEW', timestamp: daysAgo(5) },
    ],
    appliedAt: daysAgo(7), updatedAt: daysAgo(5),
  },
  // Student 3 (Karthik)
  {
    id: 'app-5', studentId: 'student-3', driveId: 'drive-2',
    status: 'APPLIED',
    statusHistory: [{ status: 'APPLIED', timestamp: daysAgo(3) }],
    appliedAt: daysAgo(3), updatedAt: daysAgo(3),
  },
  {
    id: 'app-6', studentId: 'student-3', driveId: 'drive-4',
    status: 'APPLIED',
    statusHistory: [{ status: 'APPLIED', timestamp: daysAgo(2) }],
    appliedAt: daysAgo(2), updatedAt: daysAgo(2),
  },
  // Student 4 (Meghana - ISE)
  {
    id: 'app-7', studentId: 'student-4', driveId: 'drive-2',
    status: 'SHORTLISTED',
    statusHistory: [
      { status: 'APPLIED', timestamp: daysAgo(4) },
      { status: 'UNDER_REVIEW', timestamp: daysAgo(3) },
      { status: 'SHORTLISTED', timestamp: daysAgo(1) },
    ],
    appliedAt: daysAgo(4), updatedAt: daysAgo(1),
  },
  {
    id: 'app-8', studentId: 'student-4', driveId: 'drive-4',
    status: 'APPLIED',
    statusHistory: [{ status: 'APPLIED', timestamp: daysAgo(2) }],
    appliedAt: daysAgo(2), updatedAt: daysAgo(2),
  },
  // Student 5 (Siddharth)
  {
    id: 'app-9', studentId: 'student-5', driveId: 'drive-1',
    status: 'REJECTED',
    statusHistory: [
      { status: 'APPLIED', timestamp: daysAgo(7) },
      { status: 'UNDER_REVIEW', timestamp: daysAgo(5) },
      { status: 'REJECTED', timestamp: daysAgo(2), note: 'Did not meet company requirements at profile screening.' },
    ],
    appliedAt: daysAgo(7), updatedAt: daysAgo(2),
  },
  // Student 7 (Preethi - ECE)
  {
    id: 'app-10', studentId: 'student-7', driveId: 'drive-2',
    status: 'APPLIED',
    statusHistory: [{ status: 'APPLIED', timestamp: daysAgo(4) }],
    appliedAt: daysAgo(4), updatedAt: daysAgo(4),
  },
];

// ─── Notifications ────────────────────────────────────────────────────────────
export const mockNotifications: Notification[] = [
  // Student 1 notifications
  {
    id: 'notif-s1-1', userId: 'user-s1', title: 'Shortlisted — Northstar Technologies',
    message: 'Congratulations! You have been shortlisted for the Graduate Software Engineer role at Northstar Technologies. The technical interview is being scheduled.',
    type: 'APPLICATION', read: false, createdAt: daysAgo(3), driveId: 'drive-1', applicationId: 'app-1',
  },
  {
    id: 'notif-s1-2', userId: 'user-s1', title: 'Interview Scheduled — Infosys Ltd.',
    message: 'Your technical interview for the Systems Engineer role at Infosys has been scheduled. Please check your application for details.',
    type: 'INTERVIEW', read: false, createdAt: daysAgo(1), driveId: 'drive-2', applicationId: 'app-2',
  },
  {
    id: 'notif-s1-3', userId: 'user-s1', title: 'New Drive — TCS Digital: Data Analyst',
    message: 'A new placement drive has been published by TCS Digital for the Data Analyst role. Check your eligibility and apply before the deadline.',
    type: 'DRIVE', read: true, createdAt: daysAgo(3), driveId: 'drive-4',
  },
  {
    id: 'notif-s1-4', userId: 'user-s1', title: 'Offer Extended — Wipro Technologies',
    message: 'An offer has been extended to you for the Software Developer role at Wipro Technologies. Package: 6.5 LPA. Please respond by the offer deadline.',
    type: 'OFFER', read: false, createdAt: daysAgo(12), driveId: 'drive-3', applicationId: 'app-3',
  },
  // HOD (CSE) notifications
  {
    id: 'notif-hod-1', userId: 'user-hod-1', title: '3 CSE Students Shortlisted',
    message: 'Three students from the CSE department have been shortlisted in ongoing placement drives. Review the Recruitment Monitoring section for details.',
    type: 'APPLICATION', read: false, createdAt: daysAgo(3),
  },
  {
    id: 'notif-hod-2', userId: 'user-hod-1', title: 'New Drive — Northstar Technologies',
    message: 'A new recruitment drive for Graduate Software Engineer has been published. CSE students are eligible. Deadline: 20 days from now.',
    type: 'DRIVE', read: true, createdAt: daysAgo(10), driveId: 'drive-1',
  },
  // Officer notifications
  {
    id: 'notif-off-1', userId: 'user-officer-1', title: '15 New Applications Received',
    message: 'Northstar Technologies drive has received 15 new applications in the last 24 hours.',
    type: 'APPLICATION', read: false, createdAt: daysAgo(1),
  },
  {
    id: 'notif-off-2', userId: 'user-officer-1', title: 'Drive Deadline Approaching — TCS Digital',
    message: 'The TCS Digital Data Analyst drive deadline is in 12 days. Currently 3 applications received.',
    type: 'DRIVE', read: true, createdAt: daysAgo(1), driveId: 'drive-4',
  },
];

// ─── Mutable Shared State ─────────────────────────────────────────────────────
export const mockState = {
  departments: mockDepartments as Department[],
  users: mockUsers as UserAccount[],
  students: mockStudents as StudentProfile[],
  hods: mockHods as HodProfile[],
  officers: [mockOfficer] as OfficerProfile[],
  resumes: mockResumes as Resume[],
  companies: mockCompanies as Company[],
  drives: mockDrives as PlacementDrive[],
  applications: mockApplications as Application[],
  notifications: mockNotifications as Notification[],
  roundResults: [] as import('../types').RoundResult[],
};
