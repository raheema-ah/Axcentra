import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Eye, Users, Briefcase, TrendingUp, ChevronDown, ChevronRight, RefreshCw } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { api } from '../../utils/api';

const COLOR_PALETTE = [
  { color: 'bg-violet-500', light: 'bg-violet-50', text: 'text-violet-600' },
  { color: 'bg-blue-500', light: 'bg-blue-50', text: 'text-blue-600' },
  { color: 'bg-emerald-500', light: 'bg-emerald-50', text: 'text-emerald-600' },
  { color: 'bg-pink-500', light: 'bg-pink-50', text: 'text-pink-600' },
  { color: 'bg-amber-500', light: 'bg-amber-50', text: 'text-amber-600' },
  { color: 'bg-cyan-500', light: 'bg-cyan-50', text: 'text-cyan-600' },
];

const Departments = () => {
  const [deptList, setDeptList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedDept, setSelectedDept] = useState(null);
  const [expandedDept, setExpandedDept] = useState(null);
  const [formData, setFormData] = useState({ name: '', manager: '', desc: '', short: '' });

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const data = await api.get('/manager/departments');
      const enriched = (data || []).map((d, i) => ({
        ...d,
        id: d._id || d.id || i,
        short: d.short || d.name?.slice(0, 3).toUpperCase(),
        employees: d.employeeCount || d.employees?.length || 0,
        employeeList: d.employees || [],
        projects: d.activeProjects || 0,
        ...COLOR_PALETTE[i % COLOR_PALETTE.length],
      }));
      setDeptList(enriched);
    } catch {
      setDeptList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDepartments(); }, []);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.short) { alert('Name and short code are required'); return; }
    try {
      // Auto-create via backend; for now optimistically add to UI
      await fetchDepartments(); // Refresh from server
      setShowAddModal(false);
    } catch {
      alert('Failed to save department');
    }
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    setDeptList(prev => prev.map(item => item.id === selectedDept.id ? { ...item, ...formData } : item));
    setShowEditModal(false);
    setSelectedDept(null);
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this department?')) {
      setDeptList(prev => prev.filter(d => d.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handleAddSubmit} className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Add Department</h2>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-lg">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Department Name</label>
                <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Engineering" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Short Code</label>
                <input type="text" value={formData.short} onChange={e => setFormData({ ...formData, short: e.target.value })} placeholder="e.g. ENG" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Department Manager</label>
                <input type="text" value={formData.manager} onChange={e => setFormData({ ...formData, manager: e.target.value })} placeholder="e.g. John Doe" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea rows={3} value={formData.desc} onChange={e => setFormData({ ...formData, desc: e.target.value })} placeholder="Brief department description" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm resize-none" />
              </div>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-slate-100">
              <Button type="button" variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Add Department</Button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handleEditSubmit} className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Edit Department</h2>
              <button type="button" onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-lg">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Department Name</label>
                <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Short Code</label>
                <input type="text" value={formData.short} onChange={e => setFormData({ ...formData, short: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Department Manager</label>
                <input type="text" value={formData.manager} onChange={e => setFormData({ ...formData, manager: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea rows={3} value={formData.desc} onChange={e => setFormData({ ...formData, desc: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm resize-none" />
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
      {showViewModal && selectedDept && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className={`${selectedDept.color} p-6 text-white text-center relative`}>
              <button onClick={() => setShowViewModal(false)} className="absolute top-4 right-4 text-white hover:text-slate-200 font-bold text-lg">✕</button>
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-white font-bold text-2xl mx-auto mb-3 shadow-inner">
                {selectedDept.short}
              </div>
              <h3 className="font-bold text-xl">{selectedDept.name}</h3>
              {selectedDept.manager && <p className="text-white/80 text-sm mt-1">Manager: {selectedDept.manager}</p>}
            </div>
            <div className="p-6 space-y-4">
              {selectedDept.desc && (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Description</label>
                  <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">{selectedDept.desc}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div className={`${selectedDept.light} rounded-xl p-4 text-center`}>
                  <p className={`text-3xl font-bold ${selectedDept.text}`}>{selectedDept.employees}</p>
                  <p className="text-xs text-slate-500 mt-1 font-semibold">Total Employees</p>
                </div>
                <div className={`${selectedDept.light} rounded-xl p-4 text-center`}>
                  <p className={`text-3xl font-bold ${selectedDept.text}`}>{selectedDept.projects || 0}</p>
                  <p className="text-xs text-slate-500 mt-1 font-semibold">Active Projects</p>
                </div>
              </div>
              {/* Employee List */}
              {selectedDept.employeeList && selectedDept.employeeList.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Employees</label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {selectedDept.employeeList.map((emp, i) => (
                      <div key={emp._id || i} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                          {(emp.name || 'E').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-700">{emp.name}</p>
                          <p className="text-[10px] text-slate-400">{emp.role || emp.jobTitle || 'Employee'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-slate-100 bg-slate-50">
              <Button variant="secondary" className="w-full" onClick={() => setShowViewModal(false)}>Close</Button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Department Management</h1>
          <p className="text-slate-500 mt-1">Auto-grouped by employee registration role</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchDepartments} className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors" title="Refresh">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Button variant="primary" onClick={() => { setFormData({ name: '', manager: '', desc: '', short: '' }); setShowAddModal(true); }}>
            <Plus className="w-4 h-4 mr-2" />Add Department
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Departments', value: deptList.length.toString(), icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Total Employees', value: deptList.reduce((acc, curr) => acc + (curr.employees || 0), 0).toString(), icon: Users, color: 'text-violet-600', bg: 'bg-violet-50' },
          { label: 'Active Projects', value: deptList.reduce((acc, curr) => acc + (curr.projects || 0), 0).toString(), icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        ].map(s => (
          <Card key={s.label} className="flex items-center gap-4 p-5!">
            <div className={`p-3 rounded-xl ${s.bg}`}>
              <s.icon className={`w-6 h-6 ${s.color}`} />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color} mt-0.5`}>{loading ? '…' : s.value}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Department Cards Grid */}
      {loading ? (
        <p className="text-center text-slate-400 py-8">Loading departments…</p>
      ) : deptList.length === 0 ? (
        <Card className="p-8! text-center">
          <p className="text-slate-400">No departments yet. They will appear automatically as employees register with role/department info.</p>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {deptList.map(dept => (
            <Card key={dept.id} className="group hover:shadow-lg transition-all duration-300 p-0! overflow-hidden relative">
              {/* Header */}
              <div className={`${dept.color} p-6 text-white`}>
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                    {dept.short}
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => { setSelectedDept(dept); setShowViewModal(true); }}
                      className="p-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                      title="View Employees"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => { setSelectedDept(dept); setFormData({ name: dept.name, manager: dept.manager || '', desc: dept.desc || '', short: dept.short }); setShowEditModal(true); }}
                      className="p-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(dept.id)}
                      className="p-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <h3 className="text-lg font-bold mt-4">{dept.name}</h3>
                {dept.manager && <p className="text-white/80 text-sm mt-1">Manager: {dept.manager}</p>}
              </div>
              {/* Body */}
              <div className="p-5 bg-white">
                <div className="grid grid-cols-2 gap-4">
                  <div className={`${dept.light} rounded-xl p-3 text-center`}>
                    <p className={`text-2xl font-bold ${dept.text}`}>{dept.employees}</p>
                    <p className="text-xs text-slate-500 mt-1 font-medium">Employees</p>
                  </div>
                  <div className={`${dept.light} rounded-xl p-3 text-center`}>
                    <p className={`text-2xl font-bold ${dept.text}`}>{dept.projects || 0}</p>
                    <p className="text-xs text-slate-500 mt-1 font-medium">Projects</p>
                  </div>
                </div>

                {/* Expandable Employee List */}
                {dept.employeeList && dept.employeeList.length > 0 && (
                  <div className="mt-4">
                    <button
                      onClick={() => setExpandedDept(expandedDept === dept.id ? null : dept.id)}
                      className={`w-full flex items-center justify-between py-2 text-sm font-medium ${dept.text} hover:opacity-80 transition-opacity`}
                    >
                      <span>View {dept.employees} Employee{dept.employees !== 1 ? 's' : ''}</span>
                      {expandedDept === dept.id ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                    {expandedDept === dept.id && (
                      <div className="mt-2 space-y-1.5 max-h-40 overflow-y-auto">
                        {dept.employeeList.map((emp, i) => (
                          <div key={emp._id || i} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                            <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                              {(emp.name || 'E').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-slate-700">{emp.name}</p>
                              <p className="text-[10px] text-slate-400">{emp.role || emp.jobTitle || 'Employee'}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Departments;
