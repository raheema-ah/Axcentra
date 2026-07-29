import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import ManagerSidebar from './ManagerSidebar';
import ManagerTopNavbar from './ManagerTopNavbar';

const ManagerLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <ManagerSidebar isOpen={sidebarOpen} onToggle={toggleSidebar} />
      <ManagerTopNavbar onMenuToggle={toggleSidebar} />
      <main className="lg:pl-64 pt-16 min-h-screen bg-slate-50 dark:bg-slate-900">
        <div className="p-4 md:p-6 pb-12">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default ManagerLayout;
