import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Sidebar } from '../components/navigation/Sidebar';
import type { UserRole } from '../types';

const STUDENT_NAV = [
  { label: 'Overview', to: '/academic/student/dashboard', icon: '◎' },
  { label: 'Find Opportunities', to: '/academic/student/drives', icon: '⊡' },
  { label: 'My Applications', to: '/academic/student/applications', icon: '◷' },
  { label: 'Interviews & Rounds', to: '/academic/student/interviews', icon: '◰' },
  { label: 'My Profile', to: '/academic/student/profile', icon: '◈' },
  { label: 'My Resume', to: '/academic/student/resume', icon: '◳' },
  { label: 'Notifications', to: '/academic/student/notifications', icon: '◉' },
];

const HOD_NAV = [
  { label: 'Department Overview', to: '/academic/hod/dashboard', icon: '◎' },
  { label: 'Student Directory', to: '/academic/hod/students', icon: '◈' },
  { label: 'Academic Performance', to: '/academic/hod/performance', icon: '▦' },
  { label: 'Eligibility Monitoring', to: '/academic/hod/eligibility', icon: '◉' },
  { label: 'Recruitment Monitoring', to: '/academic/hod/recruitment', icon: '◷' },
  { label: 'Skill Development', to: '/academic/hod/skills', icon: '◰' },
  { label: 'Department Reports', to: '/academic/hod/reports', icon: '◳' },
  { label: 'Notifications', to: '/academic/hod/notifications', icon: '◑' },
];

interface AcademicLayoutProps {
  requiredRole: UserRole | UserRole[];
}

export function AcademicLayout({ requiredRole }: AcademicLayoutProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-5 h-5 border-2 border-[#111111] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/academic/login" replace />;

  const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
  if (!roles.includes(user.role)) {
    if (user.role === 'PLACEMENT_OFFICER') return <Navigate to="/management/officer/dashboard" replace />;
    if (user.role === 'STUDENT') return <Navigate to="/academic/student/dashboard" replace />;
    if (user.role === 'HOD') return <Navigate to="/academic/hod/dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  const nav = user.role === 'HOD' ? HOD_NAV : STUDENT_NAV;
  const roleLabel = user.role === 'HOD' ? 'HEAD OF DEPARTMENT' : 'STUDENT';

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[#F4F4F5]">
      <Sidebar nav={nav} portalLabel="ACADEMIC PORTAL" roleLabel={roleLabel} />
      <main className="flex-1 overflow-auto min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
