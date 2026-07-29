import React, { useState, useEffect, useRef } from 'react';
import { Search, Filter, Download, Calendar, Users, Clock, CheckCircle, XCircle, RefreshCw, FileText } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { api } from '../../utils/api';

const statusColors = {
  Pending: 'warning',
  Approved: 'success',
  Rejected: 'danger',
  Cancelled: 'default',
};

const LEAVE_TYPES = ['All', 'Casual Leave', 'Sick Leave', 'Earned Leave', 'Maternity Leave', 'Paternity Leave', 'Work From Home', 'Half Day', 'Other'];
const STATUSES = ['All', 'Pending', 'Approved', 'Rejected', 'Cancelled'];

const AdminLeaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [leaveTypeFilter, setLeaveTypeFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedLeave, setSelectedLeave] = useState(null);
  const tableRef = useRef(null);

 const fetchLeaves = async () => {
  setLoading(true);

  try {
    const params = new URLSearchParams();

    if (statusFilter !== "All") params.set("status", statusFilter);
    if (leaveTypeFilter !== "All") params.set("leaveType", leaveTypeFilter);
    if (fromDate) params.set("fromDate", fromDate);
    if (toDate) params.set("toDate", toDate);
    if (search) params.set("search", search);

    const data = await api.get(`/admin/leaves?${params?.toString()}`);

    setLeaves(Array.isArray(data) ? data : (data.leaves || []));
  } catch (error) {
    console.error(error);
    setLeaves([]);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => { fetchLeaves(); }, [statusFilter, leaveTypeFilter, fromDate, toDate]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchLeaves();
  };

  // Export to CSV/Excel
  const exportToExcel = () => {
    const headers = ['Leave ID', 'Employee Name', 'Employee ID', 'Department', 'Leave Type', 'From Date', 'To Date', 'Total Days', 'Applied Date', 'Status', 'Manager Remarks'];
    const rows = leaves.map(l => [
      l.leaveId || l._id,
      l.employeeName,
      l.employeeId,
      l.departmentName || '-',
      l.leaveType || l.type || '-',
      l.fromDate || l.startDate || '-',
      l.toDate || l.endDate || '-',
      l.totalDays || '-',
      l.appliedDate ? new Date(l.appliedDate).toLocaleDateString() : '-',
      l.status,
      l.managerRemarks || '-',
    ]);

    const csvContent = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leave_report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export to PDF (print-friendly)
  const exportToPDF = () => {
    const content = `
      <html>
      <head>
        <title>Leave Management Report</title>
        <style>
          body { font-family: Arial, sans-serif; font-size: 12px; }
          h1 { font-size: 18px; color: #1e293b; margin-bottom: 4px; }
          p { color: #64748b; margin-bottom: 16px; }
          table { width: 100%; border-collapse: collapse; }
          th { background: #1e40af; color: white; padding: 8px; text-align: left; font-size: 11px; }
          td { padding: 7px 8px; border-bottom: 1px solid #e2e8f0; font-size: 11px; }
          tr:nth-child(even) { background: #f8fafc; }
          .badge-Pending { color: #b45309; background: #fef3c7; padding: 2px 8px; border-radius: 12px; }
          .badge-Approved { color: #166534; background: #dcfce7; padding: 2px 8px; border-radius: 12px; }
          .badge-Rejected { color: #991b1b; background: #fee2e2; padding: 2px 8px; border-radius: 12px; }
          .badge-Cancelled { color: #475569; background: #f1f5f9; padding: 2px 8px; border-radius: 12px; }
        </style>
      </head>
      <body>
        <h1>Leave Management Report</h1>
        <p>Generated on: ${new Date().toLocaleString()} | Total Records: ${leaves.length}</p>
        <table>
          <thead>
            <tr>
              <th>Employee Name</th><th>Employee ID</th><th>Department</th><th>Leave Type</th>
              <th>From Date</th><th>To Date</th><th>Days</th><th>Applied Date</th><th>Status</th><th>Manager Remarks</th>
            </tr>
          </thead>
          <tbody>
            ${leaves.map(l => `
              <tr>
                <td>${l.employeeName}</td>
                <td>${l.employeeId}</td>
                <td>${l.departmentName || '-'}</td>
                <td>${l.leaveType || l.type || '-'}</td>
                <td>${l.fromDate || l.startDate || '-'}</td>
                <td>${l.toDate || l.endDate || '-'}</td>
                <td>${l.totalDays || '-'}</td>
                <td>${l.appliedDate ? new Date(l.appliedDate).toLocaleDateString() : '-'}</td>
                <td><span class="badge-${l.status}">${l.status}</span></td>
                <td>${l.managerRemarks || '-'}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </body>
      </html>
    `;
    const win = window.open('', '_blank');
    win.document.write(content);
    win.document.close();
    win.print();
  };



  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Leave Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">Monitor all employee leave requests across departments</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportToExcel} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold transition-colors">
            <Download className="w-4 h-4" /> Export Excel
          </button>
          <button onClick={exportToPDF} className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-semibold transition-colors">
            <FileText className="w-4 h-4" /> Export PDF
          </button>
          <button onClick={fetchLeaves} className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold transition-colors">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      

      {/* Filters */}
      <Card className="p-4 space-y-4">
        <form onSubmit={handleSearch} className="flex flex-col lg:flex-row gap-3 items-center">
          <div className="flex-1 relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by employee name, ID or department..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50"
            />
          </div>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500 min-w-35 w-full lg:w-auto">
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={leaveTypeFilter} onChange={e => setLeaveTypeFilter(e.target.value)}
            className="px-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500 min-w-40 w-full lg:w-auto">
            {LEAVE_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
          <button type="submit" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors whitespace-nowrap w-full lg:w-auto">
            <Filter className="w-4 h-4 inline mr-1" /> Apply
          </button>
        </form>
      </Card>

      {/* Leave Records Table */}
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800 flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" /> All Leave Records
            <span className="text-xs font-medium text-slate-400 ml-1">({leaves.length} records)</span>
          </h2>
        </div>
        <div className="overflow-x-auto" ref={tableRef}>
          {loading ? (
            <div className="text-center py-16">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-slate-500">Loading leave records...</p>
            </div>
          ) : leaves.length === 0 ? (
            <div className="text-center py-16">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">No leave records found</p>
              <p className="text-slate-400 text-sm mt-1">Try adjusting your filters or search query</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {['Employee', 'Department', 'Leave Type', 'From', 'To', 'Days', 'Applied Date', 'Status', 'Remarks', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {leaves.map((leave, i) => (
                  <tr key={leave._id || i} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-semibold text-slate-800">{leave.employeeName}</p>
                        <p className="text-xs text-slate-400">{leave.employeeId}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{leave.departmentName || '-'}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-medium">
                        {leave.leaveType || leave.type || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{leave.fromDate || leave.startDate || '-'}</td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{leave.toDate || leave.endDate || '-'}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800">{leave.totalDays || '-'}</td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap text-xs">
                      {leave.appliedDate ? new Date(leave.appliedDate).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusColors[leave.status] || 'default'}>{leave.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs max-w-37.5 truncate">
                      {leave.managerRemarks || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setSelectedLeave(leave)}
                        className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg text-xs font-semibold transition-colors"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* View Details Modal */}
      {selectedLeave && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Leave Request Details</h2>
              <button onClick={() => setSelectedLeave(null)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-lg">✕</button>
            </div>
            <div className="p-6 space-y-5">
              {/* Employee Info */}
              <div className="bg-slate-50 rounded-xl p-4">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Employee Information</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><p className="text-slate-500 text-xs">Name</p><p className="font-semibold text-slate-800">{selectedLeave.employeeName}</p></div>
                  <div><p className="text-slate-500 text-xs">Employee ID</p><p className="font-semibold text-slate-800">{selectedLeave.employeeId}</p></div>
                  <div><p className="text-slate-500 text-xs">Department</p><p className="font-semibold text-slate-800">{selectedLeave.departmentName || '-'}</p></div>
                  <div><p className="text-slate-500 text-xs">Manager</p><p className="font-semibold text-slate-800">{selectedLeave.managerName || '-'}</p></div>
                </div>
              </div>
              {/* Leave Details */}
              <div className="bg-slate-50 rounded-xl p-4">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Leave Details</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><p className="text-slate-500 text-xs">Leave Type</p><p className="font-semibold text-slate-800">{selectedLeave.leaveType || selectedLeave.type || '-'}</p></div>
                  <div><p className="text-slate-500 text-xs">Status</p><Badge variant={statusColors[selectedLeave.status] || 'default'}>{selectedLeave.status}</Badge></div>
                  <div><p className="text-slate-500 text-xs">From Date</p><p className="font-semibold text-slate-800">{selectedLeave.fromDate || selectedLeave.startDate || '-'}</p></div>
                  <div><p className="text-slate-500 text-xs">To Date</p><p className="font-semibold text-slate-800">{selectedLeave.toDate || selectedLeave.endDate || '-'}</p></div>
                  <div><p className="text-slate-500 text-xs">Total Days</p><p className="font-bold text-blue-600 text-lg">{selectedLeave.totalDays}</p></div>
                  <div><p className="text-slate-500 text-xs">Applied Date</p><p className="font-semibold text-slate-800">{selectedLeave.appliedDate ? new Date(selectedLeave.appliedDate).toLocaleDateString() : '-'}</p></div>
                  {selectedLeave.approvedDate && <div><p className="text-slate-500 text-xs">Approved Date</p><p className="font-semibold text-emerald-600">{new Date(selectedLeave.approvedDate).toLocaleDateString()}</p></div>}
                  {selectedLeave.rejectedDate && <div><p className="text-slate-500 text-xs">Rejected Date</p><p className="font-semibold text-rose-600">{new Date(selectedLeave.rejectedDate).toLocaleDateString()}</p></div>}
                </div>
              </div>
              {/* Reason */}
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Reason</p>
                <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-3">{selectedLeave.reason || '-'}</p>
              </div>
              {/* Manager Remarks */}
              {selectedLeave.managerRemarks && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Manager Remarks</p>
                  <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-3">{selectedLeave.managerRemarks}</p>
                </div>
              )}
              {/* Medical Certificate */}
              {(selectedLeave.medicalCertificate || selectedLeave.document) && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Medical Certificate</p>
                  {(selectedLeave.medicalCertificate || selectedLeave.document).startsWith('data:image') ? (
                    <img src={selectedLeave.medicalCertificate || selectedLeave.document} alt="Medical Certificate" className="w-full rounded-xl border border-slate-200" />
                  ) : (
                    <a href={selectedLeave.medicalCertificate || selectedLeave.document} target="_blank" rel="noreferrer"
                      className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-sm font-medium hover:bg-blue-100 transition-colors">
                      <FileText className="w-4 h-4" /> View Document
                    </a>
                  )}
                </div>
              )}
            </div>
            <div className="p-6 border-t border-slate-100">
              <button onClick={() => setSelectedLeave(null)} className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold transition-colors">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLeaves;
