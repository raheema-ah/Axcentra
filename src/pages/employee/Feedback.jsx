import React, { useState, useEffect } from 'react';
import { MessageSquare, Send, CheckCircle, Clock, AlertCircle, RefreshCw, Trash2 } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { api } from '../../utils/api';

const statusColors = { Reviewed: 'success', 'In Progress': 'warning', Submitted: 'primary' };
const typeColors = { Feedback: 'primary', Complaint: 'danger', Suggestion: 'default' };

const Feedback = () => {
  const [type, setType] = useState('Feedback');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loadingList, setLoadingList] = useState(true);

  const showToast = (msg, t = 'success') => {
    setToast({ msg, t });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchFeedback = async () => {
    setLoadingList(true);
    try {
      const data = await api.get('/employee/feedback');
      setSubmissions(Array.isArray(data) ? data : []);
    } catch {
      setSubmissions([]);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => { fetchFeedback(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.post('/employee/feedback', { type, subject, message });
      setSubmissions(prev => [res, ...prev]);
      showToast(`✅ Your ${type.toLowerCase()} has been submitted and the manager has been notified!`);
      setSubject('');
      setMessage('');
    } catch (err) {
      showToast(err.message || 'Failed to submit feedback', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Feedback & Complaints</h1>
          <p className="text-slate-500 mt-1 text-sm">Submit feedback or raise a complaint to management</p>
        </div>
        <button onClick={fetchFeedback} className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl transition-colors">
          <RefreshCw className={`w-5 h-5 ${loadingList ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Submit Form */}
        <Card>
          <h3 className="font-semibold text-slate-800 mb-5 flex items-center gap-2">
            <Send className="w-5 h-5 text-blue-500" />Submit {type}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Type</label>
              <div className="flex gap-2 flex-wrap">
                {['Feedback', 'Complaint', 'Suggestion'].map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${type === t ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  >{t}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="Brief subject..."
                required
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Message</label>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                rows={5}
                required
                placeholder="Describe your feedback or complaint in detail..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
              />
            </div>
            <Button type="submit" variant="primary" className="w-full" disabled={submitting}>
              {submitting ? (
                <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />Submitting...</>
              ) : (
                <><Send className="w-4 h-4 mr-2" />Submit {type}</>
              )}
            </Button>
          </form>
        </Card>

        {/* My Submissions */}
        <Card>
          <h3 className="font-semibold text-slate-800 mb-5 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-500" />My Submissions
            {submissions.length > 0 && (
              <span className="ml-auto text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full font-normal">{submissions.length}</span>
            )}
          </h3>

          {loadingList ? (
            <div className="text-center py-8">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <p className="text-sm text-slate-500">Loading submissions...</p>
            </div>
          ) : submissions.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No submissions yet</p>
              <p className="text-xs mt-1">Submit a feedback using the form on the left</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
              {submissions.map((f, i) => (
                <div
                  key={f._id || i}
                  className={`p-4 rounded-xl border hover:shadow-sm transition-all ${f.type === 'Complaint' ? 'border-red-100 bg-red-50/30' : f.type === 'Suggestion' ? 'border-amber-100 bg-amber-50/30' : 'border-blue-100 bg-blue-50/30'}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant={typeColors[f.type] || 'default'}>{f.type || 'Feedback'}</Badge>
                      <Badge variant={statusColors[f.status] || 'primary'}>{f.status || 'Submitted'}</Badge>
                    </div>
                    <p className="text-xs text-slate-400 whitespace-nowrap">
                      {f.createdAt ? new Date(f.createdAt).toLocaleDateString() : ''}
                    </p>
                  </div>
                  <h4 className="font-semibold text-slate-800 text-sm">{f.subject}</h4>
                  <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{f.message}</p>
                  {f.status === 'In Progress' && (
                    <div className="flex items-center gap-1.5 mt-2 text-xs text-amber-600 font-medium">
                      <Clock className="w-3 h-3" />Being processed by management
                    </div>
                  )}
                  {f.status === 'Reviewed' && (
                    <div className="flex items-center gap-1.5 mt-2 text-xs text-emerald-600 font-medium">
                      <CheckCircle className="w-3 h-3" />Reviewed and noted by management
                    </div>
                  )}
                  {f.status === 'Submitted' && (
                    <div className="flex items-center gap-1.5 mt-2 text-xs text-blue-600 font-medium">
                      <AlertCircle className="w-3 h-3" />Awaiting manager review
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold max-w-sm ${toast.t === 'error' ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'}`}>
          {toast.msg}
        </div>
      )}
    </div>
  );
};

export default Feedback;
