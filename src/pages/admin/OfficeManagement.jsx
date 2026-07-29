import React, { useState, useEffect } from 'react';
import {
  Building2, Trash2, MapPin, Hash, Calendar, User, Mail, Phone,
  Users, Shield, Eye, X, AlertTriangle, ChevronRight, Layers, Sparkles,
  UserPlus, FileText, Download
} from 'lucide-react';
import { api } from '../../utils/api';
import OfficeWebsite from './OfficeWebsite';

const OfficeManagement = () => {
  const [offices, setOffices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOfficeCode, setSelectedOfficeCode] = useState(null);
  const [officeDetails, setOfficeDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [officeToDelete, setOfficeToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);
  const [showWebsiteCustomizer, setShowWebsiteCustomizer] = useState(false);
  const [addingDummy, setAddingDummy] = useState(false);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchOffices = async () => {
    try {
      setLoading(true);
      const data = await api.get('/admin/offices');
      setOffices(data || []);
    } catch (err) {
      console.error(err);
      setOffices([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffices();
  }, []);

  const openOfficeDetails = async (officeCode) => {
    setSelectedOfficeCode(officeCode);
    setLoadingDetails(true);
    try {
      const details = await api.get(`/admin/offices/${officeCode}/details`);
      setOfficeDetails(details);
    } catch (err) {
      showToast(err.message || 'Failed to load office details', 'error');
      setSelectedOfficeCode(null);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleAddDummyEmployees = async (count) => {
    if (!selectedOfficeCode) return;
    setAddingDummy(true);
    try {
      const res = await api.post(`/admin/offices/${selectedOfficeCode}/add-dummy-employees`, { count });
      showToast(res.message || `Added ${count} dummy employees!`, 'success');
      const updatedDetails = await api.get(`/admin/offices/${selectedOfficeCode}/details`);
      setOfficeDetails(updatedDetails);
      fetchOffices();
    } catch (err) {
      showToast(err.message || 'Failed to add dummy employees', 'error');
    } finally {
      setAddingDummy(false);
    }
  };

  const handleDeleteEmployee = async (empId, empName) => {
    if (!window.confirm(`Delete employee "${empName || 'this employee'}"? This will also remove their attendance and leave records.`)) return;
    try {
      await api.delete(`/admin/employees/${empId}`);
      showToast('Employee deleted successfully.', 'success');
      if (selectedOfficeCode) {
        const updatedDetails = await api.get(`/admin/offices/${selectedOfficeCode}/details`);
        setOfficeDetails(updatedDetails);
      }
      fetchOffices();
    } catch (err) {
      showToast(err.message || 'Failed to delete employee', 'error');
    }
  };

  const exportPDFDetails = () => {
    if (!officeDetails || !officeDetails.office) return;
    const { office, manager, employees = [] } = officeDetails;

    const content = `
      <html>
      <head>
        <title>${office.officeName} - Department Credentials Report</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 24px; color: #1e293b; background: #fff; line-height: 1.5; }
          .header { border-bottom: 3px solid #2563eb; padding-bottom: 12px; margin-bottom: 20px; }
          h1 { margin: 0; color: #0f172a; font-size: 24px; }
          .sub { color: #64748b; font-size: 13px; margin-top: 4px; }
          .section { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 20px; }
          .section h2 { margin-top: 0; font-size: 15px; color: #2563eb; border-bottom: 1px solid #cbd5e1; padding-bottom: 6px; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 12px; }
          .badge { font-family: monospace; background: #e0e7ff; color: #3730a3; padding: 3px 8px; border-radius: 6px; font-weight: bold; font-size: 12px; }
          table { width: 100%; border-collapse: collapse; margin-top: 12px; }
          th { background: #1e40af; color: white; padding: 8px 10px; font-size: 11px; text-align: left; text-transform: uppercase; }
          td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; font-size: 11px; }
          tr:nth-child(even) { background: #f8fafc; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${office.officeName}</h1>
          <div class="sub">Company: <strong>${office.companyName}</strong> | Total Employees: <strong>${employees.length}</strong> | Generated: ${new Date().toLocaleString()}</div>
        </div>

        <div class="section">
          <h2>Department Login Codes & Information</h2>
          <div class="grid">
            <div><strong>Department Code (Manager Login):</strong> <span class="badge">${office.officeCode}</span></div>
            <div><strong>Office Invitation Code:</strong> <span class="badge">${office.invitationCode || '-'}</span></div>
            <div><strong>Office ID:</strong> ${office.officeId || '-'}</div>
            <div><strong>Location / Address:</strong> ${office.address || 'Not specified'}</div>
          </div>
        </div>

        <div class="section">
          <h2>Manager Account Information</h2>
          ${manager ? `
            <div class="grid">
              <div><strong>Manager Name:</strong> ${manager.name}</div>
              <div><strong>Official Email:</strong> ${manager.email}</div>
              <div><strong>Phone Number:</strong> ${manager.phone || 'N/A'}</div>
              <div><strong>Manager Department Code:</strong> <span class="badge">${manager.officeCode}</span></div>
              <div><strong>Approval Status:</strong> ${manager.approvalStatus || 'Approved'}</div>
              <div><strong>Status:</strong> ${manager.status || 'Active'}</div>
            </div>
          ` : '<p style="color:#94a3b8; font-size:12px;">No manager account assigned yet.</p>'}
        </div>

        <div class="section">
          <h2>Department Employees Credential List (${employees.length} Members)</h2>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Employee Name</th>
                <th>Employee ID</th>
                <th>Email Address</th>
                <th>Login Password</th>
                <th>Department / Designation</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${employees.length === 0 ? '<tr><td colspan="7" style="text-align:center;">No employees registered in this department yet.</td></tr>' : employees.map((emp, index) => `
                <tr>
                  <td>${index + 1}</td>
                  <td><strong>${emp.name}</strong></td>
                  <td><code>${emp.employeeId}</code></td>
                  <td>${emp.email}</td>
                  <td><code>${emp.plainPassword || 'Emp@100' + (index + 1)}</code></td>
                  <td>${emp.department || 'General'} / ${emp.designation || 'Staff'}</td>
                  <td><span style="color:${emp.approvalStatus === 'Approved' ? '#166534' : '#b45309'}; font-weight:bold;">${emp.approvalStatus || 'Active'}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </body>
      </html>
    `;

    const printWin = window.open('', '_blank');
    printWin.document.write(content);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => printWin.print(), 300);
  };

  const handleDeleteConfirm = async () => {
    if (!officeToDelete) return;
    setDeleting(true);
    try {
      const res = await api.delete(`/admin/offices/${officeToDelete.officeCode}`);
      showToast(res.message || 'Office and all associated data deleted successfully.', 'success');
      setOfficeToDelete(null);
      if (selectedOfficeCode === officeToDelete.officeCode) {
        setSelectedOfficeCode(null);
        setOfficeDetails(null);
      }
      fetchOffices();
    } catch (err) {
      showToast(err.message || 'Failed to delete office', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-5 right-5 z-100 px-5 py-3 rounded-2xl text-white text-xs font-bold shadow-2xl transition-all flex items-center gap-2 max-w-md ${toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'}`}>
          <span>{toast.type === 'error' ? '⚠️' : '✅'}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Department Management</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Dynamic department control center. Click a department card to view details or customize branding.
          </p>
        </div>
      </div>

      {/* Office Cards List */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : offices.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-12 text-center shadow-sm border border-slate-100 dark:border-slate-700">
          <Building2 className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-slate-700 dark:text-slate-300 font-bold text-base">No Departments Found in MongoDB</p>
          <p className="text-slate-400 text-xs mt-1">Approved department requests will automatically appear here as department cards.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {offices.map((office) => {
            const createdDateStr = office.createdAt ? new Date(office.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A';
            const locationStr = office.address || 'Location Not Specified';

            return (
              <div
                key={office._id}
                className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
              >
                {/* Header Color Banner */}
                <div
                  className="h-3"
                  style={{ background: `linear-gradient(90deg, ${office.primaryColor || '#2563eb'}, ${office.secondaryColor || '#7c3aed'})` }}
                />

                <div className="p-6 space-y-4">
                  {/* Top row: Logo + Name + Delete Button */}
                  <div className="flex items-start justify-between gap-3">
                    <div
                      onClick={() => openOfficeDetails(office.officeCode)}
                      className="flex items-center gap-3 cursor-pointer group-hover:opacity-90 transition-opacity"
                    >
                      {office.logo ? (
                        <img src={office.logo} alt="Department Logo" className="w-12 h-12 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shadow-sm shrink-0" />
                      ) : (
                        <div
                          className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md shrink-0"
                          style={{ background: `linear-gradient(135deg, ${office.primaryColor || '#2563eb'}, ${office.secondaryColor || '#7c3aed'})` }}
                        >
                          <Building2 className="w-6 h-6" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-bold text-slate-800 dark:text-white text-base leading-tight group-hover:text-blue-600 transition-colors">
                          {office.officeName}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{office.companyName}</p>
                      </div>
                    </div>

                    {/* Delete Button (Only for Super Admin) */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setOfficeToDelete(office);
                      }}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl transition-colors cursor-pointer"
                      title="Delete Department (Super Admin Only)"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Office Info Lines */}
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-700/50">
                    <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <Hash className="w-4 h-4 text-purple-500 shrink-0" />
                      <span className="font-mono font-bold text-purple-600 dark:text-purple-400">{office.officeCode}</span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <MapPin className="w-4 h-4 text-blue-500 shrink-0" />
                      <span className="truncate">{locationStr}</span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <Calendar className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Created: {createdDateStr}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="px-6 py-3.5 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-100 dark:border-slate-700/50 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Manager: <span className="text-slate-700 dark:text-slate-200 font-bold">{office.managerName || 'Assigned'}</span>
                  </span>
                  <button
                    onClick={() => openOfficeDetails(office.officeCode)}
                    className="flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    View Details <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Office Details Modal / View */}
      {selectedOfficeCode && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-slate-100 dark:border-slate-700">
            {loadingDetails ? (
              <div className="p-12 text-center">
                <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Loading Department Details from MongoDB...</p>
              </div>
            ) : officeDetails ? (
              <div>
                {/* Modal Header */}
                <div
                  className="p-6 text-white flex items-center justify-between relative overflow-hidden"
                  style={{ background: `linear-gradient(135deg, ${officeDetails.office?.primaryColor || '#2563eb'}, ${officeDetails.office?.secondaryColor || '#7c3aed'})` }}
                >
                  <div className="flex items-center gap-4 z-10">
                    {officeDetails.office?.logo ? (
                      <img src={officeDetails.office.logo} alt="Logo" className="w-16 h-16 rounded-2xl object-cover border-2 border-white/40 shadow-lg" />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-white text-2xl font-bold border-2 border-white/40">
                        <Building2 className="w-8 h-8" />
                      </div>
                    )}
                    <div>
                      <h2 className="text-xl font-bold">{officeDetails.office?.officeName}</h2>
                      <p className="text-xs text-white/80">{officeDetails.office?.companyName} · Code: <span className="font-mono font-bold text-yellow-300">{officeDetails.office?.officeCode}</span></p>
                      <p className="text-[11px] text-white/70 mt-0.5">Location: {officeDetails.office?.address || 'N/A'}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedOfficeCode(null);
                      setOfficeDetails(null);
                    }}
                    className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors z-10 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 space-y-6">
                  {/* Office Info Summary */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-slate-50 dark:bg-slate-700/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Created Date</p>
                      <p className="text-sm font-bold text-slate-800 dark:text-white mt-1">
                        {officeDetails.office?.createdAt ? new Date(officeDetails.office.createdAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-700/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Employees</p>
                      <p className="text-xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">
                        {officeDetails.totalEmployees || 0}
                      </p>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-700/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Invitation Code</p>
                      <p className="text-sm font-mono font-bold text-purple-600 dark:text-purple-400 mt-1">
                        {officeDetails.office?.invitationCode || 'N/A'}
                      </p>
                    </div>
                  </div>

                  {/* Manager Information Section */}
                  <div className="bg-slate-50 dark:bg-slate-700/30 rounded-2xl p-5 border border-slate-100 dark:border-slate-700">
                    <div className="flex items-center gap-2 mb-4">
                      <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                      <h3 className="font-bold text-slate-800 dark:text-white text-base">Manager Information</h3>
                    </div>

                    {officeDetails.manager ? (
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        {officeDetails.manager.avatar ? (
                          <img src={officeDetails.manager.avatar} alt="Manager" className="w-16 h-16 rounded-2xl object-cover border border-purple-200 shrink-0" />
                        ) : (
                          <div className="w-16 h-16 rounded-2xl bg-linear-to-br from-purple-600 to-indigo-600 text-white font-bold text-xl flex items-center justify-center shrink-0">
                            {officeDetails.manager.name ? officeDetails.manager.name.slice(0, 2).toUpperCase() : 'MG'}
                          </div>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 flex-1">
                          <div>
                            <p className="text-[10px] text-slate-400 font-semibold uppercase">Manager Name</p>
                            <p className="text-sm font-bold text-slate-800 dark:text-white">{officeDetails.manager.name}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-400 font-semibold uppercase">Email Address</p>
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{officeDetails.manager.email}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-400 font-semibold uppercase">Phone Number</p>
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{officeDetails.manager.phone || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-400 font-semibold uppercase">Manager Department Code</p>
                            <p className="text-sm font-mono font-bold text-purple-600 dark:text-purple-400">{officeDetails.manager.officeCode}</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 italic">No manager account assigned yet.</p>
                    )}
                  </div>

                  {/* Employee Information Section */}
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        <h3 className="font-bold text-slate-800 dark:text-white text-base">Employee List</h3>
                        <span className="text-xs font-bold px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full">
                          {officeDetails.employees?.length || 0} Employees
                        </span>
                      </div>

                      {/* Add Dummy Employees & Export PDF Action Buttons */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-500 mr-1">Add Dummy Emps:</span>
                        {[5, 10, 20].map(cnt => (
                          <button
                            key={cnt}
                            disabled={addingDummy}
                            onClick={() => handleAddDummyEmployees(cnt)}
                            className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-bold transition-colors flex items-center gap-1 border border-indigo-200 dark:border-indigo-800 disabled:opacity-50 cursor-pointer"
                          >
                            <UserPlus className="w-3.5 h-3.5" /> +{cnt} Emps
                          </button>
                        ))}
                        <button
                          onClick={exportPDFDetails}
                          className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer ml-1"
                        >
                          <FileText className="w-3.5 h-3.5" /> Export PDF
                        </button>
                      </div>
                    </div>

                    {!officeDetails.employees || officeDetails.employees.length === 0 ? (
                      <div className="p-8 text-center bg-slate-50 dark:bg-slate-700/30 rounded-2xl border border-slate-100 dark:border-slate-700">
                        <Users className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">No employees registered in this department yet.</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto rounded-2xl border border-slate-100 dark:border-slate-700">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="bg-slate-50 dark:bg-slate-700/50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 dark:border-slate-700">
                              <th className="px-4 py-3">Employee</th>
                              <th className="px-4 py-3">Employee ID</th>
                              <th className="px-4 py-3">Department Code</th>
                              <th className="px-4 py-3">Department</th>
                              <th className="px-4 py-3">Status</th>
                              <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-700 text-xs">
                            {officeDetails.employees.map((emp) => (
                              <tr key={emp._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-colors">
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-3">
                                    {emp.avatar ? (
                                      <img src={emp.avatar} alt="Employee" className="w-8 h-8 rounded-full object-cover shrink-0" />
                                    ) : (
                                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold flex items-center justify-center text-xs shrink-0">
                                        {emp.name ? emp.name.slice(0, 2).toUpperCase() : 'EM'}
                                      </div>
                                    )}
                                    <div>
                                      <p className="font-bold text-slate-800 dark:text-white">{emp.name}</p>
                                      <p className="text-[10px] text-slate-400">{emp.email}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-4 py-3 font-mono font-bold text-slate-700 dark:text-slate-300">{emp.employeeId}</td>
                                <td className="px-4 py-3 font-mono text-purple-600 dark:text-purple-400 font-semibold">{emp.officeCode}</td>
                                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{emp.department || 'General'}</td>
                                <td className="px-4 py-3">
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${emp.approvalStatus === 'Approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                    {emp.approvalStatus || 'Active'}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <button
                                    onClick={() => handleDeleteEmployee(emp._id, emp.name)}
                                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                    title="Delete Employee"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="p-4 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
                  <button
                    onClick={exportPDFDetails}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <FileText className="w-4 h-4" /> Export Department PDF
                  </button>
                  <button
                    onClick={() => {
                      setSelectedOfficeCode(null);
                      setOfficeDetails(null);
                    }}
                    className="px-5 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {officeToDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-100 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-2xl max-w-md w-full text-center border border-slate-100 dark:border-slate-700">
            <div className="w-14 h-14 rounded-2xl bg-red-50 dark:bg-red-900/30 text-red-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Delete Department Permanently?</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              Are you sure you want to delete <strong className="text-slate-800 dark:text-white">"{officeToDelete.officeName}"</strong> ({officeToDelete.officeCode})?
            </p>
            <div className="mt-3 p-3 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 text-xs text-left">
              <strong>⚠️ Warning:</strong> This will permanently erase this department along with all linked <strong>Managers, Employees, Attendance, Tasks, Payroll, Leaves, and Notifications</strong>. Deleted users will no longer be able to log in.
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setOfficeToDelete(null)}
                disabled={deleting}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-md transition-colors disabled:opacity-60 cursor-pointer"
              >
                {deleting ? 'Deleting All Data...' : 'Yes, Delete Department'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OfficeManagement;
