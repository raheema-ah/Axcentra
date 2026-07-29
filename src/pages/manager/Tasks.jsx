import React, { useState, useEffect, useCallback } from 'react';
import { Search, Clock, CheckCircle2, Plus, Edit, Trash2, Eye, UserPlus, Users, CheckSquare, ChevronRight, AlertCircle, FileText, Filter } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Toast from '../../components/Toast';
import { api, getSession } from '../../utils/api';
import { getSocket } from '../../utils/socket';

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

const ManagerTasks = () => {
  const session = getSession();
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'cards'

  // Modal States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // Form State for Creating Task
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'Medium',
    dueDate: new Date().toISOString().split('T')[0],
    status: 'Pending'
  });

  const fetchTasksAndEmployees = useCallback(async () => {
    try {
      setLoading(true);
      const [tasksRes, empRes] = await Promise.all([
        api.get('/manager/tasks'),
        api.get('/manager/employees')
      ]);
      setTasks(Array.isArray(tasksRes) ? tasksRes : []);

      // Filter approved department employees belonging to manager's office
      const approved = (Array.isArray(empRes) ? empRes : []).filter(e => e.approvalStatus === 'Approved' || !e.approvalStatus);
      setEmployees(approved);
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to fetch manager task data' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasksAndEmployees();

    const socket = getSocket();
    if (socket) {
      const handleTaskUpdate = () => {
        fetchTasksAndEmployees();
      };
      socket.on('taskStatusUpdated', handleTaskUpdate);
      socket.on('taskAssigned', handleTaskUpdate);
      return () => {
        socket.off('taskStatusUpdated', handleTaskUpdate);
        socket.off('taskAssigned', handleTaskUpdate);
      };
    }
  }, [fetchTasksAndEmployees]);

  // Open Create Task Modal
  const handleOpenCreateModal = () => {
    setTaskForm({
      title: '',
      description: '',
      assignedTo: employees[0]?._id || '',
      priority: 'Medium',
      dueDate: new Date().toISOString().split('T')[0],
      status: 'Pending'
    });
    setShowCreateModal(true);
  };

  // Submit Create Task Form
  const handleCreateTaskSubmit = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) {
      setToast({ type: 'error', message: 'Task title is required' });
      return;
    }
    if (!taskForm.assignedTo) {
      setToast({ type: 'error', message: 'Please select an employee to assign this task' });
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/manager/tasks', {
        title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        assignedTo: taskForm.assignedTo,
        employeeId: taskForm.assignedTo,
        priority: taskForm.priority,
        dueDate: taskForm.dueDate,
        status: taskForm.status || 'Pending'
      });

      const assignedEmp = employees.find(e => e._id === taskForm.assignedTo);
      setToast({
        type: 'success',
        message: `Task created & assigned to ${assignedEmp?.name || 'Employee'} successfully!`
      });
      setShowCreateModal(false);
      fetchTasksAndEmployees();
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to create task' });
    } finally {
      setSubmitting(false);
    }
  };

  // Open Edit Task Modal
  const handleOpenEditModal = (task) => {
    setSelectedTask(task);
    const currentAssigned = task.assignedTo?._id || task.employeeId?._id || task.employeeId || '';
    setTaskForm({
      title: task.title || '',
      description: task.description || '',
      assignedTo: currentAssigned || (employees[0]?._id || ''),
      priority: task.priority || 'Medium',
      dueDate: task.dueDate || new Date().toISOString().split('T')[0],
      status: task.status || 'Pending'
    });
    setShowEditModal(true);
  };

  // Submit Edit Task Form
  const handleEditTaskSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTask) return;

    setSubmitting(true);
    try {
      await api.put(`/manager/tasks/${selectedTask._id}`, {
        title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        assignedTo: taskForm.assignedTo,
        employeeId: taskForm.assignedTo,
        priority: taskForm.priority,
        dueDate: taskForm.dueDate,
        status: taskForm.status
      });

      setToast({ type: 'success', message: 'Task updated successfully!' });
      setShowEditModal(false);
      fetchTasksAndEmployees();
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to update task' });
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Task
  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.delete(`/manager/tasks/${taskId}`);
      setToast({ type: 'success', message: 'Task deleted successfully' });
      fetchTasksAndEmployees();
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to delete task' });
    }
  };

  // Filter & Search
  const filteredTasks = tasks.filter(t => {
    const empName = t.assignedTo?.name || t.employeeId?.name || t.assignedEmployees?.[0]?.name || '';
    const empId = t.assignedTo?.employeeId || t.employeeId?.employeeId || '';
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) ||
                          empName.toLowerCase().includes(search.toLowerCase()) ||
                          empId.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Dynamic Statistics
  const pendingCount = tasks.filter(t => t.status === 'Pending').length;
  const inProgressCount = tasks.filter(t => t.status === 'In Progress').length;
  const completedCount = tasks.filter(t => t.status === 'Completed').length;

  return (
    <div className="space-y-6">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      {/* Header with Create Task Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Manager Task Management</h1>
          <p className="text-slate-500 text-sm mt-1">
            Assign tasks to department employees, monitor real-time status updates, and view progress stats.
          </p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-xs transition shadow-md cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" /> Create Task
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-amber-50 dark:bg-amber-950/20 rounded-2xl p-5 border border-amber-200 dark:border-amber-800/40 shadow-xs">
          <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider">Pending</p>
          <p className="text-3xl font-bold text-amber-800 dark:text-amber-300 mt-2">{pendingCount}</p>
        </div>
        <div className="bg-blue-50 dark:bg-blue-950/20 rounded-2xl p-5 border border-blue-200 dark:border-blue-800/40 shadow-xs">
          <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider">In Progress</p>
          <p className="text-3xl font-bold text-blue-800 dark:text-blue-300 mt-2">{inProgressCount}</p>
        </div>
        <div className="bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl p-5 border border-emerald-200 dark:border-emerald-800/40 shadow-xs">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Completed</p>
          <p className="text-3xl font-bold text-emerald-800 dark:text-emerald-300 mt-2">{completedCount}</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <Card className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search task title or employee name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs outline-none focus:border-blue-600 dark:text-white"
            />
          </div>

          <div className="flex items-center gap-2">
            {['All', 'Pending', 'In Progress', 'Completed'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                  statusFilter === status
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {status}
              </button>
            ))}

            <div className="ml-2 border-l border-slate-200 dark:border-slate-700 pl-2 flex gap-1">
              <button
                onClick={() => setViewMode('table')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold ${viewMode === 'table' ? 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white' : 'text-slate-400'}`}
              >
                Table
              </button>
              <button
                onClick={() => setViewMode('cards')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold ${viewMode === 'cards' ? 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white' : 'text-slate-400'}`}
              >
                Cards
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Task List (Table / Cards) */}
      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-slate-500 font-medium">Fetching department tasks from database...</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-700">
          <CheckSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-200">No Tasks Found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">There are no tasks assigned matching your search or filter.</p>
        </div>
      ) : viewMode === 'table' ? (
        /* TABLE VIEW */
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Employee</th>
                  <th className="py-3.5 px-4">Task Title</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Due Date</th>
                  <th className="py-3.5 px-4">Current Status</th>
                  <th className="py-3.5 px-4">Created Date</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                {filteredTasks.map((t) => {
                  const empObj = t.assignedTo || t.employeeId || t.assignedEmployees?.[0]?.employee || {};
                  const empName = empObj.name || t.assignedEmployees?.[0]?.name || 'Unassigned';
                  const empId = empObj.employeeId || t.assignedEmployees?.[0]?.employeeId || '';
                  const createdDate = t.createdAt ? new Date(t.createdAt).toLocaleDateString() : 'N/A';

                  return (
                    <tr key={t._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800 dark:text-white">{empName}</div>
                        {empId && <div className="text-[10px] text-slate-400">({empId})</div>}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800 dark:text-white line-clamp-1">{t.title}</div>
                        {t.description && <div className="text-[11px] text-slate-400 line-clamp-1">{t.description}</div>}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${priorityColors[t.priority] || priorityColors.Medium}`}>
                          {t.priority}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 font-medium">
                        {t.dueDate || 'N/A'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusColors[t.status] || statusColors.Pending}`}>
                          {t.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400">
                        {createdDate}
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenEditModal(t)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30 rounded-lg transition"
                          title="Edit Task"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTask(t._id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition"
                          title="Delete Task"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* CARDS VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTasks.map((t) => {
            const empObj = t.assignedTo || t.employeeId || t.assignedEmployees?.[0]?.employee || {};
            const empName = empObj.name || t.assignedEmployees?.[0]?.name || 'Unassigned';
            const empId = empObj.employeeId || t.assignedEmployees?.[0]?.employeeId || '';

            return (
              <div key={t._id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${priorityColors[t.priority] || priorityColors.Medium}`}>
                      {t.priority} Priority
                    </span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusColors[t.status] || statusColors.Pending}`}>
                      {t.status}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-800 dark:text-white text-base">{t.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{t.description || 'No description.'}</p>

                  <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      <span><strong>Assigned To:</strong> {empName} {empId && `(${empId})`}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span><strong>Due Date:</strong> {t.dueDate || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-2">
                  <button
                    onClick={() => handleOpenEditModal(t)}
                    className="px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-950/30 dark:text-blue-400 rounded-xl text-xs font-semibold transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteTask(t._id)}
                    className="px-3 py-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/30 dark:text-rose-400 rounded-xl text-xs font-semibold transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE TASK MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-lg w-full p-6 space-y-5 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">Create & Assign New Task</h2>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
            </div>

            <form onSubmit={handleCreateTaskSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Task Title *</label>
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  placeholder="e.g. Design Login Page"
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Task Description</label>
                <textarea
                  rows="3"
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  placeholder="Complete details, instructions, or scope for this task..."
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Assign Employee *</label>
                <select
                  value={taskForm.assignedTo}
                  onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-semibold"
                  required
                >
                  <option value="">▼ Select Employee</option>
                  {employees.map(emp => (
                    <option key={emp._id} value={emp._id}>
                      {emp.name} ({emp.employeeId || 'EMP'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Priority *</label>
                  <select
                    value={taskForm.priority}
                    onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-semibold"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Due Date *</label>
                  <input
                    type="date"
                    value={taskForm.dueDate}
                    onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-semibold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Initial Status</label>
                <input
                  type="text"
                  value="Pending"
                  disabled
                  className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs bg-slate-100 dark:bg-slate-900 text-slate-500 font-semibold cursor-not-allowed"
                />
              </div>

              <div className="border-t border-slate-100 dark:border-slate-700 pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-md disabled:opacity-50"
                >
                  {submitting ? 'Assigning...' : 'Assign Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT TASK MODAL */}
      {showEditModal && selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-lg w-full p-6 space-y-5 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">Edit Task</h2>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
            </div>

            <form onSubmit={handleEditTaskSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Task Title *</label>
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Task Description</label>
                <textarea
                  rows="3"
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Assign Employee *</label>
                <select
                  value={taskForm.assignedTo}
                  onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-semibold"
                  required
                >
                  <option value="">▼ Select Employee</option>
                  {employees.map(emp => (
                    <option key={emp._id} value={emp._id}>
                      {emp.name} ({emp.employeeId || 'EMP'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Priority</label>
                  <select
                    value={taskForm.priority}
                    onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none dark:bg-slate-900 dark:text-white font-semibold"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={taskForm.dueDate}
                    onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none dark:bg-slate-900 dark:text-white font-semibold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Status</label>
                  <select
                    value={taskForm.status}
                    onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none dark:bg-slate-900 dark:text-white font-semibold"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-700 pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-md disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerTasks;
