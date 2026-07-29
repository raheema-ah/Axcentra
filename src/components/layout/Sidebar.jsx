import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Building2, 
  CalendarCheck, 
  CalendarOff, 
  Wallet, 
  TrendingUp, 
  FolderKanban, 
  CheckSquare, 
  Megaphone, 
  FileText, 
  BarChart3, 
  UserCog, 
  Settings, 
  LogOut,
  Layers
} from 'lucide-react';

const Sidebar = () => {
  const navigate = useNavigate();
  const menuItems = [
    { name: 'dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
    { name: 'employees', icon: Users, path: '/admin/employees' },
    { name: 'Departments', icon: Building2, path: '/admin/departments' },
    { name: 'Attendance', icon: CalendarCheck, path: '/admin/attendance' },
    { name: 'Leave Management', icon: CalendarOff, path: '/admin/leaves' },
    { name: 'Payroll', icon: Wallet, path: '/admin/payroll' },
    { name: 'Performance', icon: TrendingUp, path: '/admin/performance' },
    { name: 'Projects', icon: FolderKanban, path: '/admin/projects' },
    { name: 'Tasks', icon: CheckSquare, path: '/admin/tasks' },
    { name: 'Announcements', icon: Megaphone, path: '/admin/announcements' },
    { name: 'Documents', icon: FileText, path: '/admin/documents' },
    { name: 'Reports', icon: BarChart3, path: '/admin/reports' },
    { name: 'User Management', icon: UserCog, path: '/admin/users' },
    { name: 'Settings', icon: Settings, path: '/admin/settings' }
  ];

  const handleLogout = () => {
    localStorage.removeItem("axcentra_user");
    navigate("/");
  };

  return (
    <aside className="w-64 bg-white border-r border-slate-200 h-screen flex flex-col fixed left-0 top-0 z-20">
      {/* Logo Area */}
      <div className="h-16 flex items-center px-6 border-b border-slate-100">
        <div className="flex items-center gap-2 text-blue-600">
          <Layers className="w-6 h-6" />
          <span className="text-xl font-bold tracking-tight text-slate-800">AXCENTRA</span>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-4 px-3 custom-scrollbar">
        <div className="space-y-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'text-slate-600 hover:bg-blue-50 hover:text-blue-600'
                }`
              }
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </div>
      </div>

      {/* Bottom Action */}
      <div className="p-4 border-t border-slate-100 bg-white">
        <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors duration-200 w-full cursor-pointer">
          <LogOut className="w-5 h-5 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
