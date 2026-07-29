import React, { useState } from 'react';
import { Plus, Edit, Trash2, KeyRound, UserCheck, UserX, Shield, Search } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';

import { api } from '../../utils/api';

const statusConfig = { Active: 'success', Inactive: 'danger', Locked: 'warning' };

const UserManagement = () => {
  const [userList, setUserList] = useState([]);
  const [search, setSearch] = useState('');

  React.useEffect(() => {
    api.get('/manager/employees')
      .then(data => {
        const mapped = data.map(e => ({
          id: e._id || e.employeeId,
          name: e.name,
          email: e.email,
          role: e.role === 'admin' ? 'Admin' : 'Employee',
          dept: e.department || 'General',
          status: e.status || 'Active',
          lastLogin: e.lastLogin || 'Never logged in',
          avatar: (e.name || '').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'EE',
          color: e.color || 'bg-blue-100 text-blue-600'
        }));
        setUserList(mapped);
      })
      .catch(() => setUserList([]));
  }, []);

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Form states
  const [formData, setFormData] = useState({ name: '', email: '', role: 'Employee', dept: 'Marketing', status: 'Active' });

  const handleOpenAdd = () => {
    setFormData({ name: '', email: '', role: 'Employee', dept: 'Marketing', status: 'Active' });
    setShowAddModal(true);
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      alert("Name and Email are required");
      return;
    }
    const initials = formData.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    const colors = ['bg-blue-100 text-blue-600', 'bg-pink-100 text-pink-600', 'bg-emerald-100 text-emerald-600', 'bg-amber-100 text-amber-600', 'bg-violet-100 text-violet-600', 'bg-cyan-100 text-cyan-600'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newUser = {
      id: `USR-${String(userList.length + 1).padStart(3, '0')}`,
      name: formData.name,
      email: formData.email,
      role: formData.role,
      dept: formData.dept,
      status: formData.status,
      lastLogin: 'Never logged in',
      avatar: initials || 'US',
      color: randomColor
    };

    setUserList([...userList, newUser]);
    setShowAddModal(false);
  };

  const handleOpenEdit = (user) => {
    setSelectedUser(user);
    setFormData({ ...user });
    setShowEditModal(true);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    setUserList(prev => prev.map(u => u.id === selectedUser.id ? { ...u, ...formData } : u));
    setShowEditModal(false);
    setSelectedUser(null);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this user login account?")) {
      setUserList(prev => prev.filter(u => u.id !== id));
    }
  };

  const toggleUserStatus = (user) => {
    const nextStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    setUserList(prev => prev.map(u => u.id === user.id ? { ...u, status: nextStatus } : u));
  };

  const handleResetPassword = (name) => {
    alert(`A password reset link has been dispatched to ${name}'s email address.`);
  };

  const filtered = userList.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.dept.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handleAddSubmit} className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Create New User</h2>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-lg">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. John Doe" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="e.g. john@axcentra.com" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                  <select value={formData.dept} onChange={e => setFormData({ ...formData, dept: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm">
                    <option>HR</option><option>IT</option><option>Finance</option><option>Marketing</option><option>Sales</option><option>Operations</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                  <select value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm">
                    <option>Employee</option>
                    <option>Admin</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm">
                  <option>Active</option>
                  <option>Inactive</option>
                  <option>Locked</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-slate-100 bg-slate-50">
              <Button type="button" variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Create User</Button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handleEditSubmit} className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Edit User Profile</h2>
              <button type="button" onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-lg">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                  <select value={formData.dept} onChange={e => setFormData({ ...formData, dept: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm">
                    <option>HR</option><option>IT</option><option>Finance</option><option>Marketing</option><option>Sales</option><option>Operations</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                  <select value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm">
                    <option>Employee</option>
                    <option>Admin</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm">
                  <option>Active</option>
                  <option>Inactive</option>
                  <option>Locked</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-slate-100 bg-slate-50">
              <Button type="button" variant="secondary" onClick={() => setShowEditModal(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Save Changes</Button>
            </div>
          </form>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">User Management</h1>
          <p className="text-slate-500 mt-1">Manage employee login accounts and permissions</p>
        </div>
        <Button variant="primary" onClick={handleOpenAdd}><Plus className="w-4 h-4 mr-2" />Create User</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: userList.length, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Active', value: userList.filter(u => u.status === 'Active').length, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Inactive', value: userList.filter(u => u.status === 'Inactive').length, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Locked', value: userList.filter(u => u.status === 'Locked').length, color: 'text-amber-600', bg: 'bg-amber-50' },
        ].map(s => (
          <Card key={s.label} className="p-4!"><p className="text-xs font-medium text-slate-500 mb-1">{s.label}</p><p className={`text-2xl font-bold ${s.color}`}>{s.value}</p></Card>
        ))}
      </div>

      <Card className="p-0! overflow-hidden">
        <div className="p-5 border-b border-slate-100 bg-white">
          <div className="relative w-full md:max-w-sm bg-white">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users by name or email..." className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-slate-50" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['Name', 'Email', 'Role', 'Last Login', 'Reset Password'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(user => (
                <tr key={user.id} className="border-b border-slate-50 last:border-0 hover:bg-blue-50/30 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full ${user.color} flex items-center justify-center font-semibold text-xs`}>{user.avatar}</div>
                      <div>
                        <p className="font-semibold text-slate-800">{user.name}</p>
                        <p className="text-[10px] text-slate-400">{user.dept}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-600 text-xs font-medium">{user.email}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5">
                      <Shield className={`w-4 h-4 ${user.role === 'Admin' ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span className={`text-xs font-semibold ${user.role === 'Admin' ? 'text-blue-600' : 'text-slate-600'}`}>{user.role}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-500">{user.lastLogin}</td>
                  <td className="px-5 py-4">
                    <button
                      onClick={async () => {
                        try {
                          const res = await api.post(`/manager/employees/${user.id}/reset-password`);
                          alert(res.message || `Password reset link & temporary credentials dispatched to ${user.email}`);
                        } catch (err) {
                          alert('Password reset failed: ' + (err.message || 'Error sending reset'));
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
                      title="Send Password Reset"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      Reset Password
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default UserManagement;
