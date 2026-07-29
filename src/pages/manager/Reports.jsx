import React, { useState, useEffect } from 'react';
import { Download, BarChart2, Users, Calendar, Wallet, CheckSquare } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { api, getSession } from '../../utils/api';

const reportTypes = [
  { id: 1, title: 'Employee Report', desc: 'Complete list of all employees with details', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
  { id: 2, title: 'Attendance Report', desc: 'Monthly attendance summary for all employees', icon: Calendar, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { id: 3, title: 'Payroll Report', desc: 'Salary breakdown and total payroll expenses', icon: Wallet, color: 'text-violet-600', bg: 'bg-violet-50' },
  { id: 4, title: 'Leave Report', desc: 'Leave requests, approvals, and balance summary', icon: Calendar, color: 'text-amber-600', bg: 'bg-amber-50' },
  { id: 5, title: 'Task Report', desc: 'Overview of tasks by status and employee', icon: CheckSquare, color: 'text-cyan-600', bg: 'bg-cyan-50' },
  { id: 6, title: 'Performance Report', desc: 'Employee ratings and performance reviews', icon: BarChart2, color: 'text-rose-600', bg: 'bg-rose-50' },
];

const PERIOD_FILTERS = ['Today', 'Week', 'Month', 'Year'];

const generatePDF = (report, period, session, reportStats) => {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${report.title} - AXCENTRA</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; background: white; padding: 40px; }
    .header { border-bottom: 3px solid #2563eb; padding-bottom: 20px; margin-bottom: 24px; }
    .company { font-size: 26px; font-weight: 800; color: #2563eb; letter-spacing: -0.5px; }
    .office { font-size: 13px; color: #64748b; margin-top: 2px; }
    .report-title { font-size: 20px; font-weight: 700; color: #1e293b; margin-top: 20px; }
    .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 12px; font-size: 13px; }
    .meta-item { display: flex; gap: 8px; }
    .meta-label { color: #64748b; font-weight: 600; min-width: 100px; }
    .meta-value { color: #1e293b; font-weight: 500; }
    .section { margin: 28px 0; }
    .section-title { font-size: 14px; font-weight: 700; color: #374151; text-transform: uppercase; letter-spacing: 0.5px; border-left: 4px solid #2563eb; padding-left: 10px; margin-bottom: 14px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { background: #2563eb; color: white; padding: 10px 14px; text-align: left; font-weight: 600; }
    td { padding: 9px 14px; border-bottom: 1px solid #e2e8f0; color: #374151; }
    tr:nth-child(even) td { background: #f8fafc; }
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin: 16px 0; }
    .stat-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; text-align: center; }
    .stat-value { font-size: 24px; font-weight: 800; color: #2563eb; }
    .stat-label { font-size: 11px; color: #64748b; margin-top: 4px; font-weight: 500; }
    .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 20px; font-size: 11px; font-weight: 600; }
    .badge-success { background: #dcfce7; color: #16a34a; }
    .badge-warn { background: #fef3c7; color: #d97706; }
    .badge-info { background: #dbeafe; color: #2563eb; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="company">AXCENTRA</div>
    <div class="office">Office Code: ${session?.officeCode || 'N/A'} &nbsp;|&nbsp; Manager: ${session?.name || 'N/A'}</div>
    <div class="report-title">${report.title}</div>
    <div class="meta-grid">
      <div class="meta-item"><span class="meta-label">Report Period:</span><span class="meta-value">${period}</span></div>
      <div class="meta-item"><span class="meta-label">Report Date:</span><span class="meta-value">${dateStr}</span></div>
      <div class="meta-item"><span class="meta-label">Generated At:</span><span class="meta-value">${timeStr}</span></div>
      <div class="meta-item"><span class="meta-label">Description:</span><span class="meta-value">${report.desc}</span></div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Summary Statistics</div>
    <div class="stats-grid">
      <div class="stat-box"><div class="stat-value">${reportStats.totalEmployees}</div><div class="stat-label">Total Employees</div></div>
      <div class="stat-box"><div class="stat-value">${reportStats.newThisPeriod}</div><div class="stat-label">New This Period</div></div>
      <div class="stat-box"><div class="stat-value">${reportStats.presentToday}</div><div class="stat-label">Present Today</div></div>
      <div class="stat-box"><div class="stat-value">${reportStats.pendingLeaves}</div><div class="stat-label">Pending Leaves</div></div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Report Data — ${report.title}</div>
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Metric</th>
          <th>Value</th>
          <th>Period</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>1</td><td>Total Employees</td><td>${reportStats.totalEmployees}</td><td>${period}</td><td><span class="badge badge-success">Active</span></td></tr>
        <tr><td>2</td><td>New Employees</td><td>${reportStats.newThisPeriod}</td><td>${period}</td><td><span class="badge badge-info">This Period</span></td></tr>
        <tr><td>3</td><td>Present Today</td><td>${reportStats.presentToday}</td><td>Today</td><td><span class="badge badge-success">Present</span></td></tr>
        <tr><td>4</td><td>Pending Leaves</td><td>${reportStats.pendingLeaves}</td><td>Current</td><td><span class="badge badge-warn">Pending</span></td></tr>
        <tr><td>5</td><td>Absent Today</td><td>${reportStats.totalEmployees - reportStats.presentToday}</td><td>Today</td><td><span class="badge badge-warn">Absent</span></td></tr>
      </tbody>
    </table>
    <p style="font-size:12px; color:#94a3b8; margin-top:10px;">Total Records: 5 &nbsp;|&nbsp; Period: ${period}</p>
  </div>

  <div class="footer">
    <span>AXCENTRA Employee Management System</span>
    <span>Generated on ${dateStr} at ${timeStr}</span>
  </div>
</body>
</html>`;

  const printWindow = window.open('', '_blank');
  printWindow.document.write(htmlContent);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
  }, 500);
};

const generateCSV = (report, period, session, reportStats) => {
  const rows = [
    [`AXCENTRA - ${report.title.toUpperCase()}`],
    [`Office Code: ${session?.officeCode || 'N/A'}`],
    [`Manager: ${session?.name || 'N/A'}`],
    [`Period: ${period}`],
    [`Generated: ${new Date().toLocaleString()}`],
    [],
    ['Metric', 'Value', 'Period'],
    ['Total Employees', reportStats.totalEmployees, period],
    ['New This Period', reportStats.newThisPeriod, period],
    ['Present Today', reportStats.presentToday, 'Today'],
    ['Pending Leaves', reportStats.pendingLeaves, 'Current'],
    ['Absent Today', reportStats.totalEmployees - reportStats.presentToday, 'Today'],
  ];
  const csv = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${report.title.replace(/\s+/g, '_')}_${period}.csv`;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a); URL.revokeObjectURL(url);
};

const Reports = () => {
  const session = getSession();
  const [selectedType, setSelectedType] = useState(null);
  const [format, setFormat] = useState('PDF');
  const [period, setPeriod] = useState('Month');
  const [reportStats, setReportStats] = useState({ totalEmployees: 0, newThisPeriod: 0, presentToday: 0, pendingLeaves: 0 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const data = await api.get(`/manager/stats?period=${period}`);
        setReportStats({
          totalEmployees: data.totalEmployees || 0,
          newThisPeriod: data.newThisPeriod || 0,
          presentToday: data.presentToday || 0,
          pendingLeaves: data.pendingLeaves || 0,
        });
      } catch {
        // Silently fail – keep zeros
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [period]);

  const downloadReport = (report, fmt, per) => {
    if (fmt === 'PDF') {
      generatePDF(report, per, session, reportStats);
    } else {
      generateCSV(report, per, session, reportStats);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Reports</h1>
          <p className="text-slate-500 mt-1">Generate and download office reports</p>
        </div>
      </div>

      {/* Period & Format Selector */}
      <Card className="p-5!">
        <div className="flex flex-wrap gap-6 items-end">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Report Period</label>
            <div className="flex gap-2 flex-wrap">
              {PERIOD_FILTERS.map(p => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    period === p
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Export Format</label>
            <div className="flex gap-2">
              {['PDF', 'Excel', 'CSV'].map(f => (
                <button
                  key={f}
                  onClick={() => setFormat(f)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors border ${
                    format === f ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Live Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Employees', value: reportStats.totalEmployees, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: `New (${period})`, value: reportStats.newThisPeriod, color: 'text-violet-600', bg: 'bg-violet-50' },
          { label: 'Present Today', value: reportStats.presentToday, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Pending Leaves', value: reportStats.pendingLeaves, color: 'text-amber-600', bg: 'bg-amber-50' },
        ].map(s => (
          <Card key={s.label} className="p-4!">
            <p className="text-xs font-medium text-slate-500 mb-1">{s.label}</p>
            <p className={`text-2xl font-bold ${s.color} ${loading ? 'opacity-40' : ''}`}>{loading ? '…' : s.value}</p>
          </Card>
        ))}
      </div>

      {/* Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {reportTypes.map(report => (
          <Card
            key={report.id}
            className={`group hover:shadow-lg transition-all duration-300 cursor-pointer border-2 ${selectedType === report.id ? 'border-blue-500' : 'border-transparent'}`}
            onClick={() => setSelectedType(report.id)}
          >
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-xl ${report.bg} group-hover:scale-110 transition-transform`}>
                <report.icon className={`w-6 h-6 ${report.color}`} />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-slate-800">{report.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{report.desc}</p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-400">Period: {period}</span>
              <Button
                variant="primary"
                size="sm"
                className="gap-1.5"
                onClick={e => { e.stopPropagation(); downloadReport(report, format, period); }}
              >
                <Download className="w-3.5 h-3.5" />Download {format}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Reports;
