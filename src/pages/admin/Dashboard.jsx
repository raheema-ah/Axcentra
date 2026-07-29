import React, { useState, useEffect } from 'react';
import { Building2, Users, UserCog, ClipboardList, TrendingUp, CheckCircle2, Clock } from 'lucide-react';
import { api } from '../../utils/api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const departmentGrowthData = [
  { month: 'Jan', departments: 1 }, { month: 'Feb', departments: 1 }, { month: 'Mar', departments: 2 },
  { month: 'Apr', departments: 2 }, { month: 'May', departments: 3 }, { month: 'Jun', departments: 3 },
  { month: 'Jul', departments: 4 },
];

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalOffices: 0, totalManagers: 0, totalEmployees: 0, pendingOfficeRequests: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsData = await api.get('/admin/stats');
        setStats(statsData || { totalOffices: 0, totalManagers: 0, totalEmployees: 0, pendingOfficeRequests: 0 });
      } catch (e) {
        setStats({ totalOffices: 0, totalManagers: 0, totalEmployees: 0, pendingOfficeRequests: 0 });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

const statCards = [
  {
    label: "Total Departments",
    value: stats.totalOffices,
    icon: Building2,
    bg: "bg-blue-100",
    text: "text-blue-600",
  },
  {
    label: "Total Managers",
    value: stats.totalManagers,
    icon: UserCog,
    bg: "bg-violet-100",
    text: "text-violet-600",
  },
  {
    label: "Total Employees",
    value: stats.totalEmployees,
    icon: Users,
    bg: "bg-emerald-100",
    text: "text-emerald-600",
  },
  {
    label: "Pending Requests",
    value: stats.pendingOfficeRequests,
    icon: ClipboardList,
    bg: "bg-amber-100",
    text: "text-amber-600",
  },
];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Super Admin Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Welcome back! Here's your real-time system overview.</p>
      </div>

      {/* Stat Cards */}
     {/* Stat Cards */}
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
  {statCards.map((card) => (
    <div
      key={card.label}
className="relative bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden
hover:-translate-y-2 hover:shadow-2xl hover:border-blue-300
transition-all duration-300 ease-in-out cursor-pointer"    >
      {/* Top Color Border */}
      <div
        className={`h-1 ${
          card.text.includes("blue")
            ? "bg-blue-500"
            : card.text.includes("violet")
            ? "bg-violet-500"
            : card.text.includes("emerald")
            ? "bg-emerald-500"
            : "bg-amber-500"
        }`}
      ></div>

      <div className="flex flex-col items-center justify-center py-3 px-3">
        {/* Icon */}
        <div
          className={`w-10 h-10 rounded-full ${card.bg} flex items-center justify-center mb-3`}
        >
          <card.icon className={`w-5 h-5 ${card.text}`} />
        </div>

        {/* Title */}
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          {card.label}
        </p>

        {/* Value */}
        <h2 className={`mt-1 text-3xl font-bold ${card.text}`}>
          {loading ? (
            <span className="inline-block w-8 h-8 rounded bg-slate-200 animate-pulse"></span>
          ) : (
            card.value
          )}
        </h2>
      </div>
    </div>
  ))}
</div>

      {/* Chart + System Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Office Growth Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-slate-800 dark:text-white">Department Growth</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Departments registered over time</p>
            </div>
            <TrendingUp className="w-5 h-5 text-blue-500" />
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <AreaChart data={departmentGrowthData}>
              <defs>
                <linearGradient id="departmentGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
              <Area type="monotone" dataKey="departments" stroke="#6366f1" strokeWidth={2.5} fill="url(#departmentGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Quick System Info */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-white mb-4">System Overview</h3>
            <div className="space-y-4">
              {[
                { label: 'Active Departments', value: stats.totalOffices, icon: CheckCircle2, color: 'text-emerald-500' },
                { label: 'Active Managers', value: stats.totalManagers, icon: CheckCircle2, color: 'text-blue-500' },
                { label: 'Active Employees', value: stats.totalEmployees, icon: CheckCircle2, color: 'text-violet-500' },
                { label: 'Pending Requests', value: stats.pendingOfficeRequests, icon: Clock, color: 'text-amber-500' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between py-2 border-b border-slate-50 dark:border-slate-700/50 last:border-0">
                  <div className="flex items-center gap-2">
                    <item.icon className={`w-4 h-4 ${item.color}`} />
                    <span className="text-xs text-slate-600 dark:text-slate-300">{item.label}</span>
                  </div>
                  <span className="text-sm font-semibold text-slate-800 dark:text-white">
                    {loading ? '...' : item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-linear-to-br from-blue-50 to-purple-50 dark:from-slate-700 dark:to-slate-800 border border-blue-100 dark:border-slate-600">
            <p className="text-xs font-bold text-blue-700 dark:text-blue-400">🔒 Super Admin Controls Active</p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">Full control over department creation, customization, and cascade deletion.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
