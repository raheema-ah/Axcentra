import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, Moon, Sun, ChevronDown, Menu, LogOut, User, Star } from 'lucide-react';
import { getSession, clearSession, api } from '../../utils/api';
import { useBranding } from '../../context/BrandingContext';
import { getSocket, joinSocketRoom } from '../../utils/socket';
import NotificationBell from '../ui/NotificationBell';

const EmployeeTopNavbar = ({ onMenuToggle }) => {
  const navigate = useNavigate();
  const session = getSession();
  const { theme, toggleTheme } = useBranding();

  const [profileOpen, setProfileOpen] = useState(false);
  const [userRating, setUserRating] = useState(null);

  const profileRef = useRef();

  const name = session?.name || 'Employee User';
  const photo = session?.profilePhoto || session?.avatar || '';
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'EE';

  const [toast, setToast] = useState(null);

  const showToast = (title, message) => {
    setToast({ title, message });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchPerformanceRating = useCallback(async () => {
    try {
      const data = await api.get('/employee/performance');
      const list = Array.isArray(data) ? data : (data.performances || []);
      if (list.length > 0) {
        const latest = list[0];
        const score = latest.score || latest.rating || 0;
        setUserRating(score > 0 ? Number(score) : null);
      } else {
        setUserRating(null);
      }
    } catch {
      setUserRating(null);
    }
  }, []);



  useEffect(() => {
    fetchPerformanceRating();

    // Socket.IO: listen for taskAssigned events
    const socket = getSocket();
    joinSocketRoom();

    const handleTaskAssigned = (payload) => {
      showToast('🔔 New Task Assigned', payload.message || 'Manager assigned you a new task.');
    };

    socket.on('taskAssigned', handleTaskAssigned);
    return () => socket.off('taskAssigned', handleTaskAssigned);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    clearSession();
    navigate('/');
  };



  return (
    <>
      {/* Real-time Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-9999 max-w-sm bg-white border border-emerald-200 rounded-2xl shadow-2xl p-4 animate-in fade-in slide-in-from-top-2 duration-300">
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

        {/* Notifications Bell */}
        <NotificationBell role="employee" endpoint="/notifications" />

        {/* Performance Stars */}
        {userRating !== null && userRating > 0 && (
          <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 px-2.5 py-1 rounded-full" title={`Performance Rating: ${userRating} Stars`}>
            <div className="flex items-center text-amber-500">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-3.5 h-3.5 ${
                    star <= Math.round(userRating)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-300 dark:text-slate-600'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-bold text-amber-700 dark:text-amber-300 ml-1">{userRating}</span>
          </div>
        )}

        {/* User Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 hover:bg-slate-50 p-1.5 rounded-lg transition-colors cursor-pointer"
          >
            {photo && photo.startsWith('data:image') ? (
              <img src={photo} alt="Profile" className="w-8 h-8 rounded-full object-cover border border-slate-200" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-pink-500 flex items-center justify-center text-white font-semibold text-sm">
                {initials}
              </div>
            )}
            <div className="hidden md:flex flex-col items-start">
              <span className="text-sm font-medium text-slate-700">{name}</span>
              <span className="text-xs text-slate-500">Employee</span>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-3">
                {photo && photo.startsWith('data:image') ? (
                  <img src={photo} alt="Profile" className="w-10 h-10 rounded-full object-cover border border-slate-200" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-pink-500 flex items-center justify-center text-white font-bold text-sm">
                    {initials}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-800 truncate">{name}</p>
                  <p className="text-xs text-slate-400 truncate">{session?.officeCode || 'AX-001'}</p>
                </div>
              </div>
              <div className="py-1">
                <Link
                  to="/employee/profile"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  Profile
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

export default EmployeeTopNavbar;
