import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Building2, ClipboardList, CheckSquare, CalendarOff,
  Layers, X, Users, UserCog, Bell
} from 'lucide-react';
import { useBranding } from '../../context/BrandingContext';

const AdminSidebar = ({ isOpen, onToggle }) => {
  const { office } = useBranding();

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
    { name: 'Dept. Requests', icon: ClipboardList, path: '/admin/office-requests' },
    { name: 'Dept. Management', icon: Building2, path: '/admin/offices' },
    { name: 'Managers', icon: UserCog, path: '/admin/managers' },
    { name: 'Employees', icon: Users, path: '/admin/employees' },
    { name: 'Project Management', icon: CheckSquare, path: '/admin/tasks' },
    { name: 'Leave Management', icon: CalendarOff, path: '/admin/leaves' },
    { name: 'Notifications', icon: Bell, path: '/admin/notifications' },
  ];

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={onToggle} />
      )}

      <aside
        className={`w-64 bg-slate-900 h-screen max-h-screen flex flex-col fixed left-0 top-0 bottom-0 z-40 transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Branding */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            {office.logo ? (
              <img src={office.logo} alt="Logo" className="w-8 h-8 rounded-lg object-cover" />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-md">
                <Layers className="w-4 h-4 text-white" />
              </div>
            )}
            <div>
              <span className="text-base font-bold tracking-tight text-white">{office.officeName || 'AXCENTRA'}</span>
              <span className="block text-[9px] text-purple-400 font-medium -mt-0.5 tracking-widest uppercase truncate max-w-30">{office.companyName || 'Super Admin'}</span>
            </div>
          </div>
          <button onClick={onToggle} className="lg:hidden p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-4 px-3">
          <div className="space-y-1.5">
            {menuItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => { if (isOpen) onToggle(); }}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-linear-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-purple-500/20'
                      : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
                  }`
                }
              >
                <item.icon className="w-5 h-5 shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            ))}
          </div>
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-slate-800 text-center shrink-0">
          <p className="text-[11px] text-slate-500 font-medium">AXCENTRA Enterprise v2.5</p>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
