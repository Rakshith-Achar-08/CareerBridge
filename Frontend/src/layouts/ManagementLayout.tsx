import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Sidebar } from '../components/navigation/Sidebar';

const OFFICER_NAV = [
  { label: 'Overview', to: '/management/officer/dashboard', icon: '◎' },
  { label: 'Companies', to: '/management/officer/companies', icon: '⊡' },
  { label: 'Placement Drives', to: '/management/officer/drives', icon: '◷' },
  { label: 'Applicants', to: '/management/officer/applicants', icon: '◈' },
  { label: 'Recruitment Rounds', to: '/management/officer/rounds', icon: '◰' },
  { label: 'Results & Offers', to: '/management/officer/results', icon: '◉' },
  { label: 'Analytics', to: '/management/officer/analytics', icon: '▦' },
  { label: 'Reports', to: '/management/officer/reports', icon: '◳' },
  { label: 'Notifications', to: '/management/officer/notifications', icon: '◑' },
  { label: 'Account', to: '/management/officer/profile', icon: '○' },
];

export function ManagementLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-5 h-5 border-2 border-[#111111] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/management/login" replace />;
  if (user.role !== 'PLACEMENT_OFFICER') {
    if (user.role === 'STUDENT') return <Navigate to="/academic/student/dashboard" replace />;
    if (user.role === 'HOD') return <Navigate to="/academic/hod/dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[#F4F4F5]">
      <Sidebar nav={OFFICER_NAV} portalLabel="MANAGEMENT PORTAL" roleLabel="PLACEMENT OFFICER" />
      <main className="flex-1 overflow-auto min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
