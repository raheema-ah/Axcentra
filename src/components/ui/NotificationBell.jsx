import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell, CheckCheck, Trash2, X, Check,
  CheckCircle, Info, AlertCircle, Star, Calendar,
  ClipboardList, Megaphone, FileText, UserCheck, MessageSquare, RefreshCw
} from 'lucide-react';
import { api } from '../../utils/api';

const TYPE_CONFIG = {
  leave:        { icon: Calendar,       color: 'text-emerald-600', bg: 'bg-emerald-50',  label: 'Leave'        },
  task:         { icon: ClipboardList,  color: 'text-blue-600',    bg: 'bg-blue-50',     label: 'Task'         },
  announcement: { icon: Megaphone,      color: 'text-pink-600',    bg: 'bg-pink-50',     label: 'Announcement' },
  attendance:   { icon: UserCheck,      color: 'text-amber-600',   bg: 'bg-amber-50',    label: 'Attendance'   },
  feedback:     { icon: MessageSquare,  color: 'text-purple-600',  bg: 'bg-purple-50',   label: 'Feedback'     },
  document:     { icon: FileText,       color: 'text-indigo-600',  bg: 'bg-indigo-50',   label: 'Document'     },
  performance:  { icon: Star,           color: 'text-yellow-500',  bg: 'bg-yellow-50',   label: 'Performance'  },
  success:      { icon: CheckCircle,    color: 'text-emerald-600', bg: 'bg-emerald-50',  label: 'Success'      },
  warning:      { icon: AlertCircle,    color: 'text-amber-600',   bg: 'bg-amber-50',    label: 'Warning'      },
  error:        { icon: AlertCircle,    color: 'text-red-600',     bg: 'bg-red-50',      label: 'Error'        },
  info:         { icon: Info,           color: 'text-blue-600',    bg: 'bg-blue-50',     label: 'Info'         },
};

const getTypeConfig = (type) => TYPE_CONFIG[type] || TYPE_CONFIG.info;

const formatTime = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now - d;
  const diffMin = Math.floor(diffMs / 60000);
  const diffH = Math.floor(diffMs / 3600000);
  const diffD = Math.floor(diffMs / 86400000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffH < 24) return `${diffH}h ago`;
  if (diffD < 7) return `${diffD}d ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const ROUTE_MAP = {
  employee: {
    leave: '/employee/leave',
    task: '/employee/tasks',
    attendance: '/employee/attendance',
    announcement: '/employee/notifications',
    document: '/employee/documents',
    performance: '/employee/notifications',
  },
  manager: {
    leave: '/manager/leave-management',
    task: '/manager/tasks',
    attendance: '/manager/attendance',
    feedback: '/manager/notifications',
    document: '/manager/documents',
    announcement: '/manager/notifications',
  },
  admin: {
    leave: '/admin/leaves',
    announcement: '/admin/notifications',
    document: '/admin/notifications',
  },
};

const SEE_ALL_ROUTE = {
  employee: '/employee/notifications',
  manager: '/manager/notifications',
  admin: '/admin/notifications',
};

const NotificationBell = ({ role = 'employee', endpoint = '/notifications' }) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [clearConfirm, setClearConfirm] = useState(false);
  const ref = useRef(null);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get(endpoint);
      const list = Array.isArray(data) ? data : [];
      // Filter relevant by role
      const filtered = list.filter(n => {
        const r = (n.recipientRole || n.role || '').toLowerCase();
        return r === role || r === 'all' || r === '';
      });
      setNotifications(filtered);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, [endpoint, role]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
        setClearConfirm(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unread = notifications.filter(n => !n.isRead && !n.read).length;
  const latest5 = notifications.slice(0, 5);

  const handleMarkRead = async (id, e) => {
    e?.stopPropagation();
    try {
      await api.patch(`/notifications/${id}/read`);
    } catch {
      try { await api.put(`/notifications/${id}/read`); } catch {}
    }
    setNotifications(prev =>
      prev.map(n => (n._id === id || n.id === id) ? { ...n, isRead: true, read: true } : n)
    );
  };

  const handleMarkUnread = async (id, e) => {
    e?.stopPropagation();
    try {
      await api.patch(`/notifications/${id}/unread`);
    } catch {
      try { await api.put(`/notifications/${id}/unread`); } catch {}
    }
    setNotifications(prev =>
      prev.map(n => (n._id === id || n.id === id) ? { ...n, isRead: false, read: false } : n)
    );
  };

  const handleDelete = async (id, e) => {
    e?.stopPropagation();
    try {
      await api.delete(`/notifications/${id}`);
    } catch {}
    setNotifications(prev => prev.filter(n => n._id !== id && n.id !== id));
  };

  const handleMarkAllRead = async (e) => {
    e?.stopPropagation();
    try {
      await api.patch('/notifications/read-all');
    } catch {
      try { await api.put('/notifications/read-all'); } catch {}
    }
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true, read: true })));
  };

  const handleClearAll = async () => {
    try {
      await api.delete('/notifications/clear-all');
    } catch {
      try { await api.delete('/notifications'); } catch {}
    }
    setNotifications([]);
    setClearConfirm(false);
    setOpen(false);
  };

  const handleNotifClick = (n) => {
    if (!n.isRead && !n.read) handleMarkRead(n._id || n.id);
    const routeMap = ROUTE_MAP[role] || {};
    const target = routeMap[n.type] || routeMap[n.recipientRole];
    if (target) {
      setOpen(false);
      navigate(target);
    }
  };

  return (
    <div className="relative" ref={ref}>
      {/* Bell Button */}
      <button
        id={`notif-bell-${role}`}
        onClick={() => { setOpen(o => !o); setClearConfirm(false); }}
        className="relative p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
        title="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unread > 0 && (
          <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 leading-none">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 top-12 w-[340px] sm:w-[400px] bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 z-[999] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">

          {/* Header */}
          <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              <span className="font-bold text-sm text-slate-800 dark:text-white">Notifications</span>
              {unread > 0 && (
                <span className="px-2 py-0.5 bg-red-100 text-red-600 text-[10px] font-bold rounded-full">
                  {unread} new
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={fetchNotifications}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                title="Refresh"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
              {unread > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  title="Mark all as read"
                >
                  <CheckCheck className="w-3.5 h-3.5" /> Mark All Read
                </button>
              )}
              {notifications.length > 0 && !clearConfirm && (
                <button
                  onClick={() => setClearConfirm(true)}
                  className="flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  title="Clear all"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Clear Confirm Banner */}
          {clearConfirm && (
            <div className="px-4 py-2.5 bg-red-50 dark:bg-red-900/20 border-b border-red-100 dark:border-red-800/30 flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-red-700 dark:text-red-300">Clear all notifications?</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setClearConfirm(false)}
                  className="px-3 py-1 text-[11px] font-semibold text-slate-600 bg-white dark:bg-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleClearAll}
                  className="px-3 py-1 text-[11px] font-semibold text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            </div>
          )}

          {/* Notification List (latest 5) */}
          <div className="max-h-[340px] overflow-y-auto divide-y divide-slate-50 dark:divide-slate-700/50">
            {loading && notifications.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                <p className="text-xs text-slate-400">Loading...</p>
              </div>
            ) : latest5.length === 0 ? (
              <div className="p-10 text-center">
                <Bell className="w-8 h-8 text-slate-200 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-400 dark:text-slate-500">No notifications</p>
                <p className="text-xs text-slate-300 dark:text-slate-600 mt-1">You're all caught up!</p>
              </div>
            ) : (
              latest5.map((n) => {
                const id = n._id || n.id;
                const isUnread = !n.isRead && !n.read;
                const cfg = getTypeConfig(n.type);
                const IconComp = cfg.icon;
                return (
                  <div
                    key={id}
                    onClick={() => handleNotifClick(n)}
                    className={`px-4 py-3 flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors cursor-pointer group ${
                      isUnread ? 'bg-blue-50/40 dark:bg-blue-900/10' : ''
                    }`}
                  >
                    {/* Icon */}
                    <div className={`w-9 h-9 rounded-xl ${cfg.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                      <IconComp className={`w-4.5 h-4.5 ${cfg.color}`} style={{ width: '1.1rem', height: '1.1rem' }} />
                    </div>

                    {/* Body */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <p className={`text-xs font-bold leading-tight ${isUnread ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                          {n.title}
                        </p>
                        <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                          {isUnread ? (
                            <button
                              onClick={(e) => handleMarkRead(id, e)}
                              title="Mark as read"
                              className="p-1 text-slate-400 hover:text-blue-500 rounded transition-colors cursor-pointer"
                            >
                              <Check className="w-3 h-3" />
                            </button>
                          ) : (
                            <button
                              onClick={(e) => handleMarkUnread(id, e)}
                              title="Mark as unread"
                              className="p-1 text-slate-400 hover:text-amber-500 rounded transition-colors cursor-pointer"
                            >
                              <Bell className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            onClick={(e) => handleDelete(id, e)}
                            title="Delete"
                            className="p-1 text-slate-400 hover:text-red-500 rounded transition-colors cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">
                        {n.message}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                          {cfg.label}
                        </span>
                        <span className="text-[10px] text-slate-400">{formatTime(n.createdAt)}</span>
                        {isUnread && <span className="w-1.5 h-1.5 bg-blue-500 rounded-full ml-auto" />}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer - See All */}
          <div className="border-t border-slate-100 dark:border-slate-700 px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60">
            <button
              onClick={() => {
                setOpen(false);
                navigate(SEE_ALL_ROUTE[role] || '/');
              }}
              className="w-full text-center text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 py-1 transition-colors cursor-pointer"
            >
              See All Notifications ({notifications.length})
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
