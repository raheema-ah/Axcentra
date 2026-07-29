import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, Bell, MessageSquare, Moon, Sun, ChevronDown, Menu, Settings, LogOut } from 'lucide-react';
import { getSession, clearSession, api } from '../../utils/api';
import { useBranding } from '../../context/BrandingContext';
import { getSocket, joinSocketRoom } from '../../utils/socket';
import NotificationBell from '../ui/NotificationBell';

const ManagerTopNavbar = ({ onMenuToggle }) => {
  const navigate = useNavigate();
  const session = getSession();
  const { theme, toggleTheme } = useBranding();

  const [profileOpen, setProfileOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const [feedbacks, setFeedbacks] = useState([]);
  const [toast, setToast] = useState(null);

  const dropdownRef = useRef();
  const feedbackRef = useRef();

  const initials = session?.name
    ? session.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'MG';

  const showToast = (title, message) => {
    setToast({ title, message });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchNotifications = useCallback(async () => {
    // Handled by NotificationBell component now
  }, [session?.officeCode]);

  const fetchFeedbacks = useCallback(async () => {
    try {
      const res = await api.get('/manager/feedback');
      const list = Array.isArray(res) ? res : (res.feedbacks || []);
      setFeedbacks(list);
    } catch {
      // silent fail
    }
  }, []);

  useEffect(() => {
    fetchFeedbacks();

    // Socket.IO: real-time notification updates
    const socket = getSocket();
    joinSocketRoom();

    const handleProjectAssigned = (payload) => {
      showToast('🔔 New Project Assigned', payload.message || 'Admin assigned you a new project.');
    };

    const handleTaskStatusUpdated = (payload) => {
      showToast('📋 Task Status Updated', payload.message || 'An employee updated a task status.');
    };

    const handleNewFeedback = (payload) => {
      showToast('📝 New Employee Feedback', payload.message || 'An employee submitted new feedback.');
      fetchFeedbacks();
    };

    socket.on('projectAssigned', handleProjectAssigned);
    socket.on('taskStatusUpdated', handleTaskStatusUpdated);
    socket.on('newFeedback', handleNewFeedback);

    return () => {
      socket.off('projectAssigned', handleProjectAssigned);
      socket.off('taskStatusUpdated', handleTaskStatusUpdated);
      socket.off('newFeedback', handleNewFeedback);
    };
  }, [fetchFeedbacks]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setProfileOpen(false);
      if (feedbackRef.current && !feedbackRef.current.contains(e.target)) setFeedbackOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    clearSession();
    navigate('/');
  };

  const unreadFb = feedbacks.filter(f => !f.read).length;

  return (
    <>
      {/* Real-time Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-9999 max-w-sm bg-white border border-blue-200 rounded-2xl shadow-2xl p-4 animate-in fade-in slide-in-from-top-2 duration-300">
          <p className="font-bold text-slate-800 text-sm">{toast.title}</p>
          <p className="text-xs text-slate-500 mt-1">{toast.message}</p>
        </div>
      )}

      <header className="h-16 bg-white border-b border-slate-200 fixed top-0 right-0 left-0 lg:left-64 z-10 flex items-center justify-between px-4 md:px-6 transition-all duration-300">
        {/* Left: Hamburger + Search */}
        <div className="flex items-center gap-3 flex-1 max-w-xl">
          <button
            onClick={onMenuToggle}
            className="lg:hidden p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Toggle navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="relative group flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400 group-focus-within:text-blue-500" />
            </div>
            <input
              type="text"
              className="hidden sm:block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 sm:text-sm transition-all duration-200"
              placeholder="Search employees, reports..."
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-3 ml-4">
          {/* Theme Toggle */}
          <button 
            onClick={toggleTheme}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-1 border-r border-slate-200 pr-3">
            {/* Employee Feedback Dropdown */}
            <div className="relative" ref={feedbackRef}>
              <button
                onClick={() => { setFeedbackOpen(!feedbackOpen); setNotifOpen(false); }}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors relative cursor-pointer"
                title="Employee Feedback Submissions"
              >
                <MessageSquare className="w-5 h-5 text-blue-600" />
                {unreadFb > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-blue-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                    {unreadFb}
                  </span>
                )}
              </button>

              {feedbackOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-blue-600" /> Employee Feedback
                    </h3>
                    <span className="text-xs text-slate-400">{feedbacks.length} items</span>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
                    {feedbacks.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">No feedback submissions yet</div>
                    ) : (
                      feedbacks.map((f, i) => (
                        <div key={f._id || i} className="p-3 text-xs hover:bg-slate-50 transition-colors">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-bold text-slate-800">{f.employeeName || 'Employee'}</span>
                            <span className="text-[10px] text-slate-400">{f.createdAt ? new Date(f.createdAt).toLocaleDateString() : ''}</span>
                          </div>
                          <p className="font-semibold text-blue-600 mb-0.5">{f.subject}</p>
                          <p className="text-slate-600 leading-relaxed line-clamp-2">{f.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Notifications Bell */}
            <NotificationBell role="manager" endpoint="/notifications" />
          </div>

          {/* User Profile & Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 hover:bg-slate-50 p-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold text-sm">
                {initials}
              </div>
              <div className="hidden md:flex flex-col items-start">
                <span className="text-sm font-medium text-slate-700">{session?.name || 'Manager'}</span>
                <span className="text-xs text-slate-500">Manager</span>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-4 py-3 border-b border-slate-100">
                  <p className="text-sm font-bold text-slate-800">{session?.name || 'Manager'}</p>
                  <p className="text-xs text-slate-400 truncate">{session?.email || 'manager@office.com'}</p>
                </div>
                <div className="py-1">
                  <Link
                    to="/manager/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                    Office Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-red-500" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
};

export default ManagerTopNavbar;

