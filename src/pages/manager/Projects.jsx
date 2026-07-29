import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, FolderKanban, Users, Calendar, TrendingUp, Edit, Trash2, Eye,
  CheckCircle2, Clock, AlertTriangle, Paperclip, ChevronRight, CheckSquare, X,
  FileText, ArrowRight, UserPlus
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Toast from '../../components/Toast';
import { api, getSession } from '../../utils/api';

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
  Active: 'bg-blue-100 text-blue-800 border-blue-200',
  Cancelled: 'bg-rose-100 text-rose-800 border-rose-200',
};

const ManagerProjects = () => {
  const session = getSession();
  const [projects, setProjects] = useState([]);
  const [departmentEmployees, setDepartmentEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [filter, setFilter] = useState('All');

  // Modals state
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectTasks, setProjectTasks] = useState([]);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showAssignTaskModal, setShowAssignTaskModal] = useState(false);
  const [submittingTask, setSubmittingTask] = useState(false);

  // Form for Assign Task Modal (Step 4)
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    employeeId: '',
    priority: 'Medium',
    dueDate: new Date().toISOString().split('T')[0],
    attachment: ''
  });

  // STEP 2: Fetch projects assigned to logged-in manager from MongoDB
  const fetchProjects = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      const currentSession = getSession();
      const managerId = currentSession?.id || currentSession?._id;
      // Fetch projects assigned to manager
      let data = [];
      try {
        if (managerId) {
          data = await api.get(`/projects/manager/${managerId}`);
        } else {
          data = await api.get('/projects');
        }
      } catch {
        data = await api.get('/projects');
      }

      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to load projects' });
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  // STEP 4: Fetch ONLY employees belonging to the manager's department
  const fetchDepartmentEmployees = useCallback(async () => {
    try {
      const emps = await api.get('/manager/employees');
      // Filter approved department employees
      const approved = (Array.isArray(emps) ? emps : []).filter(e => e.approvalStatus === 'Approved' || !e.approvalStatus);
      setDepartmentEmployees(approved);
    } catch {
      setDepartmentEmployees([]);
    }
  }, []);

  useEffect(() => {
    fetchProjects(true);
    fetchDepartmentEmployees();
  }, [fetchProjects, fetchDepartmentEmployees]);

  // STEP 3: Open Project Detail View
  const handleOpenProjectDetail = async (project) => {
    setSelectedProject(project);
    setShowDetailModal(true);

    // Fetch tasks associated with this project
    try {
      const res = await api.get(`/tasks/project/${project._id}`);
      setProjectTasks(Array.isArray(res) ? res : []);
    } catch {
      setProjectTasks([]);
    }
  };

  // STEP 4: Handle Task File Upload
  const handleTaskFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setToast({ type: 'error', message: 'File size limit is 5MB.' });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setTaskForm(prev => ({ ...prev, attachment: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  // STEP 4: Open "+ Assign Task" Modal
  const handleOpenAssignTask = () => {
    setTaskForm({
      title: '',
      description: '',
      employeeId: departmentEmployees[0]?._id || '',
      priority: 'Medium',
      dueDate: selectedProject?.dueDate || selectedProject?.deadline || new Date().toISOString().split('T')[0],
      attachment: ''
    });
    setShowAssignTaskModal(true);
  };

  // STEP 4 & 5: Submit Task Assignment to Employee
  const handleAssignTaskSubmit = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) {
      setToast({ type: 'error', message: 'Task title is required' });
      return;
    }
    if (!taskForm.employeeId) {
      setToast({ type: 'error', message: 'Please select an employee from your department' });
      return;
    }

    setSubmittingTask(true);
    try {
      await api.post('/tasks', {
        projectId: selectedProject._id,
        managerId: session?.id,
        employeeId: taskForm.employeeId,
        departmentId: session?.officeCode || selectedProject.officeCode || selectedProject.departmentId,
        title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        priority: taskForm.priority,
        dueDate: taskForm.dueDate,
        attachment: taskForm.attachment,
        assignedBy: session?.name || 'Manager'
      });

      setToast({ type: 'success', message: 'Task assigned to employee successfully & notification sent!' });
      setShowAssignTaskModal(false);

      // Refresh project tasks and project list (STEP 8: Dynamic progress update)
      const tasksRes = await api.get(`/tasks/project/${selectedProject._id}`);
      setProjectTasks(Array.isArray(tasksRes) ? tasksRes : []);
      fetchProjects();

      // Refresh selected project details
      const updatedProj = await api.get(`/projects/${selectedProject._id}`);
      if (updatedProj?.project) {
        setSelectedProject(updatedProj.project);
      }
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to assign task' });
    } finally {
      setSubmittingTask(false);
    }
  };

  const filteredProjects = projects.filter(p => filter === 'All' || p.status === filter);

  // Stats calculation
  const totalProjects = projects.length;
  const pendingProjects = projects.filter(p => p.status === 'Pending').length;
  const inProgressProjects = projects.filter(p => p.status === 'In Progress' || p.status === 'Active').length;
  const completedProjects = projects.filter(p => p.status === 'Completed').length;

  return (
    <div className="space-y-6">
      {/* Top Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Manager Project Portal</h1>
          <p className="text-slate-500 text-sm mt-1">Review Admin assigned projects, assign tasks to department employees, and monitor real-time progress.</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Projects</p>
          <p className="text-3xl font-bold text-slate-800 dark:text-white mt-2">{totalProjects}</p>
        </div>
        <div className="bg-amber-50 dark:bg-amber-950/20 rounded-2xl p-5 border border-amber-200 dark:border-amber-800/40 shadow-xs">
          <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider">Pending</p>
          <p className="text-3xl font-bold text-amber-800 dark:text-amber-300 mt-2">{pendingProjects}</p>
        </div>
        <div className="bg-blue-50 dark:bg-blue-950/20 rounded-2xl p-5 border border-blue-200 dark:border-blue-800/40 shadow-xs">
          <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider">In Progress</p>
          <p className="text-3xl font-bold text-blue-800 dark:text-blue-300 mt-2">{inProgressProjects}</p>
        </div>
        <div className="bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl p-5 border border-emerald-200 dark:border-emerald-800/40 shadow-xs">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Completed</p>
          <p className="text-3xl font-bold text-emerald-800 dark:text-emerald-300 mt-2">{completedProjects}</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {['All', 'Pending', 'In Progress', 'Completed'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              filter === f
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* STEP 2: PROJECTS GRID (Fetched from MongoDB) */}
      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-slate-500 font-medium">Fetching projects assigned by Admin from database...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-700">
          <FolderKanban className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-200">No Projects Assigned</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">There are no projects assigned to your department matching this filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project) => (
            <div
              key={project._id}
              onClick={() => handleOpenProjectDetail(project)}
              className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-xs hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col justify-between group"
            >
              <div>
                {/* Priority & Status Badges */}
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${priorityColors[project.priority] || priorityColors.Medium}`}>
                    {project.priority} Priority
                  </span>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${statusColors[project.status] || statusColors.Pending}`}>
                    {project.status}
                  </span>
                </div>

                {/* Project Title & Description */}
                <h3 className="font-bold text-slate-800 dark:text-white text-base group-hover:text-blue-600 transition-colors line-clamp-1">
                  {project.title || project.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                  {project.description || 'No description provided.'}
                </p>

                {/* Info Details */}
                <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span><strong>Due Date:</strong> {project.dueDate || project.deadline || 'N/A'}</span>
                  </div>
                  {project.attachment && (
                    <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                      <Paperclip className="w-3.5 h-3.5 shrink-0" />
                      <span className="text-[11px] font-semibold">Attachment Available</span>
                    </div>
                  )}
                </div>
              </div>

              {/* STEP 8: Progress Bar */}
              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-700">
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="text-slate-500 font-semibold">Project Progress</span>
                  <span className="font-bold text-blue-600 dark:text-blue-400">{project.progress || 0}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${project.progress || 0}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* STEP 3: OPEN PROJECT DETAILED MODAL */}
      {showDetailModal && selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-3xl w-full p-6 space-y-6 overflow-y-auto max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-4">
              <div>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${priorityColors[selectedProject.priority]}`}>
                  {selectedProject.priority} Priority
                </span>
                <h2 className="text-xl font-bold text-slate-800 dark:text-white mt-2">{selectedProject.title || selectedProject.name}</h2>
              </div>
              <button onClick={() => setShowDetailModal(false)} className="text-slate-400 hover:text-slate-600 font-bold text-lg">✕</button>
            </div>

            {/* Project Information */}
            <div className="space-y-4">
              <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                <h4 className="font-bold uppercase text-[10px] text-slate-400 tracking-wider">Project Information</h4>
                <p className="text-xs text-slate-800 dark:text-white leading-relaxed">{selectedProject.description || 'No detailed instructions.'}</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs text-slate-600 dark:text-slate-300">
                  <div><span className="text-[10px] text-slate-400 font-bold uppercase block">Status</span><Badge variant={statusColors[selectedProject.status]}>{selectedProject.status}</Badge></div>
                  <div><span className="text-[10px] text-slate-400 font-bold uppercase block">Due Date</span><span className="font-bold">{selectedProject.dueDate || selectedProject.deadline || 'N/A'}</span></div>
                  <div><span className="text-[10px] text-slate-400 font-bold uppercase block">Progress</span><span className="font-bold text-blue-600">{selectedProject.progress || 0}%</span></div>
                </div>

                {selectedProject.attachment && (
                  <div className="pt-2">
                    <a href={selectedProject.attachment} download="project-attachment" className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 rounded-xl font-bold border border-blue-200 text-xs">
                      <Paperclip className="w-3.5 h-3.5" /> Download Project Attachment
                    </a>
                  </div>
                )}
              </div>

              {/* STEP 3 & 4: Assigned Tasks Section + Assign Task Button */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-800 dark:text-white uppercase text-[11px] tracking-wider flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-blue-600" /> Assigned Tasks ({projectTasks.length})
                  </h3>

                  <button
                    onClick={handleOpenAssignTask}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-blue-500/10 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> + Assign Task
                  </button>
                </div>

                {projectTasks.length === 0 ? (
                  <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-6 text-center border border-dashed border-slate-200 dark:border-slate-700">
                    <p className="text-xs text-slate-500">No tasks assigned for this project yet. Click <strong>"+ Assign Task"</strong> to delegate tasks to department employees.</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {projectTasks.map((t) => (
                      <div key={t._id} className="p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-slate-800 dark:text-white text-xs">{t.title}</h4>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${priorityColors[t.priority]}`}>{t.priority}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            Assigned to: <strong>{t.employeeId?.name || t.employeeId || 'Employee'}</strong> · Due: {t.dueDate || 'N/A'}
                          </p>
                        </div>

                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${statusColors[t.status] || statusColors.Pending}`}>
                          {t.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-700 pt-4 flex justify-end">
              <button onClick={() => setShowDetailModal(false)} className="px-6 py-2 rounded-xl bg-slate-800 text-white font-semibold text-xs">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: MANAGER ASSIGNS TASK MODAL */}
      {showAssignTaskModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-lg w-full p-6 space-y-5 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Assign Task to Department Employee</h3>
              <button onClick={() => setShowAssignTaskModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>

            <form onSubmit={handleAssignTaskSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Task Title *</label>
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  placeholder="e.g. Prepare API specifications"
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Description</label>
                <textarea
                  rows="3"
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  placeholder="Detailed instructions for employee..."
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white font-medium"
                />
              </div>

              {/* STEP 4: EMPLOYEE DROPDOWN (ONLY DEPARTMENT EMPLOYEES) */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Assign to Department Employee * <span className="text-[10px] text-blue-600">(Department Isolation Enforced)</span>
                </label>
                {departmentEmployees.length === 0 ? (
                  <p className="text-xs text-amber-600 italic">No approved employees found in your department to assign.</p>
                ) : (
                  <select
                    value={taskForm.employeeId}
                    onChange={(e) => setTaskForm({ ...taskForm, employeeId: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold outline-none focus:border-blue-600 dark:bg-slate-900 dark:text-white"
                    required
                  >
                    <option value="">Select Department Employee</option>
                    {departmentEmployees.map(emp => (
                      <option key={emp._id} value={emp._id}>{emp.name} ({emp.email})</option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Priority *</label>
                  <select
                    value={taskForm.priority}
                    onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold outline-none dark:bg-slate-900 dark:text-white"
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
                    value={taskForm.dueDate}
                    onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold outline-none dark:bg-slate-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Attachment (Optional)</label>
                <input
                  type="file"
                  onChange={handleTaskFileUpload}
                  className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none dark:bg-slate-900 dark:text-white"
                />
                {taskForm.attachment && <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">File Attached ✓</span>}
              </div>

              <div className="border-t border-slate-100 dark:border-slate-700 pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAssignTaskModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingTask}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md disabled:opacity-50"
                >
                  {submittingTask ? 'Assigning...' : 'Assign Task'}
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

export default ManagerProjects;
