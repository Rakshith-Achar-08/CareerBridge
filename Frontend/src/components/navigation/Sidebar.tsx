import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export interface NavItem {
  label: string;
  to: string;
  icon: string;
}

interface SidebarProps {
  nav: NavItem[];
  portalLabel: string;
  roleLabel: string;
}

function CBLogo() {
  return (
    <svg viewBox="0 0 28 28" fill="none" width={22} height={22} aria-hidden>
      <rect x="1.5" y="1.5" width="25" height="25" rx="3" stroke="currentColor" strokeWidth="1.75"/>
      <path d="M6.5 20V13.5C6.5 11.2909 8.29086 9.5 10.5 9.5H17.5C19.7091 9.5 21.5 11.2909 21.5 13.5V20M14 9.5V20M5.5 20H22.5" stroke="currentColor" strokeWidth="1.75"/>
    </svg>
  );
}

export function Sidebar({ nav, portalLabel, roleLabel }: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navContent = (
    <>
      <nav className="flex-1 py-4 px-3 space-y-0.5" aria-label="Sidebar">
        {nav.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to.endsWith('dashboard')}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded text-[12px] font-medium transition-colors duration-150 ${
                isActive
                  ? 'bg-[#111111] text-white'
                  : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#111111]'
              }`
            }
          >
            <span className="text-[14px] leading-none w-4 text-center">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-[#E4E4E7] p-4 space-y-3">
        <div>
          <div className="text-[11px] font-semibold text-[#111111] leading-tight truncate">{user?.name}</div>
          <div className="font-mono text-[9px] text-[#52525B] mt-0.5">{roleLabel}</div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full text-left font-mono text-[9px] font-semibold tracking-wider uppercase text-[#52525B] hover:text-[#111111] transition-colors py-1"
        >
          → Sign Out
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden sticky top-0 z-30 bg-white border-b border-[#E4E4E7] h-14 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CBLogo />
          <div>
            <div className="text-[13px] font-black tracking-tight leading-none">CareerBridge</div>
            <div className="font-mono text-[8px] font-semibold tracking-wider text-[#52525B] uppercase mt-0.5">{portalLabel}</div>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(o => !o)}
          className="px-2.5 py-1.5 border border-[#D4D4D8] rounded font-mono text-[10px] font-semibold"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? 'Close ✕' : 'Menu ☰'}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 top-14 z-40 bg-white border-t border-[#E4E4E7] flex flex-col overflow-y-auto">
          {navContent}
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-56 flex-shrink-0 h-screen sticky top-0 flex-col bg-white border-r border-[#E4E4E7] overflow-y-auto">
        <div className="flex items-center gap-2.5 px-5 h-16 border-b border-[#E4E4E7]">
          <CBLogo />
          <div>
            <div className="text-[13px] font-black tracking-tight leading-none">CareerBridge</div>
            <div className="font-mono text-[8px] font-semibold tracking-wider text-[#52525B] uppercase mt-0.5">{portalLabel}</div>
          </div>
        </div>
        {navContent}
      </aside>
    </>
  );
}
