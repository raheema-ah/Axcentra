import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, CalendarCheck, CalendarOff, Wallet,
  TrendingUp, FolderKanban, CheckSquare, Megaphone, FileText, BarChart3,
  Settings, LogOut, Layers, X, Bell
} from 'lucide-react';
import { clearSession } from '../../utils/api';
import { useBranding } from '../../context/BrandingContext';

const ManagerSidebar = ({ isOpen, onToggle }) => {
  const navigate = useNavigate();
  const { office } = useBranding();

  const menuItems = [
    { name: 'Dashboard',        icon: LayoutDashboard, path: '/manager/dashboard' },
    { name: 'Employees',        icon: Users,           path: '/manager/employees' },
    { name: 'Attendance',       icon: CalendarCheck,   path: '/manager/attendance' },
    { name: 'Leave Management', icon: CalendarOff,     path: '/manager/leaves' },
    { name: 'Payroll',          icon: Wallet,          path: '/manager/payroll' },
    { name: 'Tasks',            icon: CheckSquare,     path: '/manager/tasks' },
    { name: 'Performance',      icon: TrendingUp,      path: '/manager/performance' },
    { name: 'Projects',         icon: FolderKanban,    path: '/manager/projects' },
    { name: 'Announcements',    icon: Megaphone,       path: '/manager/announcements' },
    { name: 'Documents',        icon: FileText,        path: '/manager/documents' },
    { name: 'Notifications',    icon: Bell,            path: '/manager/notifications' },
    { name: 'Reports',          icon: BarChart3,       path: '/manager/reports' },
  ];

  const handleLogout = () => {
    clearSession();
    navigate('/');
  };

  const primaryColor = office?.primaryColor || '#2563eb';
  const secondaryColor = office?.secondaryColor || '#7c3aed';

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={onToggle}
        />
      )}

      <aside
        className={`w-64 bg-white border-r border-slate-200 h-screen max-h-screen flex flex-col fixed left-0 top-0 bottom-0 z-40 transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* ── Logo Area ── */}
        <div
          className="flex items-center justify-between px-4 py-4 border-b border-slate-100 shrink-0"
          style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
        >
          <div className="flex items-center gap-2 min-w-0">
            {office?.logo ? (
              <img src={office.logo} alt="Logo" className="w-8 h-8 rounded-lg object-cover shrink-0" />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5 text-white" />
              </div>
            )}
            <div className="min-w-0">
              <span className="text-sm font-bold tracking-tight text-white block truncate">
                {office?.officeName || 'Manager Portal'}
              </span>
              <span className="text-[9px] text-white/70 font-medium tracking-widest uppercase truncate block">
                {office?.companyName}
              </span>
            </div>
          </div>
          <button onClick={onToggle} className="lg:hidden p-1 text-white/70 hover:text-white shrink-0 ml-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Navigation (scrollable) ── */}
        <nav className="flex-1 overflow-y-auto py-3 px-2.5">
          <div className="space-y-0.5">
            {menuItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => { if (isOpen) onToggle(); }}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 ${
                    isActive ? 'text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                  }`
                }
                style={({ isActive }) =>
                  isActive ? { backgroundColor: primaryColor } : {}
                }
              >
                <item.icon className="w-4.5 h-4.5 shrink-0" />
                <span className="truncate">{item.name}</span>
              </NavLink>
            ))}
          </div>
        </nav>

       
      </aside>
    </>
  );
};

export default ManagerSidebar;
