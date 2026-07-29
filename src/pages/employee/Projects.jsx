import React, { useState, useEffect, useCallback } from 'react';
import { FolderKanban, Calendar, Users, Clock, AlertTriangle, Paperclip, ChevronRight, CheckSquare, Eye, X, FileText } from 'lucide-react';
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
  Active: 'bg-blue-100 text-blue-800 border-blue-200',
  Cancelled: 'bg-rose-100 text-rose-800 border-rose-200',
};

const EmployeeProjects = () => {
  const session = getSession();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [filter, setFilter] = useState('All');

  // Project details modal
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectTasks, setProjectTasks] = useState([]);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [loadingTasks, setLoadingTasks] = useState(false);

  const fetchProjects = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      const data = await api.get('/projects');
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to load projects' });
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects(true);

    const socket = getSocket();
    if (socket) {
      const handleProjectAssigned = () => {
        fetchProjects(false);
        setToast({ type: 'info', message: 'New project assigned by Admin/Manager!' });
      };
      socket.on('projectAssigned', handleProjectAssigned);
      return () => {
        socket.off('projectAssigned', handleProjectAssigned);
      };
    }
  }, [fetchProjects]);

  const handleOpenProjectDetail = async (project) => {
    setSelectedProject(project);
    setShowDetailModal(true);
    setLoadingTasks(true);

    try {
      const res = await api.get(`/tasks/project/${project._id}`);
      setProjectTasks(Array.isArray(res) ? res : []);
    } catch {
      setProjectTasks([]);
    } finally {
      setLoadingTasks(false);
    }
  };

  const filteredProjects = projects.filter(p => filter === 'All' || p.status === filter);

  const totalProjects = projects.length;
  const pendingProjects = projects.filter(p => p.status === 'Pending').length;
  const inProgressProjects = projects.filter(p => p.status === 'In Progress' || p.status === 'Active').length;
  const completedProjects = projects.filter(p => p.status === 'Completed').length;

  return (
    <div className="space-y-6">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      {/* Title Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">My Projects</h1>
        <p className="text-slate-500 text-sm mt-1">
          Review projects assigned to your department by Admin & Manager, monitor progress, and access project tasks.
        </p>
      </div>

      {/* Stats Summary */}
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

      {/* PROJECTS GRID */}
      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-slate-500 font-medium">Fetching assigned projects from database...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-700">
          <FolderKanban className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-200">No Projects Assigned</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">There are no projects assigned to you or your department matching this filter.</p>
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
                  {project.description || 'No detailed project description provided.'}
                </p>

                {/* Info Details */}
                <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span><strong>Due Date:</strong> {project.dueDate || project.deadline || 'N/A'}</span>
                  </div>
                  {project.manager && (
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      <span><strong>Manager:</strong> {project.manager}</span>
                    </div>
                  )}
                  {project.attachment && (
                    <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                      <Paperclip className="w-3.5 h-3.5 shrink-0" />
                      <span className="text-[11px] font-semibold">Attachment Available</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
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

      {/* PROJECT DETAIL MODAL */}
      {showDetailModal && selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-2xl w-full p-6 space-y-6 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-4">
              <div>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border mb-2 inline-block ${priorityColors[selectedProject.priority]}`}>
                  {selectedProject.priority} Priority
                </span>
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">{selectedProject.title || selectedProject.name}</h2>
              </div>
              <button
                onClick={() => setShowDetailModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-600 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300">
              <div>
                <strong className="block text-slate-400 mb-1">Description:</strong>
                <p className="bg-slate-50 dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 leading-relaxed text-sm">
                  {selectedProject.description || 'No description provided.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                <div>
                  <span className="text-slate-400 block mb-1">Department / Office:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{selectedProject.departmentId || selectedProject.officeCode || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">Manager:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{selectedProject.manager || 'Assigned by Admin'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">Due Date:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{selectedProject.dueDate || selectedProject.deadline || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">Status:</span>
                  <span className={`font-bold px-2 py-0.5 rounded-md text-[11px] border ${statusColors[selectedProject.status]}`}>
                    {selectedProject.status}
                  </span>
                </div>
              </div>

              {selectedProject.attachment && (
                <div>
                  <strong className="block text-slate-400 mb-1">Attachment:</strong>
                  <a
                    href={selectedProject.attachment}
                    download="Project_Attachment"
                    className="inline-flex items-center gap-2 px-3.5 py-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 font-semibold"
                  >
                    <Paperclip className="w-4 h-4" /> Download / View Attachment
                  </a>
                </div>
              )}

              {/* Tasks Breakdown */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
                <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-3 flex items-center justify-between">
                  <span>Project Tasks ({projectTasks.length})</span>
                </h4>

                {loadingTasks ? (
                  <p className="text-slate-400 py-4 text-center">Loading tasks...</p>
                ) : projectTasks.length === 0 ? (
                  <p className="text-slate-400 py-4 text-center bg-slate-50 dark:bg-slate-900 rounded-xl">No tasks assigned under this project yet.</p>
                ) : (
                  <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                    {projectTasks.map((t) => (
                      <div key={t._id} className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 flex justify-between items-center">
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-white text-xs">{t.title}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Due: {t.dueDate || 'N/A'}</p>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusColors[t.status] || statusColors.Pending}`}>
                          {t.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeProjects;
