import React, { useState, useEffect } from 'react';
import {
  UserCog, Search, Mail, Phone, Calendar, ShieldCheck, ShieldAlert,
  Trash2, CheckCircle2, XCircle, AlertCircle, Building2, Eye, Shield, ToggleLeft, ToggleRight
} from 'lucide-react';
import { api } from '../../utils/api';

const approvalBadge = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200 animate-pulse',
  Approved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Rejected: 'bg-rose-100 text-rose-800 border-rose-200'
};

const accessBadge = {
  Active: 'bg-teal-100 text-teal-800 border-teal-200',
  Inactive: 'bg-slate-100 text-slate-600 border-slate-200'
};

const Managers = () => {
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterApproval, setFilterApproval] = useState('All');
  const [filterAccess, setFilterAccess] = useState('All');
  const [toast, setToast] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [submittingId, setSubmittingId] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchManagers = async () => {
    try {
      const data = await api.get('/admin/managers');
      setManagers(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast(err.message || 'Failed to fetch managers', 'error');
      setManagers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchManagers();
  }, []);

  const handleApprove = async (id) => {
    setSubmittingId(id);
    try {
      await api.post(`/admin/managers/${id}/approve`, {});
      showToast('Manager approved successfully and office details updated.');
      fetchManagers();
    } catch (err) {
      showToast(err.message || 'Failed to approve manager', 'error');
    } finally {
      setSubmittingId(null);
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Are you sure you want to reject this manager registration?')) return;
    setSubmittingId(id);
    try {
      await api.post(`/admin/managers/${id}/reject`, {});
      showToast('Manager registration rejected.', 'warning');
      fetchManagers();
    } catch (err) {
      showToast(err.message || 'Failed to reject manager', 'error');
    } finally {
      setSubmittingId(null);
    }
  };

  const toggleAccess = async (manager) => {
    const newStatus = manager.status === 'Active' ? 'Inactive' : 'Active';
    setSubmittingId(manager._id);
    try {
      await api.put(`/admin/managers/${manager._id}/status`, { status: newStatus });
      showToast(`Manager access set to ${newStatus}`);
      fetchManagers();
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    } finally {
      setSubmittingId(null);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setSubmittingId(confirmDelete._id);
    try {
      await api.delete(`/admin/managers/${confirmDelete._id}`);
      showToast('Manager record deleted successfully.', 'warning');
      setConfirmDelete(null);
      fetchManagers();
    } catch (err) {
      showToast(err.message || 'Failed to delete manager', 'error');
    } finally {
      setSubmittingId(null);
    }
  };

  // Stats computation
  const total = managers.length;
  const pendingCount = managers.filter(m => m.approvalStatus === 'Pending').length;
  const activeCount = managers.filter(m => m.approvalStatus === 'Approved' && m.status === 'Active').length;
  const inactiveCount = managers.filter(m => m.status === 'Inactive' || m.approvalStatus === 'Rejected').length;

  // Search & Filter Logic
  const filtered = managers.filter(m => {
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      (m.officeCode || '').toLowerCase().includes(search.toLowerCase());

    const matchesApproval = filterApproval === 'All' || m.approvalStatus === filterApproval;
    const matchesAccess = filterAccess === 'All' || m.status === filterAccess;

    return matchesSearch && matchesApproval && matchesAccess;
  });

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toast && (
        <div className={`fixed top-5 right-5 z-100 px-5 py-3 rounded-2xl text-white text-sm font-semibold shadow-2xl transition-all duration-300 transform scale-100 flex items-center gap-2 ${
          toast.type === 'error' ? 'bg-linear-to-r from-rose-500 to-red-600' :
          toast.type === 'warning' ? 'bg-linear-to-r from-amber-500 to-orange-600' :
          'bg-linear-to-r from-emerald-500 to-teal-600'
        }`}>
          {toast.type === 'error' ? <ShieldAlert className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Manager Accounts</h1>
          <p className="text-slate-500 text-sm mt-1.5 flex items-center gap-1.5">
            <UserCog className="w-4 h-4 text-purple-500" />
            Administer workspace managers, handle verification workflows, and configure active access.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { label: 'Total Managers', count: total, color: 'from-blue-500 to-indigo-600', text: 'text-blue-600' },
          { label: 'Pending Approval', count: pendingCount, color: 'from-amber-500 to-orange-600', text: 'text-amber-600', highlight: pendingCount > 0 },
          { label: 'Active Managers', count: activeCount, color: 'from-emerald-500 to-teal-600', text: 'text-emerald-600' },
          { label: 'Inactive / Suspended', count: inactiveCount, color: 'from-slate-600 to-slate-700', text: 'text-slate-600' }
        ].map((s, idx) => (
          <div key={idx} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 relative overflow-hidden hover:shadow-md transition-shadow">
            <div className={`absolute top-0 left-0 h-1.5 w-full bg-linear-to-r ${s.color}`} />
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{s.label}</p>
                <h4 className="text-3xl font-bold text-slate-800 mt-2">{s.count}</h4>
              </div>
              {s.highlight && (
                <span className="flex h-3.5 w-3.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-orange-500"></span>
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:bg-white transition-all"
            placeholder="Search managers by name, email or office..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Approval:</span>
            <select
              value={filterApproval}
              onChange={e => setFilterApproval(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:ring-2 focus:ring-purple-500/20 focus:outline-none"
            >
              <option value="All">All Verification</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Access:</span>
            <select
              value={filterAccess}
              onChange={e => setFilterAccess(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:ring-2 focus:ring-purple-500/20 focus:outline-none"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {(search || filterApproval !== 'All' || filterAccess !== 'All') && (
            <button
              onClick={() => { setSearch(''); setFilterApproval('All'); setFilterAccess('All'); }}
              className="px-3 py-2 bg-purple-50 text-purple-600 hover:bg-purple-100 transition-colors text-xs font-semibold rounded-xl"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Table / Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-48 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="w-9 h-9 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-100">
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Manager</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Department Code</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Verification</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden lg:table-cell">Joined</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden xl:table-cell">Last Login</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(manager => {
                  const initials = manager.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
                  const isSubmitting = submittingId === manager._id;

                  return (
                    <tr key={manager._id} className="hover:bg-slate-50/50 transition-colors">
                      {/* Name / Contact */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-linear-to-tr from-purple-500 to-indigo-600 flex items-center justify-center font-bold text-white text-xs shadow-inner">
                            {initials}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-800">{manager.name}</p>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-xs text-slate-500 mt-0.5">
                              <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" />{manager.email}</span>
                              {manager.phone && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" />{manager.phone}</span>}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Office Mapping */}
                      <td className="px-6 py-4">
                        {manager.officeCode ? (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-purple-50 border border-purple-100 text-purple-700 font-semibold text-xs">
                            <Building2 className="w-3.5 h-3.5" />
                            {manager.officeCode}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 font-medium italic">No office linked</span>
                        )}
                      </td>

                      {/* Verification Status */}
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${approvalBadge[manager.approvalStatus] || 'bg-slate-100 text-slate-700'}`}>
                          {manager.approvalStatus === 'Pending' && <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-amber-500 animate-ping" />}
                          {manager.approvalStatus}
                        </span>
                      </td>

                      {/* Joined Date */}
                      <td className="px-6 py-4 text-xs text-slate-500 font-medium hidden lg:table-cell">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {new Date(manager.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                        </div>
                      </td>

                      {/* Last Login */}
                      <td className="px-6 py-4 text-xs text-slate-500 font-semibold hidden xl:table-cell">
                        {manager.lastLogin || 'Never logged in'}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {manager.approvalStatus === 'Pending' ? (
                            <>
                              <button
                                onClick={() => handleApprove(manager._id)}
                                disabled={isSubmitting}
                                title="Approve Manager"
                                className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all border border-transparent hover:border-emerald-200 cursor-pointer disabled:opacity-50"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleReject(manager._id)}
                                disabled={isSubmitting}
                                title="Reject Manager"
                                className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-all border border-transparent hover:border-rose-200 cursor-pointer disabled:opacity-50"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => setConfirmDelete(manager)}
                              disabled={isSubmitting}
                              title="Delete Record"
                              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all border border-transparent hover:border-rose-200 cursor-pointer disabled:opacity-50"
                            >
                              <Trash2 className="w-4.5 h-4.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filtered.length === 0 && (
            <div className="py-12 px-6 text-center">
              <UserCog className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-600 font-bold text-lg">No managers match filters</p>
              <p className="text-slate-400 text-sm mt-1">Adjust search parameters or status dropdowns to expand results.</p>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100">
            <div className="p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center mx-auto text-rose-500">
                <AlertCircle className="w-6 h-6 animate-bounce" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">Delete Manager Account?</h3>
                <p className="text-slate-500 text-sm mt-2">
                  Are you sure you want to permanently delete the account of <strong>{confirmDelete.name}</strong>?
                  This action clears branding bindings, disables their login, and cannot be undone.
                </p>
              </div>
            </div>
            <div className="bg-slate-50 px-6 py-4 flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-bold hover:bg-white transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={submittingId === confirmDelete._id}
                className="flex-1 py-2.5 rounded-xl bg-linear-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white text-sm font-bold shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50"
              >
                {submittingId === confirmDelete._id ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Managers;