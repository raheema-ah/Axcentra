import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../../utils/api';
import {
  Search, Plus, Eye, Edit, Trash2,
  ChevronLeft, ChevronRight, Upload, Phone, Mail, MapPin,
  Download
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { downloadAsPDF } from '../../utils/pdf';

const departments = ['All', 'Marketing', 'Engineering', 'HR', 'Sales', 'Finance', 'IT', 'Operations'];

const Employees = () => {
  const [empList, setEmpList] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [pendingEmployees, setPendingEmployees] = useState([]);
  const [approvingId, setApprovingId] = useState(null);
  const [toast, setToast] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [credentials, setCredentials] = useState(null); // { name, employeeId, tempPassword, officeCode }

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const isBase64Image = (str) => {
    if (!str) return false;
    return str.startsWith('data:image') || (str.length > 100 && /^[A-Za-z0-9+/=]+$/.test(str.slice(0, 50)));
  };

  const normalizeEmp = (e) => {
    const colors = ['bg-blue-100 text-blue-600', 'bg-pink-100 text-pink-600', 'bg-emerald-100 text-emerald-600', 'bg-amber-100 text-amber-600', 'bg-violet-100 text-violet-600', 'bg-cyan-100 text-cyan-600'];
    const initials = (e.name || '').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'EE';
    const rawId = e.employeeId || e.id || e._id || '';
    const displayId = (rawId.startsWith('AX-') || rawId.startsWith('EMP-')) ? rawId : (e._id ? `AX-${e._id.slice(-4).toUpperCase()}` : 'AX-001');
    const avatarRaw = e.avatar || '';
    const hasPhoto = isBase64Image(avatarRaw);
    const avatarSrc = hasPhoto ? (avatarRaw.startsWith('data:image') ? avatarRaw : `data:image/jpeg;base64,${avatarRaw}`) : null;
    return {
      ...e,
      id: e._id || e.id || e.employeeId,
      displayId,
      dept: e.department || e.dept || 'General',
      initials,
      avatarSrc,
      hasPhoto,
      color: e.color || colors[Math.floor(Math.random() * colors.length)],
      salary: e.salary ? (String(e.salary).startsWith('$') ? e.salary : `$${Number(e.salary).toLocaleString()}`) : '$8,000',
      designation: e.designation || 'Employee',
      joining: e.joining || (e.createdAt ? new Date(e.createdAt).toISOString().split('T')[0] : '—'),
      gender: e.gender || '—',
    };
  };

  const loadEmployees = useCallback(async () => {
    try {
      const data = await api.get('/manager/employees');
      const approved = data.filter(e => e.approvalStatus === 'Approved' || !e.approvalStatus);
      setEmpList(approved.map(normalizeEmp));
    } catch (err) {
      showToast('Failed to load employees: ' + (err.message || 'Server error'), 'error');
      setEmpList([]);
    } finally {
      setLoadingEmployees(false);
    }
  }, []);

  const loadPending = useCallback(async () => {
    try {
      const data = await api.get('/manager/employees/pending');
      setPendingEmployees(data);
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    loadEmployees();
    loadPending();
  }, [loadEmployees, loadPending]);

  const handleApprove = async (emp) => {
    setApprovingId(emp._id);
    try {
      const res = await api.post(`/manager/employees/${emp._id}/approve`);
      setPendingEmployees(prev => prev.filter(e => e._id !== emp._id));
      setEmpList(prev => [normalizeEmp({ ...res.employee, ...emp }), ...prev]);
      showToast(`${emp.name} approved!`);
      // Show credentials popup
      if (res.tempPassword) {
        setCredentials({
          name: emp.name,
          employeeId: res.employeeId || emp.employeeId,
          tempPassword: res.tempPassword,
        });
      }
    } catch (err) {
      showToast('Failed to approve: ' + (err.message || 'Unknown error'), 'error');
    } finally {
      setApprovingId(null);
    }
  };

  const handleReject = async (emp) => {
    const reason = window.prompt(`Are you sure you want to reject ${emp.name}'s registration? Option: Enter rejection reason below:`);
    if (reason === null) return; // User cancelled
    setApprovingId(emp._id + '_reject');
    try {
      await api.post(`/manager/employees/${emp._id}/reject`, { rejectionReason: reason });
      setPendingEmployees(prev => prev.filter(e => e._id !== emp._id));
      showToast(`${emp.name} rejected`);
    } catch (err) {
      showToast('Failed to reject: ' + (err.message || 'Unknown error'), 'error');
    } finally {
      setApprovingId(null);
    }
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '', id: '', email: '', phone: '', dept: 'Marketing', designation: '', joining: '', salary: '', status: 'Active', gender: 'Male'
  });

  const handleOpenAdd = () => {
    setFormData({ name: '', id: `AX-${String(empList.length + 1).padStart(3, '0')}`, email: '', phone: '', dept: 'Marketing', designation: '', joining: new Date().toISOString().split('T')[0], salary: '8000', status: 'Active', gender: 'Male' });
    setShowAddModal(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      alert("Name and Email are required");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/manager/employees', {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        department: formData.dept,
        designation: formData.designation,
        status: formData.status,
        gender: formData.gender,
      });
      setEmpList(prev => [normalizeEmp(res), ...prev]);
      showToast('Employee added successfully!');
      // Show credentials popup
      if (res.tempPassword) {
        setCredentials({
          name: formData.name,
          employeeId: res.employeeId,
          tempPassword: res.tempPassword,
        });
      }
    } catch (err) {
      showToast(err.message || 'Failed to add employee', 'error');
    } finally {
      setSubmitting(false);
      setShowAddModal(false);
    }
  };

  const handleOpenEdit = (emp) => {
    setSelectedEmployee(emp);
    setFormData({
      ...emp,
      salary: typeof emp.salary === 'string' ? emp.salary.replace(/[^0-9]/g, '') : emp.salary || ''
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const empId = selectedEmployee._id || selectedEmployee.id;
    try {
      const res = await api.put(`/manager/employees/${empId}`, {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        department: formData.dept,
        designation: formData.designation,
        status: formData.status,
        gender: formData.gender,
      });
      setEmpList(prev => prev.map(item => (item._id === empId || item.id === empId) ? normalizeEmp({ ...res, salary: `$${Number(formData.salary || 0).toLocaleString()}`, joining: formData.joining }) : item));
      showToast('Employee updated!');
    } catch {
      setEmpList(prev => prev.map(item => item.id === selectedEmployee.id ? {
        ...formData,
        salary: `$${Number(formData.salary).toLocaleString()}`,
        avatar: formData.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
      } : item));
      showToast('Updated (offline mode)');
    } finally {
      setSubmitting(false);
      setShowEditModal(false);
      setSelectedEmployee(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;
    const emp = empList.find(e => e.id === id || e._id === id);
    const empId = emp?._id || emp?.id || id;
    try {
      await api.delete(`/manager/employees/${empId}`);
      showToast('Employee deleted!');
    } catch {
      showToast('Deleted (offline mode)');
    }
    setEmpList(prev => prev.filter(e => e.id !== id && e._id !== id));
  };

  const handleOpenView = (emp) => {
    setSelectedEmployee(emp);
    setShowViewModal(true);
  };

  // Export PDF Report
  const handleExportPDF = () => {
    const metaHtml = `
      <div class="meta-item">
        <span class="meta-label">Report Name</span>
        <span class="meta-value">Employee Directory</span>
      </div>
      <div class="meta-item">
        <span class="meta-label">Generated Date</span>
        <span class="meta-value">${new Date().toLocaleDateString()}</span>
      </div>
      <div class="meta-item">
        <span class="meta-label">Total Records</span>
        <span class="meta-value">${empList.length} Employees</span>
      </div>
      <div class="meta-item">
        <span class="meta-label">Status</span>
        <span class="meta-value badge badge-success">Official</span>
      </div>
    `;

    const tableRows = empList.map(e => `
      <tr>
        <td><strong>${e.name}</strong><br/><span style="font-size:11px;color:#64748b;">${e.designation}</span></td>
        <td style="font-family:monospace;">${e.id}</td>
        <td>${e.dept}</td>
        <td>${e.email}<br/>${e.phone}</td>
        <td>${e.salary}</td>
        <td><span class="badge ${e.status === 'Active' ? 'badge-success' : 'badge-danger'}">${e.status}</span></td>
      </tr>
    `).join('');

    const contentHtml = `
      <div class="section-title">Active Employees List</div>
      <table>
        <thead>
          <tr>
            <th>Employee</th>
            <th>ID</th>
            <th>Department</th>
            <th>Contact Details</th>
            <th>Monthly Salary</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
    `;

    downloadAsPDF("Employee Directory Report", metaHtml, contentHtml);
  };

  const filtered = empList.filter(e =>
    (selectedDept === 'All' || e.dept === selectedDept) &&
    (e.name.toLowerCase().includes(searchQuery.toLowerCase()) || (e.id || '').toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Pagination Logic
  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filtered.slice(indexOfFirstItem, indexOfLastItem);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-100 px-5 py-3 rounded-xl text-white text-sm font-medium shadow-xl transition-all ${toast.type === 'error' ? 'bg-red-500' : 'bg-emerald-500'}`}>
          {toast.type === 'error' ? '❌' : '✅'} {toast.msg}
        </div>
      )}

      {/* 🔑 Credentials Popup — shown after add/approve */}
      {credentials && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-200 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-800">🎉 Employee Login Credentials</h3>
              <button onClick={() => setCredentials(null)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-600">
                Share these credentials with <strong>{credentials.name}</strong> so they can log in.
              </p>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 font-mono text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-xs">Employee ID</span>
                  <span className="font-bold text-slate-800 bg-blue-50 px-2 py-0.5 rounded">{credentials.employeeId}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-xs">Temp Password</span>
                  <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">{credentials.tempPassword}</span>
                </div>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700">
                <strong>Note:</strong> The employee logs in using <strong>Office Code + Employee ID + Password</strong>.
                Ask them to change their password after first login.
              </div>
              <button
                onClick={() => {
                  const text = `Employee ID: ${credentials.employeeId}\nPassword: ${credentials.tempPassword}`;
                  navigator.clipboard.writeText(text).catch(() => {});
                  setCredentials(null);
                }}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors"
              >
                Copy & Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handleAddSubmit} className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Add New Employee</h2>
                <p className="text-sm text-slate-500 mt-0.5">Fill in the employee details below</p>
              </div>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-lg">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Enter full name" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Employee ID</label>
                  <input type="text" value={formData.id} readOnly className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                  <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="employee@axcentra.com" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                  <input type="tel" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} placeholder="+1 555-0000" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Monthly Salary (USD)</label>
                  <input type="number" value={formData.salary} onChange={e => setFormData({ ...formData, salary: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Designation</label>
                  <input type="text" value={formData.designation} onChange={e => setFormData({ ...formData, designation: e.target.value })} placeholder="e.g. Developer" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                  <select value={formData.dept} onChange={e => setFormData({ ...formData, dept: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm">
                    {departments.slice(1).map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Gender</label>
                  <select value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm">
                    <option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-slate-100">
              <Button type="button" variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Add Employee</Button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handleEditSubmit} className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Edit Employee Details</h2>
                <p className="text-sm text-slate-500 mt-0.5">Modify information for {selectedEmployee?.name}</p>
              </div>
              <button type="button" onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-lg">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Employee ID</label>
                  <input type="text" value={formData.id} readOnly className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                  <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                  <input type="tel" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Monthly Salary (USD)</label>
                  <input type="number" value={formData.salary} onChange={e => setFormData({ ...formData, salary: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Designation</label>
                  <input type="text" value={formData.designation} onChange={e => setFormData({ ...formData, designation: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                  <select value={formData.dept} onChange={e => setFormData({ ...formData, dept: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm">
                    {departments.slice(1).map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                  <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm">
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-slate-100">
              <Button type="button" variant="secondary" onClick={() => setShowEditModal(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Save Changes</Button>
            </div>
          </form>
        </div>
      )}

      {/* View Modal */}
      {showViewModal && selectedEmployee && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="h-24 bg-linear-to-r from-blue-600 to-indigo-600 relative">
              <button onClick={() => setShowViewModal(false)} className="absolute top-4 right-4 text-white hover:text-slate-200 font-bold text-lg">✕</button>
            </div>
            <div className="px-6 pb-6 pt-0 text-center -mt-10 relative">
              <div className={`w-20 h-20 rounded-full ${selectedEmployee.hasPhoto ? '' : selectedEmployee.color} flex items-center justify-center font-bold text-2xl mx-auto overflow-hidden border-4 border-white shadow-md`}>
                {selectedEmployee.hasPhoto
                  ? <img src={selectedEmployee.avatarSrc} alt={selectedEmployee.name} className="w-full h-full object-cover" />
                  : selectedEmployee.initials
                }
              </div>
              <h3 className="font-bold text-slate-800 text-lg mt-3">{selectedEmployee.name}</h3>
              <p className="text-xs text-blue-600 font-semibold">{selectedEmployee.designation}</p>
              <p className="text-xs text-slate-500 mt-1">{selectedEmployee.id} · {selectedEmployee.dept} Dept</p>

              <div className="mt-6 space-y-3.5 text-left bg-slate-50 p-4 rounded-xl text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Email:</span><span className="font-semibold text-slate-800">{selectedEmployee.email}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Phone:</span><span className="font-semibold text-slate-800">{selectedEmployee.phone}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Salary:</span><span className="font-semibold text-slate-800">{selectedEmployee.salary}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Joined:</span><span className="font-semibold text-slate-800">{selectedEmployee.joining}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Status:</span><Badge variant={selectedEmployee.status === 'Active' ? 'success' : 'danger'}>{selectedEmployee.status}</Badge></div>
              </div>

              <div className="mt-6 flex gap-2">
                <Button variant="secondary" className="w-full" onClick={() => setShowViewModal(false)}>Close</Button>
                <Button variant="primary" className="w-full" onClick={() => { setShowViewModal(false); handleOpenEdit(selectedEmployee); }}><Edit className="w-4 h-4 mr-2" />Edit</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Employee Management</h1>
          <p className="text-slate-500 mt-1">Manage all your employees in one place</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" size="md" onClick={handleExportPDF}><Download className="w-4 h-4 mr-2" />Export Directory (PDF)</Button>
          <Button variant="primary" size="md" onClick={handleOpenAdd}><Plus className="w-4 h-4 mr-2" />Add Employee</Button>
        </div>
      </div>

      {/* Pending Approvals Banner */}
      {pendingEmployees.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-500 text-white text-xs font-bold">{pendingEmployees.length}</span>
              <h3 className="font-semibold text-amber-800 text-sm">Pending Employee Approvals</h3>
            </div>
            <button onClick={loadPending} className="text-xs text-amber-600 hover:text-amber-800 underline">Refresh</button>
          </div>
          <div className="space-y-2">
            {pendingEmployees.map(emp => (
              <div key={emp._id} className="bg-white border border-amber-100 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-bold shrink-0">
                    {emp.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 text-sm truncate">{emp.name}</p>
                    <p className="text-slate-500 text-xs truncate">{emp.email} · {emp.phone}</p>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleApprove(emp)}
                    disabled={approvingId === emp._id}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-50 transition-colors"
                  >{approvingId === emp._id ? '…' : '✓ Approve'}</button>
                  <button
                    onClick={() => handleReject(emp)}
                    disabled={!!approvingId}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50 transition-colors"
                  >✕ Reject</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Employees', value: empList.length, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Active', value: empList.filter(e => e.status === 'Active').length, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Inactive', value: empList.filter(e => e.status === 'Inactive').length, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'New This Month', value: '3', color: 'text-amber-600', bg: 'bg-amber-50' },
        ].map(s => (
          <Card key={s.label} className="p-4!">
            <p className="text-xs font-medium text-slate-500 mb-1">{s.label}</p>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="p-4!">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1 bg-white">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name or employee ID..."
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-slate-50"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {departments.map(d => (
              <button
                key={d}
                onClick={() => { setSelectedDept(d); setCurrentPage(1); }}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${selectedDept === d ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card className="p-0! overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Employee</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Emp ID</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Department</th>
                <th className="text-right px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-12 text-slate-500 text-sm">
                    {empList.length === 0
                      ? '👥 No employees found. Add your first employee or approve a pending registration.'
                      : 'No employees match this search / filter.'}
                  </td>
                </tr>
              ) : (
                currentItems.map((emp) => (
                  <tr key={emp.id} className="border-b border-slate-50 hover:bg-blue-50/30 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full ${emp.hasPhoto ? '' : emp.color} flex items-center justify-center font-semibold text-xs shrink-0 overflow-hidden`}>
                          {emp.hasPhoto
                            ? <img src={emp.avatarSrc} alt={emp.name} className="w-full h-full object-cover" />
                            : emp.initials
                          }
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 text-sm truncate" title={emp.name}>{emp.name}</p>
                          <p className="text-xs text-slate-400 truncate">{emp.designation}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600 font-semibold whitespace-nowrap">{emp.displayId || emp.employeeId}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 font-medium">
                      <span className="truncate max-w-[200px] block" title={emp.email}>{emp.email}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded-full">{emp.dept}</span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => handleOpenView(emp)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View"><Eye className="w-4 h-4" /></button>
                        <button onClick={() => handleOpenEdit(emp)} className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" title="Edit"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(emp.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-white">
          <p className="text-sm text-slate-500">Showing <span className="font-medium text-slate-700">{indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filtered.length)}</span> of <span className="font-medium text-slate-700">{filtered.length}</span> employees</p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => paginate(p)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${currentPage === p ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Employees;
