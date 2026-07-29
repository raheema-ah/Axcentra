import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import {
  LayoutDashboard, CalendarCheck, CalendarOff, Wallet,
  CheckSquare, FolderKanban, FileText, Calendar, MessageSquare,
  Layers, X, Bell, TrendingUp
} from 'lucide-react';
import { getSession } from '../../utils/api';
import { useBranding } from '../../context/BrandingContext';
import EmployeeTopNavbar from './EmployeeTopNavbar';

const EmployeeLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const session = getSession();
  const { office } = useBranding();

  const menuItems = [
    { name: 'Dashboard',     icon: LayoutDashboard, path: '/employee/dashboard' },
    { name: 'Attendance',    icon: CalendarCheck,   path: '/employee/attendance' },
    { name: 'Leave',         icon: CalendarOff,     path: '/employee/leaves' },
    { name: 'Salary',        icon: Wallet,          path: '/employee/salary' },
    { name: 'Tasks',         icon: CheckSquare,     path: '/employee/tasks' },
    { name: 'Projects',      icon: FolderKanban,    path: '/employee/projects' },
    { name: 'Documents',     icon: FileText,        path: '/employee/documents' },
    { name: 'Performance',   icon: TrendingUp,      path: '/employee/performance' },
    { name: 'Notifications', icon: Bell,            path: '/employee/notifications' },
    { name: 'Holidays',      icon: Calendar,        path: '/employee/holidays' },
    { name: 'Feedback',      icon: MessageSquare,   path: '/employee/feedback' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`w-64 bg-white border-r border-slate-200 h-screen max-h-screen flex flex-col fixed left-0 top-0 bottom-0 z-40 transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100">
          <div className="flex items-center gap-2 text-blue-600">
            {office.logo ? (
              <img src={office.logo} alt="Logo" className="w-8 h-8 rounded-lg object-cover" />
            ) : (
              <Layers className="w-6 h-6 text-blue-600" />
            )}
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-800">{office.officeName || 'Office'}</span>
              <span className="block text-[10px] text-blue-500 font-medium -mt-1 tracking-widest uppercase truncate max-w-37.5">{office.companyName || 'Axcentra'}</span>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto py-4 px-3">
          <div className="space-y-1">
            {menuItems.map(item => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 ${isActive ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'text-slate-600 hover:bg-blue-50 hover:text-blue-600'}`}
              >
                <item.icon className="w-5 h-5 shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            ))}
          </div>
        </div>
        {/* Simple Footer showing office code */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 text-xs text-slate-400 text-center">
          Office: {session?.officeCode || 'AX-001'}
        </div>
      </aside>

      {/* Top Navbar */}
      <EmployeeTopNavbar onMenuToggle={() => setSidebarOpen(true)} />

      {/* Main Content Area */}
      <main className="lg:pl-64 pt-16 min-h-screen bg-slate-50 dark:bg-slate-900">
        <div className="p-4 md:p-6 pb-12">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default EmployeeLayout;
