import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown, Menu, Shield, Sun, Moon,
  User, KeyRound, Settings, LogOut, AlertTriangle
} from 'lucide-react';
import { api, getSession, clearSession } from '../../utils/api';
import { useBranding } from '../../context/BrandingContext';
import NotificationBell from '../ui/NotificationBell';

const AdminTopNavbar = ({ onMenuToggle }) => {
  const navigate = useNavigate();
  const session = getSession();
  const { theme, toggleTheme } = useBranding();

  const [showAvatarMenu, setShowAvatarMenu] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const avatarRef = useRef(null);

  // Fetch admin profile and notifications
  const [adminProfile, setAdminProfile] = useState(null);



  const fetchProfile = async () => {
    try {
      const data = await api.get('/admin/profile');
      setAdminProfile(data);
    } catch {
      // fallback
    }
  };

  useEffect(() => {
    fetchProfile();
    const handleClickOutside = (event) => {
      if (avatarRef.current && !avatarRef.current.contains(event.target)) {
        setShowAvatarMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);



  const handleLogout = () => {
    clearSession();
    navigate('/');
  };

  const displayName = adminProfile?.name || session?.name || 'Super Admin';
  const displayAvatar = adminProfile?.avatar;
  const initials = displayName
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <>
      <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 fixed top-0 right-0 left-0 lg:left-64 z-30 flex items-center justify-between px-4 md:px-6 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuToggle}
            className="lg:hidden p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            aria-label="Toggle navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden sm:flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Super Admin Portal</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </button>

          {/* Notification Bell */}
          <NotificationBell role="admin" endpoint="/notifications" />

          {/* Profile Avatar with Dropdown */}
          <div className="relative" ref={avatarRef}>
            <button
              onClick={() => {
                setShowAvatarMenu(!showAvatarMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {displayAvatar ? (
                <img src={displayAvatar} alt="Profile" className="w-8 h-8 rounded-full object-cover border border-purple-200" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-linear-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-xs shadow-md">
                  {initials}
                </div>
              )}
              <div className="hidden md:flex flex-col items-start text-left">
                <span className="text-xs font-bold text-slate-800 dark:text-white leading-tight">{displayName}</span>
                <span className="text-[10px] text-purple-500 font-semibold flex items-center gap-1">
                  <Shield className="w-3 h-3" /> Super Admin
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>

            {showAvatarMenu && (
              <div className="absolute right-0 top-12 w-56 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-700 z-50 p-2 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="px-3 py-2.5 border-b border-slate-100 dark:border-slate-700 mb-1">
                  <p className="text-xs font-bold text-slate-800 dark:text-white">{displayName}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{adminProfile?.email || session?.email || 'admin@axcentra.com'}</p>
                </div>

                <button
                  onClick={() => {
                    setShowAvatarMenu(false);
                    navigate('/admin/profile');
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <User className="w-4 h-4 text-blue-500" /> My Profile
                </button>

                <button
                  onClick={() => {
                    setShowAvatarMenu(false);
                    navigate('/admin/profile?tab=password');
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <KeyRound className="w-4 h-4 text-amber-500" /> Change Password
                </button>

                <button
                  onClick={() => {
                    setShowAvatarMenu(false);
                    navigate('/admin/settings');
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <Settings className="w-4 h-4 text-purple-500" /> Settings
                </button>

                <div className="my-1 border-t border-slate-100 dark:border-slate-700" />

                <button
                  onClick={() => {
                    setShowAvatarMenu(false);
                    setShowLogoutConfirm(true);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-100 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-2xl max-w-sm w-full text-center border border-slate-100 dark:border-slate-700">
            <div className="w-14 h-14 rounded-2xl bg-red-50 dark:bg-red-900/30 text-red-500 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Confirm Logout</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Are you sure you want to log out of your Super Admin session?</p>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-md transition-colors"
              >
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminTopNavbar;
