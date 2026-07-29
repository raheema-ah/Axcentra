import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Clock, AlertTriangle, Edit3, Trash2, CheckCircle2, Eye, Building2, User, Paperclip, ChevronRight, FileText, FolderKanban } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Toast from '../../components/Toast';
import { api } from '../../utils/api';

const priorityColors = {
  Low: 'bg-slate-100 text-slate-700 border-slate-200',
  Medium: 'bg-blue-100 text-blue-700 border-blue-200',
  High: 'bg-amber-100 text-amber-700 border-amber-200',
  Critical: 'bg-red-100 text-red-700 border-red-200',
};

const statusColors = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  'In Progress': 'bg-blue-100 text-blue-800 border-blue-200',
  Completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Overdue: 'bg-rose-100 text-rose-800 border-rose-200',
};

const AdminTaskManagement = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [offices, setOffices] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  // Task Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // STEP 1: Admin Create Project Modal
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);
  const [submittingProject, setSubmittingProject] = useState(false);
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    departmentId: '',
    managerId: '',
    priority: 'Medium',
    dueDate: new Date().toISOString().split('T')[0],
    attachment: ''
  });

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    dueDate: '',
    assignedDepartment: '',
    assignedManager: '',
    attachment: '',
    status: 'Pending'
  });

  const fetchTasksData = async () => {
    try {
      setLoading(true);
      const [tasksRes, projectsRes, officesRes, managersRes] = await Promise.all([
        api.get('/admin/tasks'),
        api.get('/projects'),
        api.get('/admin/offices'),
        api.get('/admin/managers')
      ]);
      setTasks(tasksRes || []);
      setProjects(Array.isArray(projectsRes) ? projectsRes : []);
      setOffices(officesRes || []);
      setManagers(managersRes || []);
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to load task data' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasksData();
  }, []);

  // STEP 1: Handle Project File Upload
  const handleProjectFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setToast({ type: 'error', message: 'Attachment file size should be less than 5MB.' });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setProjectForm(prev => ({ ...prev, attachment: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleOpenCreateProject = () => {
    const defaultDept = offices[0]?.officeCode || '';
    const deptManagers = managers.filter(m => m.officeCode === defaultDept);
    setProjectForm({
      title: '',
      description: '',
      departmentId: defaultDept,
      managerId: deptManagers[0]?._id || managers[0]?._id || '',
      priority: 'Medium',
      dueDate: new Date().toISOString().split('T')[0],
      attachment: ''
    });
    setShowCreateProjectModal(true);
  };

  // STEP 1: Submit Admin Project Assignment
  const handleCreateProjectSubmit = async (e) => {
    e.preventDefault();
    if (!projectForm.title.trim()) {
      setToast({ type: 'error', message: 'Project title is required' });
      return;
    }

    setSubmittingProject(true);
    try {
      await api.post('/projects', {
        title: projectForm.title.trim(),
        description: projectForm.description.trim(),
        departmentId: projectForm.departmentId,
        managerId: projectForm.managerId,
        priority: projectForm.priority,
        dueDate: projectForm.dueDate,
        attachment: projectForm.attachment,
        status: 'Pending'
      });

      setToast({ type: 'success', message: 'Project created & assigned to Manager successfully in MongoDB!' });
      setShowCreateProjectModal(false);
      fetchTasksData();
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to create project' });
    } finally {
      setSubmittingProject(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setToast({ type: 'error', message: 'Attachment file size should be less than 5MB.' });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, attachment: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleOpenCreate = () => {
    setFormData({
      title: '',
      description: '',
      priority: 'Medium',
      dueDate: new Date().toISOString().split('T')[0],
      assignedDepartment: offices[0]?.officeCode || '',
      assignedManager: managers[0]?._id || '',
      attachment: '',
      status: 'Pending'
    });
    setShowCreateModal(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setToast({ type: 'error', message: 'Task title is required' });
      return;
    }

    try {
      await api.post('/admin/tasks', formData);
      setToast({ type: 'success', message: 'Task created and assigned successfully!' });
      setShowCreateModal(false);
      fetchTasksData();
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to create task' });
    }
  };

  const handleOpenEdit = (task) => {
    setSelectedTask(task);
    setFormData({
      title: task.title || '',
      description: task.description || '',
      priority: task.priority || 'Medium',
      dueDate: task.dueDate || '',
      assignedDepartment: task.assignedDepartment || task.officeCode || '',
      assignedManager: task.assignedManager?._id || task.assignedManager || '',
      attachment: task.attachment || '',
      status: task.status || 'Pending'
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTask) return;
    try {
      await api.put(`/admin/tasks/${selectedTask._id}`, formData);
      setToast({ type: 'success', message: 'Task updated successfully!' });
      setShowEditModal(false);
      setSelectedTask(null);
      fetchTasksData();
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to update task' });
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.delete(`/admin/tasks/${taskId}`);
      setToast({ type: 'success', message: 'Task deleted successfully!' });
      fetchTasksData();
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to delete task' });
    }
  };

  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) ||
                          t.description.toLowerCase().includes(search.toLowerCase()) ||
                          (t.assignedDepartment || '').toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
    const matchesPriority = priorityFilter === 'All' || t.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Calculate stats
  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter(t => t.status === 'Pending').length;
  const inProgressTasks = tasks.filter(t => t.status === 'In Progress').length;
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Admin Task & Project Management</h1>
          <p className="text-slate-500 text-sm mt-1">Create, assign, and track department projects & tasks.</p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={handleOpenCreateProject}
            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 transition shadow-md shadow-purple-500/10 cursor-pointer"
          >
            <FolderKanban className="w-4 h-4" />
            Create New Project
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Tasks</p>
          <p className="text-3xl font-bold text-slate-800 dark:text-white mt-2">{totalTasks}</p>
        </div>
        <div className="bg-amber-50 dark:bg-amber-950/20 rounded-2xl p-5 border border-amber-200 dark:border-amber-800/40 shadow-xs">
          <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider">Pending</p>
          <p className="text-3xl font-bold text-amber-800 dark:text-amber-300 mt-2">{pendingTasks}</p>
        </div>
        <div className="bg-blue-50 dark:bg-blue-950/20 rounded-2xl p-5 border border-blue-200 dark:border-blue-800/40 shadow-xs">
          <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider">In Progress</p>
          <p className="text-3xl font-bold text-blue-800 dark:text-blue-300 mt-2">{inProgressTasks}</p>
        </div>
        <div className="bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl p-5 border border-emerald-200 dark:border-emerald-800/40 shadow-xs">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Completed</p>
          <p className="text-3xl font-bold text-emerald-800 dark:text-emerald-300 mt-2">{completedTasks}</p>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <Card className="p-4 bg-white dark:bg-slate-800">
  <div className="flex flex-wrap items-center gap-3">
    {/* Search */}
    <div className="relative flex-1 min-w-75">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
      <input
        type="text"
        placeholder="Search by title, description or department..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white"
      />
    </div>

    {/* Status */}
    <select
      value={statusFilter}
      onChange={(e) => setStatusFilter(e.target.value)}
      className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm dark:bg-slate-900 dark:text-white"
    >
      <option value="All">All Statuses</option>
      <option value="Pending">Pending</option>
      <option value="In Progress">In Progress</option>
      <option value="Completed">Completed</option>
      <option value="Overdue">Overdue</option>
    </select>

    {/* Priority */}
    <select
      value={priorityFilter}
      onChange={(e) => setPriorityFilter(e.target.value)}
      className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm dark:bg-slate-900 dark:text-white"
    >
      <option value="All">All Priorities</option>
      <option value="Low">Low</option>
      <option value="Medium">Medium</option>
      <option value="High">High</option>
      <option value="Critical">Critical</option>
    </select>
  </div>
</Card>

      {/* Task List Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-slate-500 font-medium">Loading tasks from database...</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-700">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-200">No Tasks Found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">There are no tasks matching your search or filters. Click "Create New Task" to assign work.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTasks.map((task) => {
            const assignedManagerObj = task.assignedManager;
            const assignedDeptObj = offices.find(o => o.officeCode === task.assignedDepartment || o.officeName === task.assignedDepartment);

            return (
              <div
                key={task._id}
                className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  {/* Top bar: Priority & Status */}
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${priorityColors[task.priority] || priorityColors.Medium}`}>
                      {task.priority} Priority
                    </span>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${statusColors[task.status] || statusColors.Pending}`}>
                      {task.status}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="font-bold text-slate-800 dark:text-white text-sm line-clamp-1">{task.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {task.description || 'No detailed description provided.'}
                  </p>

                  {/* Info details */}
                  <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      <span className="truncate">
                        <strong>Department:</strong> {assignedDeptObj?.officeName || task.assignedDepartment || 'General'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                      <span className="truncate">
                        <strong>Manager:</strong> {assignedManagerObj?.name || 'Unassigned'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>
                        <strong>Due Date:</strong> {task.dueDate || 'No Due Date'}
                      </span>
                    </div>
                    {task.attachment && (
                      <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                        <Paperclip className="w-3.5 h-3.5 shrink-0" />
                        <span className="text-[11px] font-semibold">Attachment Attached</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
                  <button
                    onClick={() => { setSelectedTask(task); setShowDetailModal(true); }}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400 flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> Details
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(task)}
                      className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-500 hover:text-blue-600 transition"
                      title="Edit Task"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteTask(task._id)}
                      className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg text-slate-500 hover:text-red-600 transition"
                      title="Delete Task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─── PROJECT HISTORY ─────────────────────────────────────────────── */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <FolderKanban className="w-5 h-5 text-purple-600" />
            <h2 className="text-base font-bold text-slate-800 dark:text-white">Project History</h2>
            <span className="ml-1 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 text-xs font-bold px-2 py-0.5 rounded-full">
              {projects.length}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-xs">
          {projects.length === 0 ? (
            <div className="p-12 text-center">
              <FolderKanban className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-600 dark:text-slate-300">No Projects Yet</h3>
              <p className="text-xs text-slate-400 mt-1">Click "Create New Project" to create and assign a project to a manager.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-700/50 text-left border-b border-slate-200 dark:border-slate-700">
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">#</th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Project Title</th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Department</th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Assigned Manager</th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Priority</th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Due Date</th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Status</th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                  {projects.map((proj, idx) => {
                    const deptObj = offices.find(o => o.officeCode === proj.departmentId || o._id === proj.departmentId);
                    const mgrObj = managers.find(m => m._id === proj.managerId || m._id?.toString() === proj.managerId?.toString());
                    const priorityClr = priorityColors[proj.priority] || priorityColors.Medium;
                    const statusClr = statusColors[proj.status] || 'bg-slate-100 text-slate-700 border-slate-200';
                    return (
                      <tr key={proj._id || idx} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                        <td className="px-4 py-3 text-xs text-slate-400 font-semibold">{idx + 1}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center shrink-0">
                              <FolderKanban className="w-3.5 h-3.5 text-purple-600" />
                            </div>
                            <div>
                              <p className="font-bold text-slate-800 dark:text-white text-xs">{proj.title}</p>
                              {proj.description && <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">{proj.description}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{deptObj?.officeName || proj.departmentId || '—'}</td>
                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{mgrObj?.name || proj.managerId || '—'}</td>
                        <td className="px-4 py-3">
                          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${priorityClr}`}>{proj.priority || 'Medium'}</span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{proj.dueDate ? new Date(proj.dueDate).toLocaleDateString() : '—'}</td>
                        <td className="px-4 py-3">
                          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${statusClr}`}>{proj.status || 'Pending'}</span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400">{proj.createdAt ? new Date(proj.createdAt).toLocaleDateString() : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>


      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-xl w-full p-6 space-y-6 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-4">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">Create & Assign New Task</h2>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Task Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Complete Q3 Financial Audit Report"
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Task Description</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detailed guidelines or instructions for this task..."
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-medium"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Assign to Department *</label>
                  <select
                    value={formData.assignedDepartment}
                    onChange={(e) => {
                      const deptCode = e.target.value;
                      const deptManagers = managers.filter(m => m.officeCode === deptCode);
                      setFormData(prev => ({
                        ...prev,
                        assignedDepartment: deptCode,
                        assignedManager: deptManagers.length === 1 ? deptManagers[0]._id : ''
                      }));
                    }}
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-semibold"
                  >
                    <option value="">Select Department</option>
                    {offices.map(off => (
                      <option key={off._id} value={off.officeCode}>{off.officeName} ({off.companyName})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Assign to Manager *</label>
                  <select
                    value={formData.assignedManager}
                    onChange={(e) => {
                      const mgrId = e.target.value;
                      const selectedMgr = managers.find(m => m._id === mgrId);
                      setFormData(prev => ({
                        ...prev,
                        assignedManager: mgrId,
                        assignedDepartment: selectedMgr?.officeCode || prev.assignedDepartment
                      }));
                    }}
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-semibold"
                  >
                    <option value="">Select Manager</option>
                    {(formData.assignedDepartment 
                      ? managers.filter(m => m.officeCode === formData.assignedDepartment) 
                      : managers
                    ).map(mgr => (
                      <option key={mgr._id} value={mgr._id}>{mgr.name} ({mgr.email})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Priority *</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-semibold"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Due Date *</label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-semibold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Attachment (Optional)</label>
                <input
                  type="file"
                  onChange={handleFileUpload}
                  className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none dark:bg-slate-900 dark:text-white"
                />
                {formData.attachment && <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">File Attached ✓</span>}
              </div>

              <div className="border-t border-slate-100 dark:border-slate-700 pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-md shadow-blue-500/10"
                >
                  Assign Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT TASK MODAL */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-xl w-full p-6 space-y-6 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-4">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">Edit Task</h2>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Task Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Task Description</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-medium"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-semibold"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-semibold"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Due Date</label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-semibold"
                />
              </div>

              <div className="border-t border-slate-100 dark:border-slate-700 pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-md"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAIL TASK MODAL */}
      {showDetailModal && selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-2xl w-full p-6 space-y-6 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-4">
              <div>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${priorityColors[selectedTask.priority]}`}>
                  {selectedTask.priority} Priority
                </span>
                <h2 className="text-xl font-bold text-slate-800 dark:text-white mt-2">{selectedTask.title}</h2>
              </div>
              <button onClick={() => setShowDetailModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
            </div>

            <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300">
              <div>
                <h4 className="font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider text-[10px]">Description</h4>
                <p className="mt-1 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700 leading-relaxed">
                  {selectedTask.description || 'No detailed description.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Status</span>
                  <span className={`inline-block mt-1 text-xs font-bold px-2.5 py-0.5 rounded-full border ${statusColors[selectedTask.status]}`}>
                    {selectedTask.status}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Due Date</span>
                  <span className="font-bold text-slate-800 dark:text-white mt-1 block">{selectedTask.dueDate || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Assigned Department</span>
                  <span className="font-bold text-slate-800 dark:text-white mt-1 block">{selectedTask.assignedDepartment || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Assigned Manager</span>
                  <span className="font-bold text-slate-800 dark:text-white mt-1 block">{selectedTask.assignedManager?.name || 'N/A'}</span>
                </div>
              </div>

              {/* Progress & Assigned Employees */}
              <div>
                <h4 className="font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider text-[10px]">Employee Progress</h4>
                {selectedTask.assignedEmployees && selectedTask.assignedEmployees.length > 0 ? (
                  <div className="mt-2 space-y-2">
                    {selectedTask.assignedEmployees.map((emp, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                        <div>
                          <p className="font-bold text-slate-800 dark:text-white">{emp.name || emp.employee?.name || 'Employee'}</p>
                          <p className="text-[10px] text-slate-400">Due: {emp.dueDate || 'N/A'}</p>
                        </div>
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusColors[emp.status] || statusColors.Pending}`}>
                          {emp.status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 mt-1 italic">Manager has not assigned this task to specific employees yet.</p>
                )}
              </div>

              {selectedTask.attachment && (
                <div>
                  <h4 className="font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider text-[10px]">Attachment</h4>
                  <a
                    href={selectedTask.attachment}
                    download="attachment"
                    className="inline-flex items-center gap-2 mt-1 px-4 py-2 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 rounded-xl font-bold border border-blue-200 text-xs"
                  >
                    <Paperclip className="w-4 h-4" /> Download Task Attachment
                  </a>
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 dark:border-slate-700 pt-4 flex justify-end">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-6 py-2 rounded-xl bg-slate-800 text-white font-semibold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 1: CREATE PROJECT MODAL FOR ADMIN */}
      {showCreateProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-xl w-full p-6 space-y-6 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-4">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">Create & Assign New Project</h2>
              <button onClick={() => setShowCreateProjectModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
            </div>

            <form onSubmit={handleCreateProjectSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Project Title *</label>
                <input
                  type="text"
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  placeholder="e.g. Q4 Cloud Infrastructure Migration"
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Project Description</label>
                <textarea
                  rows="3"
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                  placeholder="Comprehensive guidelines, goals, or scope for this project..."
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-medium"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Assign to Department *</label>
                  <select
                    value={projectForm.departmentId}
                    onChange={(e) => {
                      const deptCode = e.target.value;
                      const deptManagers = managers.filter(m => m.officeCode === deptCode);
                      setProjectForm(prev => ({
                        ...prev,
                        departmentId: deptCode,
                        managerId: deptManagers.length === 1 ? deptManagers[0]._id : ''
                      }));
                    }}
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-semibold"
                  >
                    <option value="">Select Department</option>
                    {offices.map(off => (
                      <option key={off._id} value={off.officeCode}>{off.officeName} ({off.companyName})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Assign to Manager *</label>
                  <select
                    value={projectForm.managerId}
                    onChange={(e) => {
                      const mgrId = e.target.value;
                      const selectedMgr = managers.find(m => m._id === mgrId);
                      setProjectForm(prev => ({
                        ...prev,
                        managerId: mgrId,
                        departmentId: selectedMgr?.officeCode || prev.departmentId
                      }));
                    }}
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-semibold"
                  >
                    <option value="">Select Manager</option>
                    {(projectForm.departmentId 
                      ? managers.filter(m => m.officeCode === projectForm.departmentId) 
                      : managers
                    ).map(mgr => (
                      <option key={mgr._id} value={mgr._id}>{mgr.name} ({mgr.email})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Priority *</label>
                  <select
                    value={projectForm.priority}
                    onChange={(e) => setProjectForm({ ...projectForm, priority: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-semibold"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Due Date *</label>
                  <input
                    type="date"
                    value={projectForm.dueDate}
                    onChange={(e) => setProjectForm({ ...projectForm, dueDate: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-semibold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Attachment (Optional)</label>
                <input
                  type="file"
                  onChange={handleProjectFileUpload}
                  className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none dark:bg-slate-900 dark:text-white"
                />
                {projectForm.attachment && <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">File Attached ✓</span>}
              </div>

              <div className="border-t border-slate-100 dark:border-slate-700 pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateProjectModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingProject}
                  className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shadow-md shadow-purple-500/10 disabled:opacity-50"
                >
                  {submittingProject ? 'Creating...' : 'Assign Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default AdminTaskManagement;

