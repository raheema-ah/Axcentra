import React, { useState, useEffect } from 'react';
import {
  CalendarCheck, CalendarOff, CheckSquare, Bell, Clock, TrendingUp, Gift, Check, X, Building2
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useBranding } from '../../context/BrandingContext';
import { getSession, api } from '../../utils/api';

const attendanceData = [
  { week: 'W1', days: 5 }, { week: 'W2', days: 4 }, { week: 'W3', days: 5 },
  { week: 'W4', days: 5 }, { week: 'W5', days: 3 },
];

const EmployeeDashboard = () => {
  const [checkedIn, setCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState(null);
  const { office } = useBranding();
  const session = getSession();
  const displayName = session?.name ? session.name.split(' ')[0] : 'Employee';
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Complete UI prototype for portal', due: '2026-07-08', priority: 'High', done: false },
    { id: 2, title: 'Submit Q2 marketing report', due: '2026-07-10', priority: 'Medium', done: false },
    { id: 3, title: 'Team meeting preparation', due: '2026-07-05', priority: 'Low', done: false },
  ]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const notifs = await api.get('/employee/notifications');
        if (Array.isArray(notifs)) setNotifications(notifs);
      } catch (err) {
        console.error(err);
      }
    };
    loadData();
  }, []);

  const now = new Date();
  const pendingTasks = tasks.filter(t => !t.done).length;

  const toggleTask = (id) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const handleCheckIn = () => {
    setCheckedIn(true);
    setCheckInTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
  };
  const handleCheckOut = () => {
    setCheckedIn(false);
    setCheckInTime(null);
  };

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div
        className="rounded-2xl p-6 text-white"
        style={{ background: `linear-gradient(135deg, ${office.primaryColor || '#2563eb'}, ${office.secondaryColor || '#4f46e5'})` }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {office.logo ? (
              <img src={office.logo} alt="Office Logo" className="w-12 h-12 rounded-xl object-cover border-2 border-white/30 shadow-md shrink-0" />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <Building2 className="w-6 h-6 text-white" />
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold">Good Morning, {displayName}! 👋</h1>
              <p className="text-white/75 mt-1">{now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} | {office.officeName || 'Axcentra'}</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            {!checkedIn ? (
              <button
                onClick={handleCheckIn}
                className="flex items-center gap-2 bg-white/20 border border-white/30 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-white/30 transition-all"
              >
                <Clock className="w-4 h-4" />Check In
              </button>
            ) : (
              <button
                onClick={handleCheckOut}
                className="flex items-center gap-2 bg-red-500 border border-red-400 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-600 transition-all"
              >
                <Check className="w-4 h-4" />Check Out
              </button>
            )}
            <p className="text-blue-200 text-xs">
              {checkedIn ? `✅ Checked in at ${checkInTime}` : 'Not checked in yet'}
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Today's Status", value: checkedIn ? 'Present' : 'Not In', icon: CalendarCheck, color: checkedIn ? 'text-emerald-600' : 'text-slate-500', bg: checkedIn ? 'bg-emerald-50' : 'bg-slate-50', sub: checkedIn ? `Checked in at ${checkInTime}` : 'Click Check In above' },
          { label: 'Leave Balance', value: '12 Days', icon: CalendarOff, color: 'text-blue-600', bg: 'bg-blue-50', sub: '3 used this month' },
          { label: 'Pending Tasks', value: pendingTasks.toString(), icon: CheckSquare, color: 'text-amber-600', bg: 'bg-amber-50', sub: `${tasks.filter(t => t.priority === 'High' && !t.done).length} high priority` },
          { label: 'Notifications', value: '5', icon: Bell, color: 'text-violet-600', bg: 'bg-violet-50', sub: '3 unread' },
        ].map(s => (
          <Card key={s.label} className="p-4! group hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-3">
              <div className={`p-2.5 rounded-xl ${s.bg} group-hover:scale-110 transition-transform`}>
                <s.icon className={`w-5 h-5 ${s.color}`} />
              </div>
            </div>
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs font-medium text-slate-500 mt-0.5">{s.label}</p>
            <p className="text-xs text-slate-400 mt-1">{s.sub}</p>
          </Card>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Chart */}
        <Card className="lg:col-span-2">
          <h3 className="font-semibold text-slate-800 mb-4">My Monthly Attendance</h3>
          <div className="h-55">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={attendanceData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} domain={[0, 5]} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Line type="monotone" dataKey="days" stroke="#2563EB" strokeWidth={3} dot={{ fill: '#2563EB', r: 5 }} activeDot={{ r: 7 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-6 mt-4 pt-4 border-t border-slate-100">
            {[['22', 'Days Present', 'text-emerald-600'], ['2', 'Days Absent', 'text-red-500'], ['1', 'On Leave', 'text-amber-600']].map(([v, l, c]) => (
              <div key={l}><p className={`text-xl font-bold ${c}`}>{v}</p><p className="text-xs text-slate-500">{l}</p></div>
            ))}
          </div>
        </Card>

        {/* Notifications */}
        <Card>
          <h3 className="font-semibold text-slate-800 mb-4">Recent Notifications</h3>
          <div className="space-y-3">
            {notifications.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No notifications</p>
            ) : (
              notifications.slice(0, 4).map((n, i) => (
                <div key={n._id || i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                  <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-base shrink-0">
                    {n.type === 'leave' ? '🗓️' : n.type === 'task' ? '📋' : n.type === 'announcement' ? '📢' : '🔔'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                    <p className="text-xs text-slate-600 leading-snug mt-0.5">{n.message}</p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {n.createdAt ? new Date(n.createdAt).toLocaleDateString() : ''}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Tasks & Upcoming */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Tasks */}
        <Card>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-slate-800">My Tasks</h3>
            <Badge variant="primary">{pendingTasks} pending</Badge>
          </div>
          <div className="space-y-3">
            {tasks.map(task => (
              <div key={task.id} className={`p-4 rounded-xl border transition-all ${task.done ? 'border-slate-100 bg-slate-50/50 opacity-60' : task.priority === 'High' ? 'border-red-100 bg-red-50/50' : task.priority === 'Medium' ? 'border-amber-100 bg-amber-50/50' : 'border-slate-100 bg-slate-50/50'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={() => toggleTask(task.id)}
                      className="mt-1 w-4 h-4 rounded border-slate-300 text-blue-600 cursor-pointer accent-blue-600"
                    />
                    <div>
                      <p className={`text-sm font-medium ${task.done ? 'line-through text-slate-400' : 'text-slate-800'}`}>{task.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span className="text-xs text-slate-500">Due: {task.due}</span>
                      </div>
                    </div>
                  </div>
                  <Badge variant={task.priority === 'High' ? 'danger' : task.priority === 'Medium' ? 'warning' : 'success'}>{task.priority}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Upcoming Holidays */}
        <Card>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-slate-800">Upcoming Holidays</h3>
            <Badge variant="primary">2026</Badge>
          </div>
          <div className="space-y-3">
            {[
              { date: 'Aug 15', name: 'Independence Day', days: '43 days away' },
              { date: 'Oct 02', name: 'Gandhi Jayanti', days: '91 days away' },
              { date: 'Nov 14', name: 'Diwali', days: '134 days away' },
            ].map(h => (
              <div key={h.date} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                <div className="w-12 h-12 bg-blue-600 text-white rounded-xl flex flex-col items-center justify-center shrink-0">
                  <span className="text-[9px] font-medium">{h.date.split(' ')[0].toUpperCase()}</span>
                  <span className="text-base font-bold leading-tight">{h.date.split(' ')[1]}</span>
                </div>
                <div>
                  <p className="font-semibold text-slate-800 text-sm">{h.name}</p>
                  <p className="text-xs text-blue-500 mt-0.5 flex items-center gap-1"><Gift className="w-3 h-3" />{h.days}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
