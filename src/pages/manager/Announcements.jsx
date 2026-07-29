import React, { useState, useEffect } from "react";
import { Megaphone, Plus, Edit, Trash2, Calendar, Bell, Pin, RefreshCw } from "lucide-react";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { api, getSession } from "../../utils/api";

const categoryColors = {
  Holiday: "warning", Policy: "primary", Meeting: "success", IT: "default", General: "default",
};

const Announcements = () => {
  const session = getSession();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', category: 'General', body: '', pinned: false });
  const [saving, setSaving] = useState(false);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const data = await api.get('/manager/announcements');
      setAnnouncements(Array.isArray(data) ? data : (data.announcements || []));
    } catch {
      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAnnouncements(); }, []);

  const handlePost = async (e) => {
    e.preventDefault();
    if (!form.title || !form.body) { alert('Title and message are required'); return; }
    setSaving(true);
    try {
      const res = await api.post('/manager/announcements', {
        title: form.title,
        content: form.body,
        category: form.category,
        pinned: form.pinned,
        author: session?.name || 'Manager',
      });
      setAnnouncements(prev => [res.announcement || { ...form, id: Date.now(), date: new Date().toISOString().slice(0,10), author: session?.name || 'Manager' }, ...prev]);
      setForm({ title: '', category: 'General', body: '', pinned: false });
      setShowModal(false);
      alert('Announcement posted and employees notified!');
    } catch (err) {
      alert('Failed to post: ' + (err.message || 'Server error'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await api.delete(`/manager/announcements/${id}`);
      setAnnouncements(prev => prev.filter(a => (a._id || a.id) !== id));
    } catch {
      setAnnouncements(prev => prev.filter(a => (a._id || a.id) !== id));
    }
  };

  const pinned = announcements.filter(a => a.pinned);
  const regular = announcements.filter(a => !a.pinned);

  const AnnCard = ({ ann }) => (
    <Card className={`group hover:shadow-md transition-all ${ann.pinned ? 'border-l-4 border-l-blue-500' : ''}`}>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <Badge variant={categoryColors[ann.category] || 'default'}>{ann.category}</Badge>
            {ann.pinned && (
              <span className="flex items-center gap-1 text-xs text-amber-600 font-medium">
                <Pin className="w-3 h-3" /> Pinned
              </span>
            )}
          </div>
          <h3 className={`font-bold text-slate-800 ${ann.pinned ? 'text-lg' : ''}`}>{ann.title}</h3>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">{ann.content || ann.body}</p>
          <div className="flex items-center gap-3 mt-3 text-xs text-slate-400">
            <span>By {ann.author}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {ann.date || (ann.createdAt ? new Date(ann.createdAt).toLocaleDateString() : '')}
            </span>
          </div>
        </div>
        <div className="flex gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => handleDelete(ann._id || ann.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Post Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handlePost} className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Post Announcement</h2>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-lg">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Title <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="Announcement title"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
                <select
                  value={form.category}
                  onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  {["Holiday", "Policy", "Meeting", "IT", "General"].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Message <span className="text-red-500">*</span></label>
                <textarea
                  rows={5}
                  value={form.body}
                  onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
                  placeholder="Write your announcement here..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                  required
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="pin"
                  checked={form.pinned}
                  onChange={e => setForm(f => ({ ...f, pinned: e.target.checked }))}
                  className="rounded border-slate-300 text-blue-600"
                />
                <label htmlFor="pin" className="text-sm text-slate-700">Pin this announcement</label>
              </div>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-slate-100">
              <Button variant="secondary" type="button" onClick={() => setShowModal(false)}>Cancel</Button>
              <Button variant="primary" type="submit" disabled={saving}>
                <Megaphone className="w-4 h-4 mr-1" />{saving ? 'Posting…' : 'Post Announcement'}
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Announcements</h1>
          <p className="text-slate-500 mt-1">Post company news and important updates to all employees</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchAnnouncements} className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors" title="Refresh">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Button variant="primary" onClick={() => setShowModal(true)}>
            <Plus className="w-4 h-4 mr-2" />New Announcement
          </Button>
        </div>
      </div>

      {loading ? (
        <p className="text-center text-slate-400 py-8">Loading announcements…</p>
      ) : (
        <>
          {/* Pinned */}
          {pinned.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2 mb-3">
                <Pin className="w-4 h-4" /> Pinned
              </h2>
              <div className="space-y-4">
                {pinned.map(ann => <AnnCard key={ann._id || ann.id} ann={ann} />)}
              </div>
            </div>
          )}

          {/* All Announcements */}
          <div>
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2 mb-3">
              <Bell className="w-4 h-4" /> All Announcements {regular.length > 0 && `(${regular.length})`}
            </h2>
            {regular.length === 0 && pinned.length === 0 ? (
              <Card className="p-8! text-center">
                <Megaphone className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                <p className="text-slate-400">No announcements yet. Post one to notify all employees in your office.</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {regular.map(ann => <AnnCard key={ann._id || ann.id} ann={ann} />)}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Announcements;
