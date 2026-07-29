import React, { useState, useEffect } from 'react';
import { Check, X, Clock, Calendar, Eye, FileText, RefreshCw } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { api } from '../../utils/api';

const statusConfig = {
  Pending: { badge: 'warning', icon: Clock },
  Approved: { badge: 'success', icon: Check },
  Rejected: { badge: 'danger', icon: X },
};

const COLOR_LIST = ['bg-cyan-100 text-cyan-600','bg-emerald-100 text-emerald-600','bg-pink-100 text-pink-600','bg-blue-100 text-blue-600','bg-rose-100 text-rose-600','bg-violet-100 text-violet-600'];

const makeAvatar = (name) => (name || 'E').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

const Leaves = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [selectedReq, setSelectedReq] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [pdfOpen, setPdfOpen] = useState(false);
  const filters = ['All', 'Pending', 'Approved', 'Rejected'];

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const data = await api.get('/manager/leaves');
      const list = Array.isArray(data) ? data : (data.requests || data.leaves || []);
      setRequests(list.map((r, i) => ({
        ...r,
        id: r._id || r.id,
        name: r.name || r.employeeName || 'Employee',
        dept: r.dept || r.department || '',
        avatar: makeAvatar(r.name || r.employeeName),
        color: COLOR_LIST[i % COLOR_LIST.length],
        days: r.days || 1,
        from: r.from || r.startDate || '',
        to: r.to || r.endDate || '',
        type: r.type || r.leaveType || 'Leave',
        reason: r.reason || r.description || '',
        applied: r.applied || r.createdAt ? new Date(r.applied || r.createdAt).toLocaleDateString() : '',
        status: r.status || 'Pending',
        title: r.title || r.type || 'Leave Request',
        document: r.document || null,
      })));
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLeaves(); }, []);

  const handleApprove = async (id, remarks = '') => {
    try {
      await api.put(`/manager/leaves/${id}/approve`, { managerRemarks: remarks });
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'Approved', managerRemarks: remarks } : r));
      if (selectedReq?.id === id) setSelectedReq(prev => ({ ...prev, status: 'Approved', managerRemarks: remarks }));
      alert('✅ Leave request approved successfully!');
    } catch (err) {
      alert('Failed to approve: ' + (err.message || 'Server error'));
    }
  };

  const handleReject = async (id, reason) => {
    try {
      await api.put(`/manager/leaves/${id}/reject`, { rejectionReason: reason || '', managerRemarks: reason || '' });
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'Rejected', rejectionReason: reason } : r));
      if (selectedReq?.id === id) setSelectedReq(null);
      setShowRejectInput(false);
      setRejectReason('');
      alert('Leave request rejected.');
    } catch (err) {
      alert('Failed to reject: ' + (err.message || 'Server error'));
    }
  };

  const filtered = filter === 'All' ? requests : requests.filter(r => r.status === filter);
  const pendingCount = requests.filter(r => r.status === 'Pending').length;

  return (
    <div className="space-y-6">
      {/* Detail / View Modal */}
      {selectedReq && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Leave Request Details</h2>
              <button onClick={() => { setSelectedReq(null); setShowRejectInput(false); setRejectReason(''); }} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-lg">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-full ${selectedReq.color} flex items-center justify-center font-bold text-sm`}>{selectedReq.avatar}</div>
                <div>
                  <h4 className="font-bold text-slate-800">{selectedReq.name}</h4>
                  <p className="text-xs text-slate-500">{selectedReq.dept} Department</p>
                </div>
                <Badge variant={statusConfig[selectedReq.status].badge} className="ml-auto">{selectedReq.status}</Badge>
              </div>

              {/* Title */}
              {selectedReq.title && (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Leave Title</label>
                  <p className="text-sm font-semibold text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">{selectedReq.title}</p>
                </div>
              )}

              <div className="space-y-3 bg-slate-50 p-4 rounded-xl text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Leave Type:</span><Badge variant="primary">{selectedReq.type}</Badge></div>
                <div className="flex justify-between"><span className="text-slate-500">Duration:</span><span className="font-semibold">{selectedReq.days} day(s)</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Dates:</span><span className="font-semibold">{selectedReq.from} → {selectedReq.to}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Applied:</span><span>{selectedReq.applied}</span></div>
              </div>

              {/* Description */}
              {selectedReq.reason && (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Description / Reason</label>
                  <p className="text-sm text-slate-600 bg-white p-3 rounded-lg border border-slate-100">{selectedReq.reason}</p>
                </div>
              )}

              {/* Medical Certificate / Document */}
              {(selectedReq.document || selectedReq.medicalCertificate) ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Medical Certificate / Attachment</label>
                  {(selectedReq.document || selectedReq.medicalCertificate).startsWith('data:image') ? (
                    <img
                      src={selectedReq.document || selectedReq.medicalCertificate}
                      alt="Attachment"
                      className="w-full max-h-60 object-contain rounded-xl border border-slate-200"
                    />
                  ) : (
                    <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
                      <FileText className="w-5 h-5 text-blue-500" />
                      <span className="text-sm text-blue-700 font-medium flex-1">Document Attached</span>
                      <button
                        onClick={() => {
                          const doc = selectedReq.document || selectedReq.medicalCertificate;
                          const w = window.open();
                          w.document.write(`<iframe src="${doc}" style="width:100%;height:100vh;border:none;"></iframe>`);
                        }}
                        className="px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        View File
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-xs text-slate-400 italic text-center py-1">No document attached</div>
              )}

              {/* Rejection reason input */}
              {showRejectInput && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Rejection Reason (optional)</label>
                  <textarea
                    rows={2}
                    value={rejectReason}
                    onChange={e => setRejectReason(e.target.value)}
                    placeholder="Enter reason for rejection..."
                    className="w-full px-3 py-2 border border-red-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-200"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 p-6 border-t border-slate-100 bg-slate-50">
              <Button variant="secondary" onClick={() => { setSelectedReq(null); setShowRejectInput(false); setRejectReason(''); }}>Back</Button>
              {selectedReq.status === 'Pending' && (
                <>
                  {showRejectInput ? (
                    <>
                      <Button variant="secondary" className="text-slate-600" onClick={() => setShowRejectInput(false)}>Cancel</Button>
                      <Button variant="secondary" className="text-red-600 hover:bg-red-50 hover:border-red-200" onClick={() => handleReject(selectedReq.id, rejectReason)}>Confirm Reject</Button>
                    </>
                  ) : (
                    <Button variant="secondary" className="text-red-600 hover:bg-red-50 hover:border-red-200" onClick={() => setShowRejectInput(true)}>Reject</Button>
                  )}
                  <Button variant="primary" onClick={() => handleApprove(selectedReq.id)}>Approve</Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Leave Management</h1>
          <p className="text-slate-500 mt-1">Review and manage employee leave requests</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchLeaves} className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors" title="Refresh">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
            <Clock className="w-4 h-4 text-amber-600" />
            <span className="text-sm font-semibold text-amber-700">{pendingCount} Pending</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Requests', value: requests.length, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Approved', value: requests.filter(r => r.status === 'Approved').length, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Pending', value: pendingCount, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Rejected', value: requests.filter(r => r.status === 'Rejected').length, color: 'text-red-600', bg: 'bg-red-50' },
        ].map(s => (
          <Card key={s.label} className="p-4!">
            <p className="text-xs font-medium text-slate-500 mb-1">{s.label}</p>
            <p className={`text-2xl font-bold ${s.color}`}>{loading ? '…' : s.value}</p>
          </Card>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${filter === f ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>
            {f}
            {f === 'Pending' && pendingCount > 0 && <span className="ml-2 bg-amber-500 text-white text-xs rounded-full px-1.5 py-0.5">{pendingCount}</span>}
          </button>
        ))}
      </div>

      {/* Leave Request Cards */}
      {loading ? (
        <p className="text-center text-slate-400 py-8">Loading leave requests…</p>
      ) : filtered.length === 0 ? (
        <Card className="p-8! text-center"><p className="text-slate-400">No {filter !== 'All' ? filter.toLowerCase() : ''} requests found</p></Card>
      ) : (
        <div className="space-y-4">
          {filtered.map(req => {
const cfg = statusConfig[req.status] || {
  badge: "secondary",
  icon: Clock,
};            return (
              <Card key={req.id} className={`hover:shadow-md transition-all duration-300 border-l-4 ${req.status === 'Pending' ? 'border-l-amber-400' : req.status === 'Approved' ? 'border-l-emerald-400' : 'border-l-red-400'}`}>
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  {/* Employee Info */}
                  <div className="flex items-center gap-3 flex-1">
                    <div className={`w-12 h-12 rounded-full ${req.color} flex items-center justify-center font-bold text-sm shrink-0`}>{req.avatar}</div>
                    <div>
                      <h4 className="font-semibold text-slate-800">{req.name}</h4>
                      <p className="text-xs text-slate-500">{req.dept}</p>
                    </div>
                  </div>
                  {/* Leave Details */}
                  <div className="flex flex-wrap gap-4 flex-2">
                    <div>
                      <p className="text-xs text-slate-500 mb-0.5">Title</p>
                      <p className="text-sm font-semibold text-slate-700">{req.title || req.type}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-0.5">Type</p>
                      <Badge variant="primary">{req.type}</Badge>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-0.5">Duration</p>
                      <p className="text-sm font-semibold text-slate-700">{req.days} day(s)</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-0.5">Dates</p>
                      <div className="flex items-center gap-1.5 text-sm text-slate-700">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {req.from} → {req.to}
                      </div>
                    </div>
                    {req.document && (
                      <div>
                        <p className="text-xs text-slate-500 mb-0.5">Document</p>
                        <span className="inline-flex items-center gap-1 text-xs text-blue-600 font-semibold"><FileText className="w-3.5 h-3.5" /> Attached</span>
                      </div>
                    )}
                  </div>
                  {/* Status & Actions */}
                  <div className="flex items-center gap-3 shrink-0">
                    <Badge variant={cfg.badge}>{req.status}</Badge>
                    <button
                      onClick={() => setSelectedReq(req)}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    {req.status === 'Pending' && (
                      <div className="flex gap-2">
                        <Button variant="primary" size="sm" className="gap-1" onClick={() => handleApprove(req.id)}>
                          <Check className="w-3.5 h-3.5" />Approve
                        </Button>
                        <Button variant="secondary" size="sm" className="gap-1 text-red-600 hover:bg-red-50 hover:border-red-200" onClick={() => { setSelectedReq(req); setShowRejectInput(true); }}>
                          <X className="w-3.5 h-3.5" />Reject
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Leaves;
