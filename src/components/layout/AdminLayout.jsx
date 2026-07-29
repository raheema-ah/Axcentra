import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminTopNavbar from './AdminTopNavbar';

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100">
      <AdminSidebar isOpen={sidebarOpen} onToggle={toggleSidebar} />
      <AdminTopNavbar onMenuToggle={toggleSidebar} />
      <main className="lg:pl-64 pt-16 min-h-screen bg-slate-100 dark:bg-slate-900">
        <div className="p-4 md:p-6 pb-12">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
