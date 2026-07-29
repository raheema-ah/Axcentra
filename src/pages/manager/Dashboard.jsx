import React, { useState, useEffect } from 'react';
import { Users, UserCheck, CalendarOff, FolderKanban, MoreVertical, Check, X, Eye, Trash2, Building2, RefreshCw } from 'lucide-react';
import StatCard from '../../components/ui/StatCard';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { api, getSession } from '../../utils/api';

const Dashboard = () => {
  const session = getSession();
  const [office, setOffice] = useState(null);
  const [stats, setStats] = useState({ totalEmployees: 0, presentToday: 0, pendingLeaves: 0, activeProjects: 0 });
  const [activities, setActivities] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [attendanceChartData, setAttendanceChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [officeRes, statsRes, activityRes] = await Promise.allSettled([
        api.get('/manager/office'),
        api.get('/manager/stats'),
        api.get('/manager/recent-activity'),
      ]);

      if (officeRes.status === 'fulfilled') setOffice(officeRes.value);
      if (statsRes.status === 'fulfilled') setStats(statsRes.value || { totalEmployees: 0, presentToday: 0, pendingLeaves: 0, activeProjects: 0 });
      if (activityRes.status === 'fulfilled') {
        const data = activityRes.value || {};
        setActivities(data.activities || []);
        setLeaves(data.leaves || []);
        setAttendanceChartData(data.attendanceChart || []);
      }
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleApproveLeave = async (id) => {
    try {
      await api.put(`/manager/leaves/${id}`, { status: 'Approved' });
      setLeaves(prev => prev.filter(l => l._id !== id && l.id !== id));
      alert('Leave approved!');
    } catch {
      setLeaves(prev => prev.filter(l => (l._id || l.id) !== id));
    }
  };

  const handleRejectLeave = async (id) => {
    if (!window.confirm('Reject this leave request?')) return;
    try {
      await api.put(`/manager/leaves/${id}`, { status: 'Rejected' });
      setLeaves(prev => prev.filter(l => (l._id || l.id) !== id));
    } catch {
      setLeaves(prev => prev.filter(l => (l._id || l.id) !== id));
    }
  };

  const themeColor = office?.themeColor || office?.primaryColor || '#2563eb';

  const chartAttendance = attendanceChartData.length > 0 ? attendanceChartData : [
    { name: 'Mon', present: 0, absent: 0 }, { name: 'Tue', present: 0, absent: 0 },
    { name: 'Wed', present: 0, absent: 0 }, { name: 'Thu', present: 0, absent: 0 }, { name: 'Fri', present: 0, absent: 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Activity Action Modal */}
      {selectedActivity && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
            <div className="p-6">
              <h3 className="font-bold text-slate-800 text-lg mb-2">Activity Detail</h3>
              <p className="text-sm text-slate-500 mb-4">
                <strong>{selectedActivity.name || 'Employee'}</strong> — {selectedActivity.action || selectedActivity.type}
              </p>
              <div className="space-y-2">
                <div className="px-4 py-2.5 bg-slate-50 rounded-xl text-sm text-slate-600 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-blue-500" /> {selectedActivity.dept || selectedActivity.message || 'Activity record'}
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end">
                <Button variant="secondary" onClick={() => setSelectedActivity(null)}>Close</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View All Activities Modal */}
      {showActivityModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-lg">All Recent Activities</h3>
              <button onClick={() => setShowActivityModal(false)} className="text-slate-400 hover:text-slate-600 font-bold text-lg">✕</button>
            </div>
            <div className="p-6">
              {activities.length === 0 ? (
                <p className="text-center text-slate-400 text-sm py-4">No recent activities</p>
              ) : (
                <div className="space-y-4">
                  {activities.map((a, i) => (
                    <div key={a._id || i} className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-xl transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">
                          {(a.name || 'E').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{a.name || 'Employee'}</p>
                          <p className="text-xs text-slate-500">{a.dept || ''} • {a.action || a.type}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={a.status === 'Present' ? 'success' : a.status === 'Absent' ? 'danger' : 'default'}>{a.status || '—'}</Badge>
                        <span className="text-xs text-slate-400">{a.time || new Date(a.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* View All Leaves Modal */}
      {showLeaveModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-lg">All Leave Requests</h3>
              <button onClick={() => setShowLeaveModal(false)} className="text-slate-400 hover:text-slate-600 font-bold text-lg">✕</button>
            </div>
            <div className="p-6 space-y-4">
              {leaves.length === 0 ? (
                <p className="text-center text-slate-500 text-sm">No pending leave requests</p>
              ) : (
                leaves.map(req => (
                  <div key={req._id || req.id} className="p-4 border border-slate-100 rounded-xl bg-slate-50/50 flex justify-between items-center">
                    <div>
                      <h4 className="font-bold text-slate-800">{req.name || req.employeeName} <span className="text-xs font-normal text-slate-500">({req.days || req.duration} days)</span></h4>
                      <p className="text-xs text-blue-600 font-semibold">{req.type}</p>
                      <p className="text-sm text-slate-600 mt-1">{req.reason || req.description}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleApproveLeave(req._id || req.id)} className="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg transition-colors"><Check className="w-4 h-4" /></button>
                      <button onClick={() => handleRejectLeave(req._id || req.id)} className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"><X className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Office Branding Banner */}
      {office && (
        <div className="rounded-2xl p-4 flex items-center gap-4 border" style={{ background: `${themeColor}12`, borderColor: `${themeColor}30` }}>
          {office.logo ? (
            <img src={office.logo} alt="logo" className="w-12 h-12 rounded-xl object-cover" />
          ) : (
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: themeColor }}>
              <Building2 className="w-6 h-6 text-white" />
            </div>
          )}
          <div>
            <p className="font-bold text-slate-800">{office.officeName}</p>
            <p className="text-sm text-slate-500">{office.companyName} · {office.officeCode}</p>
          </div>
          <button onClick={fetchData} className="ml-auto p-2 rounded-lg hover:bg-white/60 text-slate-400 hover:text-slate-600 transition-colors" title="Refresh dashboard">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard label="Total Employees" value={stats.totalEmployees || 0} icon={Users} trend="" positive />
        <StatCard label="Present Today" value={stats.presentToday || 0} icon={UserCheck} trend="" positive />
        <StatCard label="Pending Leaves" value={stats.pendingLeaves || 0} icon={CalendarOff} />
        <StatCard label="Active Projects" value={stats.activeProjects || 0} icon={FolderKanban} trend="" positive />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Employee Growth" subtitle="Monthly new joins">
          <div className="flex items-center justify-center h-[220px] text-slate-400 text-sm">
            {loading ? 'Loading chart…' : 'Connect payroll/join data for chart'}
          </div>
        </Card>

        <Card title="Weekly Attendance" subtitle="Present vs Absent">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartAttendance} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,.1)' }} />
              <Bar dataKey="present" fill={themeColor} radius={[4, 4, 0, 0]} name="Present" />
              <Bar dataKey="absent" fill="#fca5a5" radius={[4, 4, 0, 0]} name="Absent" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Recent Activities & Leave Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card
          title="Recent Activities"
          action={<button onClick={() => setShowActivityModal(true)} className="text-xs text-blue-500 hover:underline">View All</button>}
        >
          <div className="space-y-3">
            {loading ? (
              <p className="text-center text-sm text-slate-400 py-4">Loading activities…</p>
            ) : activities.length === 0 ? (
              <p className="text-center text-sm text-slate-400 py-4">No recent activities</p>
            ) : (
              activities.slice(0, 5).map((a, i) => {
                const initials = (a.name || 'E').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
                return (
                  <div key={a._id || i} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition-colors group">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">{initials}</div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{a.name || 'Employee'}</p>
                        <p className="text-xs text-slate-500">{a.dept || ''} · {a.action || a.type}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={a.status === 'Present' ? 'success' : a.status === 'Absent' ? 'danger' : 'default'}>{a.status || '—'}</Badge>
                      <button onClick={() => setSelectedActivity(a)} className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-slate-600 transition-all"><MoreVertical className="w-4 h-4" /></button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        <Card
          title="Leave Requests"
          subtitle={`${leaves.length} pending`}
          action={<button onClick={() => setShowLeaveModal(true)} className="text-xs text-blue-500 hover:underline">View All</button>}
        >
          <div className="space-y-3">
            {loading ? (
              <p className="text-center text-sm text-slate-400 py-4">Loading…</p>
            ) : leaves.length === 0 ? (
              <p className="text-center text-sm text-slate-400 py-4">No pending leave requests</p>
            ) : (
              leaves.slice(0, 4).map(req => (
                <div key={req._id || req.id} className="p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center font-bold text-sm">
                        {(req.name || req.employeeName || 'E').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{req.name || req.employeeName}</p>
                        <p className="text-xs text-blue-600 font-medium">{req.type} · {req.days || 1} day(s)</p>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{req.reason || req.description}</p>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <button onClick={() => handleApproveLeave(req._id || req.id)} className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg transition-colors"><Check className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleRejectLeave(req._id || req.id)} className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"><X className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
