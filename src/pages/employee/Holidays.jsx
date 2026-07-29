import React from 'react';
import { Calendar, Gift } from 'lucide-react';
import Card from '../../components/ui/Card';

const holidays = [
  { date: '2026-01-01', name: "New Year's Day", day: 'Thursday', passed: true },
  { date: '2026-01-26', name: 'Republic Day', day: 'Monday', passed: true },
  { date: '2026-04-14', name: 'Ambedkar Jayanti', day: 'Tuesday', passed: true },
  { date: '2026-08-15', name: 'Independence Day', day: 'Saturday', passed: false },
  { date: '2026-10-02', name: 'Gandhi Jayanti', day: 'Friday', passed: false },
  { date: '2026-10-24', name: 'Dussehra', day: 'Saturday', passed: false },
  { date: '2026-11-14', name: 'Diwali', day: 'Saturday', passed: false },
  { date: '2026-12-25', name: 'Christmas Day', day: 'Friday', passed: false },
];

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const Holidays = () => {
  const upcoming = holidays.filter(h => !h.passed);
  const passed = holidays.filter(h => h.passed);
  const today = new Date();

  const getDaysUntil = (dateStr) => {
    const d = new Date(dateStr);
    const diff = Math.ceil((d - today) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Holiday Calendar</h1>
        <p className="text-slate-500 mt-1">View all company holidays for 2026</p>
      </div>

      {/* Next Holiday Banner */}
      {upcoming[0] && (
        <Card className="bg-linear-to-r from-blue-600 to-indigo-500 text-white p-6!">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-200 text-sm font-medium">Next Holiday</p>
              <h2 className="text-2xl font-bold mt-1">{upcoming[0].name}</h2>
              <p className="text-blue-200 mt-1">{upcoming[0].day}, {upcoming[0].date}</p>
            </div>
            <div className="text-center">
              <div className="bg-white/20 rounded-2xl px-6 py-4">
                <p className="text-4xl font-bold">{getDaysUntil(upcoming[0].date)}</p>
                <p className="text-blue-200 text-sm">Days Away</p>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Holidays', value: holidays.length, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Upcoming', value: upcoming.length, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Passed', value: passed.length, color: 'text-slate-600', bg: 'bg-slate-100' },
        ].map(s => (
          <Card key={s.label} className={`p-4! ${s.bg}`}>
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs font-medium text-slate-500 mt-1">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Upcoming Holidays */}
      <div>
        <h2 className="text-base font-semibold text-slate-700 mb-3 flex items-center gap-2"><Gift className="w-4 h-4 text-blue-500" />Upcoming Holidays</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {upcoming.map(h => (
            <Card key={h.date} className="flex items-center gap-4 p-4! hover:shadow-md transition-all">
              <div className="w-14 h-14 bg-blue-600 text-white rounded-xl flex flex-col items-center justify-center shrink-0 shadow-md shadow-blue-500/30">
                <span className="text-[10px] font-semibold">{months[new Date(h.date).getMonth()].toUpperCase()}</span>
                <span className="text-xl font-bold leading-tight">{new Date(h.date).getDate()}</span>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-slate-800">{h.name}</h4>
                <p className="text-xs text-slate-500 mt-0.5">{h.day}</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-blue-600">{getDaysUntil(h.date)}</span>
                <p className="text-xs text-slate-400">days</p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Passed Holidays */}
      <div>
        <h2 className="text-base font-semibold text-slate-700 mb-3 flex items-center gap-2"><Calendar className="w-4 h-4 text-slate-400" />Past Holidays</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {passed.map(h => (
            <Card key={h.date} className="flex items-center gap-4 p-4! opacity-60">
              <div className="w-14 h-14 bg-slate-300 text-slate-600 rounded-xl flex flex-col items-center justify-center shrink-0">
                <span className="text-[10px] font-semibold">{months[new Date(h.date).getMonth()].toUpperCase()}</span>
                <span className="text-xl font-bold leading-tight">{new Date(h.date).getDate()}</span>
              </div>
              <div>
                <h4 className="font-semibold text-slate-600">{h.name}</h4>
                <p className="text-xs text-slate-400 mt-0.5">{h.day} · {h.date}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Holidays;
