import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './app/providers/AuthProvider';
import { AcademicLayout } from './layouts/AcademicLayout';
import { ManagementLayout } from './layouts/ManagementLayout';

import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Academic Portal — Student
import StudentDashboard from './pages/academic/student/StudentDashboard';
import StudentDrives from './pages/academic/student/StudentDrives';
import DriveDetailPage from './pages/academic/student/DriveDetailPage';
import StudentApplications from './pages/academic/student/StudentApplications';
import StudentInterviews from './pages/academic/student/StudentInterviews';
import StudentProfilePage from './pages/academic/student/StudentProfilePage';
import StudentResumePage from './pages/academic/student/StudentResumePage';
import StudentNotifications from './pages/academic/student/StudentNotifications';

// Academic Portal — HOD
import HodDashboard from './pages/academic/hod/HodDashboard';
import HodStudentDirectory from './pages/academic/hod/HodStudentDirectory';
import HodStudentDetails from './pages/academic/hod/HodStudentDetails';
import HodAcademicPerformance from './pages/academic/hod/HodAcademicPerformance';
import HodEligibilityMonitoring from './pages/academic/hod/HodEligibilityMonitoring';
import HodRecruitmentMonitoring from './pages/academic/hod/HodRecruitmentMonitoring';
import HodSkillDevelopment from './pages/academic/hod/HodSkillDevelopment';
import HodReports from './pages/academic/hod/HodReports';
import HodNotifications from './pages/academic/hod/HodNotifications';

// Management Portal — Placement Officer
import OfficerDashboard from './pages/management/officer/OfficerDashboard';
import OfficerCompanies from './pages/management/officer/OfficerCompanies';
import OfficerDrives from './pages/management/officer/OfficerDrives';
import OfficerApplicants from './pages/management/officer/OfficerApplicants';
import OfficerRounds from './pages/management/officer/OfficerRounds';
import OfficerResults from './pages/management/officer/OfficerResults';
import OfficerAnalytics from './pages/management/officer/OfficerAnalytics';
import OfficerReports from './pages/management/officer/OfficerReports';
import OfficerNotifications from './pages/management/officer/OfficerNotifications';
import OfficerProfile from './pages/management/officer/OfficerProfile';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />

        {/* Auth Entry Points (Exactly 2 Portals) */}
        <Route path="/academic/login" element={<LoginPage portal="academic" />} />
        <Route path="/academic/register" element={<RegisterPage />} />
        <Route path="/management/login" element={<LoginPage portal="management" />} />

        {/* Academic Portal — Student Routes */}
        <Route element={<AcademicLayout requiredRole="STUDENT" />}>
          <Route path="/academic/student/dashboard" element={<StudentDashboard />} />
          <Route path="/academic/student/drives" element={<StudentDrives />} />
          <Route path="/academic/student/drives/:driveId" element={<DriveDetailPage />} />
          <Route path="/academic/student/applications" element={<StudentApplications />} />
          <Route path="/academic/student/interviews" element={<StudentInterviews />} />
          <Route path="/academic/student/profile" element={<StudentProfilePage />} />
          <Route path="/academic/student/resume" element={<StudentResumePage />} />
          <Route path="/academic/student/notifications" element={<StudentNotifications />} />
        </Route>

        {/* Academic Portal — HOD Routes */}
        <Route element={<AcademicLayout requiredRole="HOD" />}>
          <Route path="/academic/hod/dashboard" element={<HodDashboard />} />
          <Route path="/academic/hod/students" element={<HodStudentDirectory />} />
          <Route path="/academic/hod/students/:studentId" element={<HodStudentDetails />} />
          <Route path="/academic/hod/performance" element={<HodAcademicPerformance />} />
          <Route path="/academic/hod/eligibility" element={<HodEligibilityMonitoring />} />
          <Route path="/academic/hod/recruitment" element={<HodRecruitmentMonitoring />} />
          <Route path="/academic/hod/skills" element={<HodSkillDevelopment />} />
          <Route path="/academic/hod/reports" element={<HodReports />} />
          <Route path="/academic/hod/notifications" element={<HodNotifications />} />
        </Route>

        {/* Management Portal — Placement Officer Routes */}
        <Route element={<ManagementLayout />}>
          <Route path="/management/officer/dashboard" element={<OfficerDashboard />} />
          <Route path="/management/officer/companies" element={<OfficerCompanies />} />
          <Route path="/management/officer/drives" element={<OfficerDrives />} />
          <Route path="/management/officer/applicants" element={<OfficerApplicants />} />
          <Route path="/management/officer/rounds" element={<OfficerRounds />} />
          <Route path="/management/officer/results" element={<OfficerResults />} />
          <Route path="/management/officer/analytics" element={<OfficerAnalytics />} />
          <Route path="/management/officer/reports" element={<OfficerReports />} />
          <Route path="/management/officer/notifications" element={<OfficerNotifications />} />
          <Route path="/management/officer/profile" element={<OfficerProfile />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
