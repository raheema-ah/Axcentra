import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Calendar, X, Clock, CheckCircle, XCircle, AlertCircle,
  Upload, FileText, RefreshCw, Eye, MessageSquare, AlertTriangle
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { api, getSession } from '../../utils/api';
import { getSocket, joinSocketRoom } from '../../utils/socket';

const LEAVE_TYPES = [
  'Casual Leave',
  'Sick Leave',
  'Earned Leave',
  'Maternity Leave',
  'Paternity Leave',
  'Work From Home',
  'Half Day',
  'Other',
];

const STATUSES = ['All', 'Pending', 'Approved', 'Rejected', 'Cancelled'];

const statusConfig = {
  Approved:  { variant: 'success', icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  Rejected:  { variant: 'danger',  icon: XCircle,     color: 'text-rose-600',    bg: 'bg-rose-50' },
  Pending:   { variant: 'warning', icon: Clock,       color: 'text-amber-600',   bg: 'bg-amber-50' },
  Cancelled: { variant: 'default', icon: AlertCircle, color: 'text-slate-500',   bg: 'bg-slate-100' },
};

const LEAVE_BALANCE = {
  'Casual Leave': 12,
  'Sick Leave': 10,
  'Earned Leave': 15,
};

const formatDate = (dStr) => {
  if (!dStr) return '—';
  try {
    const d = new Date(dStr);
    if (isNaN(d.getTime())) return dStr;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return dStr;
  }
};

const EmployeeLeaves = () => {
  const session = getSession();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null); // For View Details modal
  const [statusFilter, setStatusFilter] = useState('All');
  const [cancellingId, setCancellingId] = useState(null);

  // Apply form state
  const [form, setForm] = useState({
    leaveType: 'Casual Leave',
    title: '',
    fromDate: '',
    toDate: '',
    reason: '',
    medicalCertificate: null,
    certName: '',
  });
  const [submitting, setSubmitting] = useState(false);

  // ─── Fetch Leaves ─────────────────────────────────────────────────────────
  const fetchLeaves = useCallback(async () => {
    try {
      const data = await api.get('/employee/leaves');
      setLeaves(Array.isArray(data) ? data : []);
    } catch {
      setLeaves([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaves();
    // Socket listener for real-time manager updates (Approve/Reject/Cancel)
    const socket = getSocket();
    joinSocketRoom();

    const handleLeaveUpdate = (payload) => {
      fetchLeaves();
    };

    socket.on('leaveUpdated', handleLeaveUpdate);
    socket.on('leaveStatusUpdated', handleLeaveUpdate);

    // Auto-poll every 15s to keep UI perfectly synchronized
    const timer = setInterval(fetchLeaves, 15000);

    return () => {
      socket.off('leaveUpdated', handleLeaveUpdate);
      socket.off('leaveStatusUpdated', handleLeaveUpdate);
      clearInterval(timer);
    };
  }, [fetchLeaves]);

  // ─── Date Calculations ───────────────────────────────────────────────────
  const calcDays = (from, to) => {
    if (!from || !to) return 0;
    const diff = Math.ceil((new Date(to) - new Date(from)) / (1000 * 60 * 60 * 24)) + 1;
    return Math.max(0, diff);
  };

  const totalDays = calcDays(form.fromDate, form.toDate);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { alert('File too large. Max 5MB.'); return; }
    const reader = new FileReader();
    reader.onload = () => setForm(f => ({ ...f, medicalCertificate: reader.result, certName: file.name }));
    reader.readAsDataURL(file);
  };

  const handleReset = () => setForm({
    leaveType: 'Casual Leave',
    title: '',
    fromDate: '',
    toDate: '',
    reason: '',
    medicalCertificate: null,
    certName: '',
  });

  // ─── Submit Leave ────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fromDate || !form.toDate || !form.reason.trim()) {
      alert('From Date, To Date, and Reason are required.');
      return;
    }
    if (totalDays <= 0) {
      alert('To Date must be on or after From Date.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        leaveType: form.leaveType,
        type: form.leaveType,
        title: form.title.trim() || form.leaveType,
        fromDate: form.fromDate,
        toDate: form.toDate,
        from: form.fromDate,
        to: form.toDate,
        totalDays,
        days: totalDays,
        reason: form.reason.trim(),
        description: form.reason.trim(),
        medicalCertificate: form.medicalCertificate || '',
        document: form.medicalCertificate || '',
        departmentName: session?.department || '',
      };

      const savedLeave = await api.post('/employee/leaves', payload);
      
      // Update state immediately for zero lag
      if (savedLeave && savedLeave._id) {
        setLeaves(prev => [savedLeave, ...prev]);
      }

      handleReset();
      setShowApplyModal(false);
      fetchLeaves(); // Re-sync with backend
      alert('✅ Leave request submitted successfully! Your manager has been notified.');
    } catch (err) {
      alert('Failed to submit leave request: ' + (err.message || 'Server error'));
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Cancel Leave ────────────────────────────────────────────────────────
  const handleCancel = async (id, e) => {
    e?.stopPropagation();
    if (!window.confirm('Are you sure you want to cancel this leave request?')) return;
    setCancellingId(id);
    try {
      await api.put(`/employee/leaves/${id}/cancel`, {});
      setLeaves(prev => prev.map(l => (l._id === id || l.id === id) ? { ...l, status: 'Cancelled' } : l));
      if (selectedLeave && (selectedLeave._id === id || selectedLeave.id === id)) {
        setSelectedLeave(prev => ({ ...prev, status: 'Cancelled' }));
      }
      alert('Leave request cancelled successfully.');
    } catch (err) {
      alert('Failed to cancel leave request: ' + (err.message || 'Server error'));
    } finally {
      setCancellingId(null);
    }
  };

  // ─── Leave Balance & Summaries ──────────────────────────────────────────
  const usedLeave = {};
  leaves.forEach(l => {
    if (l.status === 'Approved') {
      const t = l.leaveType || l.type || 'Other';
      usedLeave[t] = (usedLeave[t] || 0) + (l.totalDays || l.days || 1);
    }
  });

  const filteredLeaves = statusFilter === 'All'
    ? leaves
    : leaves.filter(l => (l.status || 'Pending') === statusFilter);

  const pendingCount = leaves.filter(l => (l.status || 'Pending') === 'Pending').length;
  const approvedCount = leaves.filter(l => l.status === 'Approved').length;
  const rejectedCount = leaves.filter(l => l.status === 'Rejected').length;

  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Leave Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Apply for leave, track status, and view your leave history
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchLeaves}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            title="Refresh Leave History"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Button onClick={() => setShowApplyModal(true)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> Apply for Leave
          </Button>
        </div>
      </div>

      {/* ── Leave Balance Cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(LEAVE_BALANCE).map(([type, total]) => {
          const used = usedLeave[type] || 0;
          const remaining = Math.max(0, total - used);
          const pct = Math.min(100, Math.round((used / total) * 100));
          return (
            <Card key={type} className="p-4">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">{type}</p>
              <div className="flex items-end justify-between mb-2">
                <span className="text-2xl font-bold text-slate-800 dark:text-white">{remaining}</span>
                <span className="text-xs text-slate-400">/ {total} days</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
              </div>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{used} used</p>
            </Card>
          );
        })}

        {/* Summary Card */}
        <Card className="p-4 bg-linear-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-100 dark:border-blue-900/30">
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-3">Summary</p>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-300">Pending</span>
              <span className="font-bold text-amber-600">{pendingCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-300">Approved</span>
              <span className="font-bold text-emerald-600">{approvedCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-300">Rejected</span>
              <span className="font-bold text-rose-600">{rejectedCount}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* ── Status Filter Tabs ── */}
      <div className="flex gap-2 flex-wrap">
        {STATUSES.map(s => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              statusFilter === s
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {s}
            {s === 'Pending' && pendingCount > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 bg-amber-500 text-white text-[10px] font-bold rounded-full">
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Leave History Card ── */}
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800 dark:text-white">Leave History</h2>
          <span className="text-xs text-slate-400">Showing {filteredLeaves.length} record{filteredLeaves.length !== 1 ? 's' : ''}</span>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">Loading leave history...</p>
          </div>
        ) : filteredLeaves.length === 0 ? (
          /* Empty State Requirement: "No leave requests found." */
          <div className="text-center py-14 px-4">
            <Calendar className="w-14 h-14 text-slate-200 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-base font-bold text-slate-700 dark:text-slate-300">
              {statusFilter === 'All' ? 'No leave requests found.' : `No ${statusFilter.toLowerCase()} leave requests found.`}
            </p>
            <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">
              Click "Apply for Leave" to submit your first request
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700/60">
            {filteredLeaves.map((leave) => {
              const id = leave._id || leave.id;
              const status = leave.status || 'Pending';
              const cfg = statusConfig[status] || statusConfig.Pending;
              const Icon = cfg.icon;
              const leaveType = leave.leaveType || leave.type || 'Casual Leave';
              const leaveTitle = leave.title || leaveType;
              const from = leave.fromDate || leave.startDate || leave.from;
              const to = leave.toDate || leave.endDate || leave.to;
              const days = leave.totalDays || leave.days || 1;
              const applied = leave.appliedDate || leave.createdAt;
              const remarks = leave.managerRemarks || leave.rejectionReason;

              return (
                <div
                  key={id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${cfg.bg} mt-0.5`}>
                      <Icon className={`w-5 h-5 ${cfg.color}`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-bold text-slate-900 dark:text-white text-sm">
                          {leaveTitle}
                        </span>
                        {leaveTitle !== leaveType && (
                          <span className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full">
                            {leaveType}
                          </span>
                        )}
                        <Badge variant={cfg.variant}>{status}</Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span>📅 {formatDate(from)} → {formatDate(to)}</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">⏱ {days} day{days !== 1 ? 's' : ''}</span>
                        <span>Applied: {formatDate(applied)}</span>
                      </div>

                      {leave.reason && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-1">
                          Reason: {leave.reason}
                        </p>
                      )}

                      {remarks && (
                        <div className="mt-1.5 p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg text-xs border border-slate-100 dark:border-slate-700">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">Manager Remarks: </span>
                          <span className="text-slate-600 dark:text-slate-400">{remarks}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      onClick={() => setSelectedLeave(leave)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                      title="View Details"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>

                    {status === 'Pending' && (
                      <button
                        onClick={(e) => handleCancel(id, e)}
                        disabled={cancellingId === id}
                        className="flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                        title="Cancel Leave Request"
                      >
                        {cancellingId === id ? 'Cancelling...' : 'Cancel'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* ── View Details Modal ── */}
      {selectedLeave && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-700 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center p-5 border-b border-slate-100 dark:border-slate-700">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">Leave Request Details</h2>
              <button
                onClick={() => setSelectedLeave(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Header Status */}
              <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-700/50 p-4 rounded-xl">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">
                    {selectedLeave.title || selectedLeave.leaveType || selectedLeave.type}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    ID: {selectedLeave.leaveId || selectedLeave._id}
                  </p>
                </div>
                <Badge variant={statusConfig[selectedLeave.status || 'Pending']?.variant || 'warning'}>
                  {selectedLeave.status || 'Pending'}
                </Badge>
              </div>

              {/* Fields Grid */}
              <div className="space-y-3 bg-slate-50 dark:bg-slate-700/40 p-4 rounded-xl text-sm border border-slate-100 dark:border-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Leave Type:</span>
                  <span className="font-semibold text-slate-800 dark:text-white">{selectedLeave.leaveType || selectedLeave.type || 'Casual Leave'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">From Date:</span>
                  <span className="font-semibold text-slate-800 dark:text-white">{formatDate(selectedLeave.fromDate || selectedLeave.startDate || selectedLeave.from)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">To Date:</span>
                  <span className="font-semibold text-slate-800 dark:text-white">{formatDate(selectedLeave.toDate || selectedLeave.endDate || selectedLeave.to)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Total Duration:</span>
                  <span className="font-bold text-blue-600 dark:text-blue-400">{selectedLeave.totalDays || selectedLeave.days || 1} Day(s)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Applied Date:</span>
                  <span className="text-slate-700 dark:text-slate-300">{formatDate(selectedLeave.appliedDate || selectedLeave.createdAt)}</span>
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Reason for Leave</label>
                <p className="text-sm text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 p-3 rounded-xl border border-slate-200 dark:border-slate-600 leading-relaxed">
                  {selectedLeave.reason || selectedLeave.description || 'No reason specified'}
                </p>
              </div>

              {/* Manager Remarks */}
              {(selectedLeave.managerRemarks || selectedLeave.rejectionReason) && (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Manager Remarks / Decision</label>
                  <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 rounded-xl text-sm text-amber-900 dark:text-amber-200 font-medium">
                    {selectedLeave.managerRemarks || selectedLeave.rejectionReason}
                  </div>
                </div>
              )}

              {/* Attachment */}
              {(selectedLeave.medicalCertificate || selectedLeave.document) && (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Attachment / Medical Certificate</label>
                  {(selectedLeave.medicalCertificate || selectedLeave.document).startsWith('data:image') ? (
                    <img
                      src={selectedLeave.medicalCertificate || selectedLeave.document}
                      alt="Medical Certificate"
                      className="w-full max-h-56 object-contain rounded-xl border border-slate-200 dark:border-slate-600"
                    />
                  ) : (
                    <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800/40">
                      <FileText className="w-5 h-5 text-blue-500" />
                      <span className="text-sm text-blue-700 dark:text-blue-300 font-medium flex-1">Document Attached</span>
                      <button
                        onClick={() => {
                          const doc = selectedLeave.medicalCertificate || selectedLeave.document;
                          const w = window.open();
                          w?.document.write(`<iframe src="${doc}" style="width:100%;height:100vh;border:none;"></iframe>`);
                        }}
                        className="px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                      >
                        View File
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between p-5 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80">
              {selectedLeave.status === 'Pending' ? (
                <button
                  onClick={() => handleCancel(selectedLeave._id || selectedLeave.id)}
                  disabled={cancellingId === (selectedLeave._id || selectedLeave.id)}
                  className="px-4 py-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                >
                  {cancellingId === (selectedLeave._id || selectedLeave.id) ? 'Cancelling...' : 'Cancel Request'}
                </button>
              ) : (
                <span />
              )}

              <Button variant="secondary" onClick={() => setSelectedLeave(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Apply Leave Modal ── */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-700 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-700">
              <div>
                <h2 className="text-lg font-bold text-slate-800 dark:text-white">Apply for Leave</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Fill in the details below to submit your leave request
                </p>
              </div>
              <button
                onClick={() => { setShowApplyModal(false); handleReset(); }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Employee Info Box */}
              <div className="bg-slate-50 dark:bg-slate-700/40 rounded-xl p-4 border border-slate-100 dark:border-slate-700">
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Employee Information</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-slate-400">Employee Name</p>
                    <p className="font-semibold text-slate-700 dark:text-slate-200">{session?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Employee ID</p>
                    <p className="font-semibold text-slate-700 dark:text-slate-200">{session?.employeeId || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Department</p>
                    <p className="font-semibold text-slate-700 dark:text-slate-200">{session?.department || 'Operations'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Office Code</p>
                    <p className="font-semibold text-slate-700 dark:text-slate-200">{session?.officeCode || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Leave Type */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Leave Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.leaveType}
                  onChange={e => setForm(f => ({ ...f, leaveType: e.target.value }))}
                  className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  {LEAVE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              {/* Optional Leave Title */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Leave Title <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Annual Family Vacation, Medical Rest..."
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm bg-white dark:bg-slate-700 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Date Range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    From Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={form.fromDate}
                    onChange={e => setForm(f => ({ ...f, fromDate: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    To Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={form.toDate}
                    onChange={e => setForm(f => ({ ...f, toDate: e.target.value }))}
                    min={form.fromDate || new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              {/* Total Duration Banner */}
              {form.fromDate && form.toDate && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/30 rounded-xl px-4 py-3 flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold">Total Leave Duration</p>
                    <p className="text-lg font-bold text-blue-700 dark:text-blue-300">{totalDays} Day{totalDays !== 1 ? 's' : ''}</p>
                  </div>
                </div>
              )}

              {/* Reason */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Reason <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={form.reason}
                  onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
                  placeholder="Provide a detailed reason for your leave request..."
                  rows={3}
                  className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm bg-white dark:bg-slate-700 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  required
                />
              </div>

              {/* Medical Certificate / Attachment */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Medical Certificate / Attachment <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                {form.certName ? (
                  <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-800/40 rounded-xl">
                    <FileText className="w-5 h-5 text-emerald-500" />
                    <p className="text-sm text-emerald-700 dark:text-emerald-300 font-medium flex-1 truncate">{form.certName}</p>
                    <button
                      type="button"
                      onClick={() => setForm(f => ({ ...f, medicalCertificate: null, certName: '' }))}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-slate-200 dark:border-slate-600 rounded-xl cursor-pointer hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-colors">
                    <Upload className="w-6 h-6 text-slate-400" />
                    <p className="text-sm text-slate-500 dark:text-slate-400">Click to upload document (PDF, JPG, PNG — max 5MB)</p>
                    <input type="file" accept="image/*,.pdf" onChange={handleFileChange} className="hidden" />
                  </label>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex-1 py-2.5 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 rounded-xl text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  Reset Form
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Submitting...</>
                  ) : 'Submit Leave Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeLeaves;
