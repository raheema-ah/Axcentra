import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Auth from "./pages/Auth";
import EmployeeRegister from "./pages/EmployeeRegister";
import ManagerRegister from "./pages/ManagerRegister";
import { BrandingProvider } from "./context/BrandingContext";

import ManagerNotifications from "./pages/manager/Notifications";

// Manager Layout & Pages (formerly Admin)
import ManagerLayout from "./components/layout/ManagerLayout";
import ManagerDashboard from "./pages/manager/Dashboard";
import Employees from "./pages/manager/Employees";
import Departments from "./pages/manager/Departments";
import Attendance from "./pages/manager/Attendance";
import Leaves from "./pages/manager/Leaves";
import Payroll from "./pages/manager/Payroll";
import Tasks from "./pages/manager/Tasks";
import Projects from "./pages/manager/Projects";
import Announcements from "./pages/manager/Announcements";
import Documents from "./pages/manager/Documents";
import Reports from "./pages/manager/Reports";
import UserManagement from "./pages/manager/UserManagement";
import Settings from "./pages/manager/Settings";
import Performance from "./pages/manager/Performance";

// Super Admin Layout & Pages
import AdminLayout from "./components/layout/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import OfficeRequests from "./pages/admin/OfficeRequests";
import OfficeManagement from "./pages/admin/OfficeManagement";
import Managers from "./pages/admin/Managers";
import AdminEmployees from "./pages/admin/AdminEmployees";
import OfficeWebsite from "./pages/admin/OfficeWebsite";
import AdminNotifications from "./pages/admin/AdminNotifications";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminProfile from "./pages/admin/AdminProfile";
import AdminTaskManagement from "./pages/admin/AdminTaskManagement";
import AdminLeaves from "./pages/admin/AdminLeaves";

// Employee Layout & Pages
import EmployeeLayout from "./components/layout/EmployeeLayout";
import EmployeeDashboard from "./pages/employee/Dashboard";
import Profile from "./pages/employee/Profile";
import EmployeeAttendance from "./pages/employee/Attendance";
import EmployeeLeaves from "./pages/employee/Leaves";
import EmployeeSalary from "./pages/employee/Salary";
import EmployeeTasks from "./pages/employee/Tasks";
import EmployeeProjects from "./pages/employee/Projects";
import EmployeeDocuments from "./pages/employee/Documents";
import Notifications from "./pages/employee/Notifications";
import Holidays from "./pages/employee/Holidays";
import Feedback from "./pages/employee/Feedback";
import EmployeePerformance from "./pages/employee/Performance";

// Public Branded Office Website Template
import OfficeWebsiteTemplate from "./pages/OfficeWebsiteTemplate";

// Authentication guards
import { getSession } from "./utils/api";

const RequireAuth = ({ children, allowedRoles }) => {
  const session = getSession();
  if (!session) return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(session.role)) {
    // Route matching defaults
    if (session.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (session.role === 'manager') return <Navigate to="/manager/dashboard" replace />;
    return <Navigate to="/employee/dashboard" replace />;
  }
  return children;
};

function App() {
  return (
    <BrandingProvider>
      <BrowserRouter>
        <Routes>
          {/* Auth */}
          <Route path="/" element={<Auth />} />
          <Route path="/register/employee" element={<EmployeeRegister />} />
          <Route path="/register/manager" element={<ManagerRegister />} />

          {/* Public Office Website */}
          <Route path="/office/:officeCode" element={<OfficeWebsiteTemplate />} />

          {/* Super Admin Routes */}
          <Route path="/admin" element={
            <RequireAuth allowedRoles={['admin']}>
              <AdminLayout />
            </RequireAuth>
          }>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="office-requests" element={<OfficeRequests />} />
            <Route path="offices" element={<OfficeManagement />} />
            <Route path="managers" element={<Managers />} />
            <Route path="employees" element={<AdminEmployees />} />
            <Route path="tasks" element={<AdminTaskManagement />} />
            <Route path="leaves" element={<AdminLeaves />} />
            <Route path="office-website" element={<OfficeWebsite />} />
            <Route path="notifications" element={<AdminNotifications />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="profile" element={<AdminProfile />} />
          </Route>

          {/* Manager Routes (formerly Admin) */}
          <Route path="/manager" element={
            <RequireAuth allowedRoles={['manager']}>
              <ManagerLayout />
            </RequireAuth>
          }>
            <Route index element={<Navigate to="/manager/dashboard" replace />} />
            <Route path="dashboard" element={<ManagerDashboard />} />
            <Route path="employees" element={<Employees />} />
            <Route path="departments" element={<Departments />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="leaves" element={<Leaves />} />
            <Route path="payroll" element={<Payroll />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="projects" element={<Projects />} />
            <Route path="announcements" element={<Announcements />} />
            <Route path="documents" element={<Documents />} />
            <Route path="notifications" element={<ManagerNotifications />} />
            <Route path="reports" element={<Reports />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="settings" element={<Settings />} />
            <Route path="performance" element={<Performance />} />
          </Route>

          {/* Employee Routes */}
          <Route path="/employee" element={
            <RequireAuth allowedRoles={['employee']}>
              <EmployeeLayout />
            </RequireAuth>
          }>
            <Route index element={<Navigate to="/employee/dashboard" replace />} />
            <Route path="dashboard" element={<EmployeeDashboard />} />
            <Route path="profile" element={<Profile />} />
            <Route path="attendance" element={<EmployeeAttendance />} />
            <Route path="leaves" element={<EmployeeLeaves />} />
            <Route path="salary" element={<EmployeeSalary />} />
            <Route path="tasks" element={<EmployeeTasks />} />
            <Route path="projects" element={<EmployeeProjects />} />
            <Route path="documents" element={<EmployeeDocuments />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="holidays" element={<Holidays />} />
            <Route path="feedback" element={<Feedback />} />
            <Route path="performance" element={<EmployeePerformance />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </BrandingProvider>
  );
}

export default App;