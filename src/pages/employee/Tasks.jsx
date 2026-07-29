import React, { useState, useEffect } from 'react';
import { Clock, CheckSquare, AlertCircle, FileText, Paperclip, Upload, MessageSquare, Send, CheckCircle2, Eye, X, FolderKanban } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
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
};

const EmployeeTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [toast, setToast] = useState(null);

  // Selected task detail modal state
  const [selectedTask, setSelectedTask] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Submission form state
  const [commentText, setCommentText] = useState('');
  const [submissionFile, setSubmissionFile] = useState(null);
  const [statusSelect, setStatusSelect] = useState('Completed');
  const [submitting, setSubmitting] = useState(false);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const data = await api.get('/employee/tasks');
      setTasks(data || []);
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to fetch employee tasks' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setToast({ type: 'error', message: 'File size should not exceed 5MB.' });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setSubmissionFile(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleOpenDetailModal = (task) => {
    setSelectedTask(task);
    setCommentText('');
    setSubmissionFile(null);
    setStatusSelect(task.status === 'Completed' ? 'Completed' : 'In Progress');
    setShowModal(true);
  };

  const handleUpdateStatusOnly = async (taskId, newStatus) => {
    try {
      await api.put(`/employee/tasks/${taskId}/status`, { status: newStatus });
      setToast({ type: 'success', message: `Status updated to ${newStatus}` });
      fetchTasks();
      if (selectedTask && selectedTask._id === taskId) {
        setSelectedTask(prev => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to update status' });
    }
  };

  const handleSubmitTask = async (e) => {
    e.preventDefault();
    if (!selectedTask) return;

    setSubmitting(true);
    try {
      await api.put(`/employee/tasks/${selectedTask._id}/submit`, {
        comment: commentText,
        attachment: submissionFile,
        status: statusSelect
      });

      setToast({ type: 'success', message: 'Task submission updated and Manager notified!' });
      setShowModal(false);
      fetchTasks();
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Submission failed' });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredTasks = tasks.filter(t => filter === 'All' || t.status === filter);

  const pendingCount = tasks.filter(t => t.status === 'Pending').length;
  const inProgressCount = tasks.filter(t => t.status === 'In Progress').length;
  const completedCount = tasks.filter(t => t.status === 'Completed').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">My Assigned Tasks</h1>
        <p className="text-slate-500 text-sm mt-1">Track task descriptions, update progress, upload files, and submit completed work.</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-amber-50 dark:bg-amber-950/20 rounded-2xl p-5 border border-amber-200 dark:border-amber-800/40">
          <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider">Pending</p>
          <p className="text-3xl font-bold text-amber-800 dark:text-amber-300 mt-2">{pendingCount}</p>
        </div>
        <div className="bg-blue-50 dark:bg-blue-950/20 rounded-2xl p-5 border border-blue-200 dark:border-blue-800/40">
          <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider">In Progress</p>
          <p className="text-3xl font-bold text-blue-800 dark:text-blue-300 mt-2">{inProgressCount}</p>
        </div>
        <div className="bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl p-5 border border-emerald-200 dark:border-emerald-800/40">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Completed</p>
          <p className="text-3xl font-bold text-emerald-800 dark:text-emerald-300 mt-2">{completedCount}</p>
        </div>
      </div>

      {/* Filter buttons */}
      <div className="flex gap-2">
        {['All', 'Pending', 'In Progress', 'Completed'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              filter === f ? 'bg-blue-600 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Tasks Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-slate-500 font-medium">Fetching assigned tasks from MongoDB...</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-700">
          <CheckSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-200">No Tasks Assigned</h3>
          <p className="text-xs text-slate-400 mt-1">You currently have no tasks matching this filter.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTasks.map(task => {
            const isCompleted = task.status === 'Completed';

            return (
              <div
                key={task._id}
                className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-xs hover:shadow-md transition flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 flex-1">
                  <div className={`p-3 rounded-2xl shrink-0 ${isCompleted ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                    {isCompleted ? <CheckSquare className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className={`font-bold text-base ${isCompleted ? 'line-through text-slate-400' : 'text-slate-800 dark:text-white'}`}>
                        {task.title}
                      </h3>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${priorityColors[task.priority] || priorityColors.Medium}`}>
                        {task.priority} Priority
                      </span>
                    </div>

                    {/* STEP 6: Display Project Name */}
                    {(task.projectId?.title || task.projectId?.name) && (
                      <p className="text-[11px] font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 my-0.5">
                        <FolderKanban className="w-3 h-3" /> Project: {task.projectId?.title || task.projectId?.name}
                      </p>
                    )}

                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed mt-1">
                      {task.description || 'No detailed instructions.'}
                    </p>

                    <div className="flex items-center gap-4 text-xs text-slate-500 mt-2 flex-wrap">
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-amber-500" /> Due Date: {task.dueDate || 'N/A'}</span>
                      {task.attachment && (
                        <a href={task.attachment} download="task-attachment" className="text-blue-600 font-bold flex items-center gap-1 hover:underline">
                          <Paperclip className="w-3.5 h-3.5" /> Download Attachment
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end md:self-center border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 dark:border-slate-700">
                  {/* Status Dropdown */}
                  <select
                    value={task.status}
                    onChange={(e) => handleUpdateStatusOnly(task._id, e.target.value)}
                    className="px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold bg-slate-50 dark:bg-slate-900 dark:text-white outline-none"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>

                  <button
                    onClick={() => handleOpenDetailModal(task)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-xs cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> View & Submit
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TASK DETAIL & SUBMISSION MODAL */}
      {showModal && selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-2xl w-full p-6 space-y-6 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-4">
              <div>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${priorityColors[selectedTask.priority] || priorityColors.Medium}`}>
                  {selectedTask.priority || 'Normal'} Priority
                </span>
                <h2 className="text-xl font-bold text-slate-800 dark:text-white mt-1">{selectedTask.title}</h2>
              </div>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 font-bold text-lg">✕</button>
            </div>

            {/* Details */}
            <div className="space-y-4 text-xs text-slate-700 dark:text-slate-300">
              <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                <h4 className="font-bold uppercase text-[10px] text-slate-400">Complete Description</h4>
                <p className="text-xs text-slate-800 dark:text-white leading-relaxed">{selectedTask.description || 'No description provided.'}</p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-500">
                  <span>Due Date: {selectedTask.dueDate || 'N/A'}</span>
                  {selectedTask.attachment && (
                    <a href={selectedTask.attachment} download="attachment" className="text-blue-600 font-bold flex items-center gap-1">
                      <Paperclip className="w-3.5 h-3.5" /> Download Attachment
                    </a>
                  )}
                </div>
              </div>

              {/* Submit Work Form */}
              <form onSubmit={handleSubmitTask} className="space-y-4 border-t border-slate-100 dark:border-slate-700 pt-4">
                <h3 className="font-bold text-slate-800 dark:text-white uppercase text-[10px] tracking-wider">
                  Submit Work / Update Status
                </h3>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Set Task Status *</label>
                  <select
                    value={statusSelect}
                    onChange={(e) => setStatusSelect(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold outline-none bg-slate-50 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Comments / Notes for Manager</label>
                  <textarea
                    rows="3"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Describe what you completed, details of deliverables..."
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none bg-slate-50 dark:bg-slate-900 dark:text-white font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Upload Work File / Document / Image (Optional)</label>
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none bg-slate-50 dark:bg-slate-900 dark:text-white"
                  />
                  {submissionFile && submissionFile !== '' && <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">File ready for upload ✓</span>}
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md disabled:opacity-50"
                  >
                    {submitting ? 'Submitting...' : 'Submit Task'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default EmployeeTasks;
