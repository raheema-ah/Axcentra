import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, ChevronLeft, ChevronRight, Download, RefreshCw, CalendarCheck, AlertCircle } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { api } from '../../utils/api';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const statusBadges = { Present: 'success', Absent: 'danger' };

const EmployeeAttendance = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(null);
  const [markedToday, setMarkedToday] = useState(false);
  const [todayRecord, setTodayRecord] = useState(null);
  const [toast, setToast] = useState(null);
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth());
  const todayStr = new Date().toISOString().split('T')[0];

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const data = await api.get('/employee/attendance');
      const list = Array.isArray(data) ? data : [];
      setRecords(list);
      const todayRec = list.find(r => r.date === todayStr);
      if (todayRec) {
        setMarkedToday(true);
        setTodayRecord(todayRec);
      } else {
        setMarkedToday(false);
        setTodayRecord(null);
      }
    } catch {
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAttendance(); }, []);

  const handleMarkAttendance = async (statusType = 'Present') => {
    if (markedToday) return;
    setMarking(statusType);
    try {
      const res = await api.post('/employee/attendance/mark', { status: statusType });
      setMarkedToday(true);
      setTodayRecord(res);
      setRecords(prev => [res, ...prev]);
      showToast(`✅ Attendance marked as ${statusType} successfully!`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to mark attendance', 'error');
    } finally {
      setMarking(null);
    }
  };

  const monthLabel = `${MONTHS[month]} ${year}`;

  const goLeft = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };
  const goRight = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  const filteredRecords = records.filter(r => {
    if (!r.date) return false;
    const d = new Date(r.date);
    return d.getFullYear() === year && d.getMonth() === month;
  });

  const stats = {
    present: records.filter(r => r.status === 'Present').length,
    absent: records.filter(r => r.status === 'Absent').length,
  };

  const exportCSV = () => {
    const rows = ['Date,Marked At,Status'];
    filteredRecords.forEach(r => rows.push(`${r.date},${r.markedAt || r.checkIn || '--'},${r.status}`));
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `Attendance_${monthLabel.replace(/\s+/g,'_')}.csv`;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a); URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-xl text-white font-medium text-sm flex items-center gap-2 transition-all animate-bounce ${toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'}`}>
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">My Attendance</h1>
          <p className="text-slate-500 text-sm mt-1">Track and mark your daily attendance</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchAttendance} className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl transition-colors">
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-medium transition-colors">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Mark Attendance Card */}
      <div className={`rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-2 ${
        markedToday 
          ? (todayRecord?.status === 'Absent' ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200')
          : 'bg-blue-50 border-blue-200'
      }`}>
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-2xl ${
            markedToday 
              ? (todayRecord?.status === 'Absent' ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600')
              : 'bg-blue-100 text-blue-600'
          }`}>
            {markedToday ? (
              todayRecord?.status === 'Absent' ? <XCircle className="w-7 h-7" /> : <CheckCircle className="w-7 h-7" />
            ) : (
              <CalendarCheck className="w-7 h-7" />
            )}
          </div>
          <div>
            <h3 className={`text-lg font-bold ${
              markedToday 
                ? (todayRecord?.status === 'Absent' ? 'text-red-800' : 'text-emerald-800')
                : 'text-blue-800'
            }`}>
              {markedToday 
                ? `Attendance Marked: ${todayRecord?.status || 'Marked'}` 
                : "Mark Today's Attendance"}
            </h3>
            <p className={`text-sm ${
              markedToday 
                ? (todayRecord?.status === 'Absent' ? 'text-red-600' : 'text-emerald-600')
                : 'text-blue-600'
            }`}>
              {markedToday
                ? `Status: ${todayRecord?.status} ${todayRecord?.status === 'Present' ? `at ${todayRecord?.markedAt || todayRecord?.checkIn || '--'}` : ''} — ${new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`
                : `Today: ${new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`}
            </p>
            {markedToday && (
              <div className={`flex items-center gap-1.5 mt-1 text-xs font-medium ${todayRecord?.status === 'Absent' ? 'text-red-600' : 'text-emerald-600'}`}>
                <AlertCircle className="w-3.5 h-3.5" /> Attendance cannot be edited after marking
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons: Present & Absent */}
        <div className="flex items-center gap-3 shrink-0">
          {markedToday ? (
            <div className={`px-5 py-2.5 rounded-2xl font-bold text-sm flex items-center gap-2 border ${
              todayRecord?.status === 'Absent'
                ? 'bg-red-100 text-red-700 border-red-200'
                : 'bg-emerald-100 text-emerald-700 border-emerald-200'
            }`}>
              {todayRecord?.status === 'Absent' ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
              Already Marked ({todayRecord?.status})
            </div>
          ) : (
            <>
              <button
                onClick={() => handleMarkAttendance('Present')}
                disabled={!!marking}
                className="px-5 py-2.5 rounded-2xl font-bold text-sm flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white transition-all shadow-sm active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {marking === 'Present' ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <CheckCircle className="w-4 h-4" />
                )}
                Mark Present
              </button>

              <button
                onClick={() => handleMarkAttendance('Absent')}
                disabled={!!marking}
                className="px-5 py-2.5 rounded-2xl font-bold text-sm flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white transition-all shadow-sm active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {marking === 'Absent' ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <XCircle className="w-4 h-4" />
                )}
                Mark Absent
              </button>
            </>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        {[
          { label: 'Present', value: stats.present, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' },
          { label: 'Absent',  value: stats.absent,  color: 'text-red-600',     bg: 'bg-red-50 border-red-200' },
        ].map(s => (
          <div key={s.label} className={`rounded-2xl border p-4 ${s.bg}`}>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs font-medium text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Month Navigator */}
      <Card>
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-slate-800 dark:text-white">Attendance History</h3>
          <div className="flex items-center gap-2">
            <button onClick={goLeft} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
              <ChevronLeft className="w-4 h-4 text-slate-500" />
            </button>
            <span className="text-sm font-semibold text-slate-700 min-w-32 text-center">{monthLabel}</span>
            <button onClick={goRight} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-10">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-500">Loading attendance records...</p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <CalendarCheck className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No attendance records for {monthLabel}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left py-2 px-3 text-xs font-semibold text-slate-500 uppercase">Date</th>
                  <th className="text-left py-2 px-3 text-xs font-semibold text-slate-500 uppercase">Day</th>
                  <th className="text-left py-2 px-3 text-xs font-semibold text-slate-500 uppercase">Marked At</th>
                  <th className="text-left py-2 px-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredRecords.map((r, i) => {
                  const d = new Date(r.date);
                  const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
                  const isToday = r.date === todayStr;
                  return (
                    <tr key={r._id || i} className={`hover:bg-slate-50 transition-colors ${isToday ? 'bg-blue-50/50' : ''}`}>
                      <td className="py-3 px-3 font-medium text-slate-800">
                        {r.date} {isToday && <span className="ml-1 text-[10px] font-bold text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded-full">Today</span>}
                      </td>
                      <td className="py-3 px-3 text-slate-500">{dayName}</td>
                      <td className="py-3 px-3 text-slate-600">{r.markedAt || r.checkIn || '--'}</td>
                      <td className="py-3 px-3">
                        <Badge variant={statusBadges[r.status] || 'default'}>{r.status}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold flex items-center gap-2 transition-all ${toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default EmployeeAttendance;
