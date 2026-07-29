import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Bell, Search, CheckCheck, Trash2, RefreshCw, X, Check,
  CheckCircle, Info, AlertCircle, Star, Calendar,
  ClipboardList, Megaphone, FileText, UserCheck, MessageSquare,
  SortAsc, SortDesc, Filter, ArrowLeft
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../utils/api';

// ─── Type Config ────────────────────────────────────────────────────────────
const TYPE_CONFIG = {
  leave:        { icon: Calendar,       color: 'text-emerald-600', bg: 'bg-emerald-50',  border: 'border-emerald-100', label: 'Leave'        },
  task:         { icon: ClipboardList,  color: 'text-blue-600',    bg: 'bg-blue-50',     border: 'border-blue-100',    label: 'Task'         },
  announcement: { icon: Megaphone,      color: 'text-pink-600',    bg: 'bg-pink-50',     border: 'border-pink-100',    label: 'Announcement' },
  attendance:   { icon: UserCheck,      color: 'text-amber-600',   bg: 'bg-amber-50',    border: 'border-amber-100',   label: 'Attendance'   },
  feedback:     { icon: MessageSquare,  color: 'text-purple-600',  bg: 'bg-purple-50',   border: 'border-purple-100',  label: 'Feedback'     },
  document:     { icon: FileText,       color: 'text-indigo-600',  bg: 'bg-indigo-50',   border: 'border-indigo-100',  label: 'Document'     },
  performance:  { icon: Star,           color: 'text-yellow-500',  bg: 'bg-yellow-50',   border: 'border-yellow-100',  label: 'Performance'  },
  success:      { icon: CheckCircle,    color: 'text-emerald-600', bg: 'bg-emerald-50',  border: 'border-emerald-100', label: 'Success'      },
  warning:      { icon: AlertCircle,    color: 'text-amber-600',   bg: 'bg-amber-50',    border: 'border-amber-100',   label: 'Warning'      },
  error:        { icon: AlertCircle,    color: 'text-red-600',     bg: 'bg-red-50',      border: 'border-red-100',     label: 'Error'        },
  info:         { icon: Info,           color: 'text-blue-600',    bg: 'bg-blue-50',     border: 'border-blue-100',    label: 'Info'         },
};

const getTypeCfg = (type) => TYPE_CONFIG[type] || TYPE_CONFIG.info;

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) + ' ' +
    d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
};

const formatRelative = (dateStr) => {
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

// ─── Main Page ───────────────────────────────────────────────────────────────
const Notifications = ({ role = 'employee' }) => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | read | unread
  const [sort, setSort] = useState('newest');   // newest | oldest
  const [clearConfirm, setClearConfirm] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const backRoute = role === 'admin' ? '/admin' : role === 'manager' ? '/manager' : '/employee';

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get('/notifications');
      const list = Array.isArray(data) ? data : [];
      const filtered = list.filter(n => {
        const r = (n.recipientRole || n.role || '').toLowerCase();
        return r === role || r === 'all' || r === '';
      });
      setNotifications(filtered);
    } catch {
      try {
        const data = await api.get(`/${role}/notifications`);
        setNotifications(Array.isArray(data) ? data : []);
      } catch {
        setNotifications([]);
      }
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  // ─── Actions ───────────────────────────────────────────────────────────────
  const handleMarkRead = useCallback(async (id) => {
    try { await api.patch(`/notifications/${id}/read`); } catch { try { await api.put(`/notifications/${id}/read`); } catch {} }
    setNotifications(prev =>
      prev.map(n => (n._id === id || n.id === id) ? { ...n, isRead: true, read: true } : n)
    );
  }, []);

  const handleMarkUnread = useCallback(async (id) => {
    try { await api.patch(`/notifications/${id}/unread`); } catch { try { await api.put(`/notifications/${id}/unread`); } catch {} }
    setNotifications(prev =>
      prev.map(n => (n._id === id || n.id === id) ? { ...n, isRead: false, read: false } : n)
    );
  }, []);

  const handleMarkAllRead = useCallback(async () => {
    try { await api.patch('/notifications/read-all'); } catch { try { await api.put('/notifications/read-all'); } catch {} }
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true, read: true })));
  }, []);

  const handleDelete = useCallback(async (id) => {
    setDeletingId(id);
    try { await api.delete(`/notifications/${id}`); } catch {}
    setNotifications(prev => prev.filter(n => n._id !== id && n.id !== id));
    setDeletingId(null);
  }, []);

  const handleClearAll = useCallback(async () => {
    try { await api.delete('/notifications/clear-all'); } catch {}
    setNotifications([]);
    setClearConfirm(false);
  }, []);

  // ─── Derived List ─────────────────────────────────────────────────────────
  const displayed = useMemo(() => {
    let list = [...notifications];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(n =>
        (n.title || '').toLowerCase().includes(q) ||
        (n.message || '').toLowerCase().includes(q) ||
        (n.type || '').toLowerCase().includes(q)
      );
    }
    if (filter === 'read')   list = list.filter(n => n.isRead || n.read);
    if (filter === 'unread') list = list.filter(n => !n.isRead && !n.read);
    if (sort === 'oldest') list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return list;
  }, [notifications, search, filter, sort]);

  const unreadCount = notifications.filter(n => !n.isRead && !n.read).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-indigo-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 p-4 sm:p-6 lg:p-8">

      {/* ── Header ── */}
      <div className="max-w-4xl mx-auto mb-6">
        <div className="flex items-center gap-3 mb-1">
          <button
            onClick={() => navigate(backRoute)}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
            title="Go back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-200 dark:shadow-none">
              <Bell className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">Notifications</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {notifications.length} total · {unreadCount} unread
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto space-y-4">

        {/* ── Toolbar ── */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-4 shadow-sm">
          <div className="flex flex-col sm:flex-row gap-3">

            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search notifications..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600 rounded-xl text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Filter */}
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-700 rounded-xl p-1">
                {[
                  { key: 'all',    label: 'All' },
                  { key: 'unread', label: 'Unread' },
                  { key: 'read',   label: 'Read' },
                ].map(opt => (
                  <button
                    key={opt.key}
                    onClick={() => setFilter(opt.key)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      filter === opt.key
                        ? 'bg-white dark:bg-slate-600 text-slate-800 dark:text-white shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                    {opt.key === 'unread' && unreadCount > 0 && (
                      <span className="ml-1 px-1.5 py-0.5 bg-red-100 text-red-600 text-[10px] font-bold rounded-full">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Sort */}
              <button
                onClick={() => setSort(s => s === 'newest' ? 'oldest' : 'newest')}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-all cursor-pointer"
                title={`Sort: ${sort}`}
              >
                {sort === 'newest'
                  ? <><SortDesc className="w-3.5 h-3.5" /> Newest</>
                  : <><SortAsc className="w-3.5 h-3.5" /> Oldest</>
                }
              </button>

              {/* Refresh */}
              <button
                onClick={fetchNotifications}
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 bg-slate-100 dark:bg-slate-700 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-all cursor-pointer"
                title="Refresh"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Actions Row */}
          {notifications.length > 0 && (
            <div className="flex items-center gap-3 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors cursor-pointer"
                >
                  <CheckCheck className="w-4 h-4" /> Mark All as Read
                </button>
              )}
              {!clearConfirm ? (
                <button
                  onClick={() => setClearConfirm(true)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-red-500 hover:text-red-600 transition-colors cursor-pointer ml-auto"
                >
                  <Trash2 className="w-4 h-4" /> Clear All
                </button>
              ) : (
                <div className="ml-auto flex items-center gap-2 bg-red-50 dark:bg-red-900/20 rounded-xl px-3 py-1.5">
                  <span className="text-xs text-red-600 dark:text-red-400 font-medium">Clear all notifications?</span>
                  <button onClick={() => setClearConfirm(false)} className="text-xs text-slate-500 hover:text-slate-700 font-semibold cursor-pointer px-2 py-0.5 bg-white dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600">Cancel</button>
                  <button onClick={handleClearAll} className="text-xs text-white font-semibold cursor-pointer px-2 py-0.5 bg-red-500 hover:bg-red-600 rounded-lg">Clear</button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Result Count ── */}
        {!loading && (search || filter !== 'all') && (
          <p className="text-xs text-slate-400 dark:text-slate-500 px-1">
            {displayed.length} result{displayed.length !== 1 ? 's' : ''} found
          </p>
        )}

        {/* ── Notification Cards ── */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-5 flex gap-4 animate-pulse">
                <div className="w-11 h-11 bg-slate-100 dark:bg-slate-700 rounded-xl shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded-lg w-2/3" />
                  <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded-lg w-full" />
                  <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded-lg w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : displayed.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-16 text-center">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700/60 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Bell className="w-8 h-8 text-slate-300 dark:text-slate-500" />
            </div>
            <h3 className="font-bold text-slate-600 dark:text-slate-300 mb-1">
              {search ? 'No results found' : filter === 'unread' ? 'No unread notifications' : filter === 'read' ? 'No read notifications' : 'No notifications yet'}
            </h3>
            <p className="text-sm text-slate-400 dark:text-slate-500">
              {search ? 'Try a different search term' : "You're all caught up! 🎉"}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {displayed.map((n) => {
              const id = n._id || n.id;
              const isUnread = !n.isRead && !n.read;
              const cfg = getTypeCfg(n.type);
              const IconComp = cfg.icon;
              const isDeleting = deletingId === id;

              return (
                <div
                  key={id}
                  className={`group relative bg-white dark:bg-slate-800 rounded-2xl border transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${
                    isUnread
                      ? 'border-blue-200 dark:border-blue-800/50 shadow-sm shadow-blue-50 dark:shadow-none'
                      : 'border-slate-100 dark:border-slate-700'
                  } ${isDeleting ? 'opacity-50 scale-95 transition-all' : ''}`}
                >
                  <div className="p-5 flex items-start gap-4">
                    {/* Unread indicator */}
                    {isUnread && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-500 rounded-r-full" />
                    )}

                    {/* Icon */}
                    <div className={`w-11 h-11 rounded-xl ${cfg.bg} border ${cfg.border} flex items-center justify-center shrink-0`}>
                      <IconComp className={`w-5 h-5 ${cfg.color}`} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <h3 className={`text-sm font-bold leading-snug ${isUnread ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                          {n.title}
                        </h3>
                        {/* Actions */}
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          {isUnread ? (
                            <button
                              onClick={() => handleMarkRead(id)}
                              className="flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-lg transition-all cursor-pointer"
                              title="Mark as read"
                            >
                              <Check className="w-3 h-3" /> Read
                            </button>
                          ) : (
                            <button
                              onClick={() => handleMarkUnread(id)}
                              className="flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 rounded-lg transition-all cursor-pointer"
                              title="Mark as unread"
                            >
                              <Bell className="w-3 h-3" /> Unread
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(id)}
                            className="p-1.5 text-slate-400 hover:text-red-500 dark:hover:text-red-400 bg-slate-50 dark:bg-slate-700 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        {n.message}
                      </p>

                      <div className="flex items-center flex-wrap gap-2 mt-2.5">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                          <IconComp className="w-3 h-3" /> {cfg.label}
                        </span>
                        {isUnread ? (
                          <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-full">
                            • Unread
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-700 px-2 py-0.5 rounded-full">
                            ✓ Read
                          </span>
                        )}
                        <span className="text-[11px] text-slate-400 dark:text-slate-500 ml-auto" title={formatDate(n.createdAt)}>
                          {formatRelative(n.createdAt)}
                        </span>
                        <span className="text-[11px] text-slate-300 dark:text-slate-600 hidden sm:block">
                          {formatDate(n.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
