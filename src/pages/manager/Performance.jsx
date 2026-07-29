import React, { useState, useEffect } from 'react';
import { Star, Award, TrendingUp, Search, Plus, Edit, ShieldAlert, RefreshCw } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { api, getSession } from '../../utils/api';

const initialMetrics = [
  { subject: 'Technical Skill', A: 120, B: 110, fullMark: 150 },
  { subject: 'Communication', A: 98, B: 130, fullMark: 150 },
  { subject: 'Productivity', A: 86, B: 130, fullMark: 150 },
  { subject: 'Teamwork', A: 99, B: 100, fullMark: 150 },
  { subject: 'Punctuality', A: 85, B: 90, fullMark: 150 },
];

const Performance = () => {
  const session = getSession();
  const isManager = session?.role === 'manager' || session?.role === 'admin';

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editReview, setEditReview] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: '', dept: 'Marketing', technical: 5, communication: 5, productivity: 5, teamwork: 5, punctuality: 5, feedback: ''
  });

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const endpoint = isManager ? '/manager/performance' : '/employee/performance';
      const data = await api.get(endpoint);
      const list = Array.isArray(data) ? data : (data.performances || data.reviews || []);
      const normalized = list.map((r, i) => ({
        ...r,
        id: r._id || r.id || i,
        name: r.employeeName || r.name || 'Employee',
        dept: r.department || r.dept || 'General',
        score: r.score || r.rating || 4.0,
        status: r.status || (r.score >= 4.5 ? 'Excellent' : r.score >= 4.0 ? 'Very Good' : 'Good'),
        reviews: r.reviews || {
          technical: r.rating || 4,
          communication: r.rating || 4,
          productivity: r.rating || 4,
          teamwork: r.rating || 4,
          punctuality: r.rating || 4,
        }
      }));
      setReviews(normalized);
    } catch {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReviews(); }, []);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const tech = Number(formData.technical);
    const comm = Number(formData.communication);
    const prod = Number(formData.productivity);
    const team = Number(formData.teamwork);
    const punc = Number(formData.punctuality);
    const score = Number(((tech + comm + prod + team + punc) / 5).toFixed(1));

    let status = 'Average';
    if (score >= 4.5) status = 'Excellent';
    else if (score >= 4.0) status = 'Very Good';
    else if (score >= 3.0) status = 'Good';

    try {
      const res = await api.post('/manager/performance', {
        employeeName: formData.name,
        department: formData.dept,
        score,
        status,
        reviews: { technical: tech, communication: comm, productivity: prod, teamwork: team, punctuality: punc },
        feedback: formData.feedback
      });
      setReviews(prev => [res, ...prev]);
      setShowAddModal(false);
      setFormData({ name: '', dept: 'Marketing', technical: 5, communication: 5, productivity: 5, teamwork: 5, punctuality: 5, feedback: '' });
      alert('Performance review saved successfully!');
    } catch (err) {
      alert('Failed to save: ' + (err.message || 'Server error'));
    } finally {
      setSaving(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const tech = Number(editReview.reviews.technical);
    const comm = Number(editReview.reviews.communication);
    const prod = Number(editReview.reviews.productivity);
    const team = Number(editReview.reviews.teamwork);
    const punc = Number(editReview.reviews.punctuality);
    const score = Number(((tech + comm + prod + team + punc) / 5).toFixed(1));

    let status = 'Average';
    if (score >= 4.5) status = 'Excellent';
    else if (score >= 4.0) status = 'Very Good';
    else if (score >= 3.0) status = 'Good';

    try {
      const res = await api.put(`/manager/performance/${editReview.id}`, {
        score,
        rating: score,
        status,
        reviews: { technical: tech, communication: comm, productivity: prod, teamwork: team, punctuality: punc },
        feedback: editReview.feedback
      });
      setReviews(prev => prev.map(r => r.id === editReview.id ? { ...r, score, status, reviews: { technical: tech, communication: comm, productivity: prod, teamwork: team, punctuality: punc } } : r));
      setEditReview(null);
      alert('Performance review updated successfully!');
    } catch (err) {
      alert('Failed to update: ' + (err.message || 'Server error'));
    } finally {
      setSaving(false);
    }
  };

  const filtered = reviews.filter(r =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.dept.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Add Review Modal (Manager only) */}
      {showAddModal && isManager && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handleAddSubmit} className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Add Performance Review</h2>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 p-2 rounded-lg">✕</button>
            </div>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Employee Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter employee full name"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                <input
                  type="text"
                  value={formData.dept}
                  onChange={e => setFormData({ ...formData, dept: e.target.value })}
                  placeholder="e.g. Marketing"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                />
              </div>
              {['technical', 'communication', 'productivity', 'teamwork', 'punctuality'].map(metric => (
                <div key={metric}>
                  <label className="block text-sm font-medium text-slate-700 mb-1 capitalize">{metric}</label>
                  <select value={formData[metric]} onChange={e => setFormData({ ...formData, [metric]: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm">
                    <option value="5">5 - Excellent</option>
                    <option value="4">4 - Very Good</option>
                    <option value="3">3 - Good</option>
                    <option value="2">2 - Fair</option>
                    <option value="1">1 - Poor</option>
                  </select>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-slate-100 bg-slate-50">
              <Button type="button" variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
              <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Saving…' : 'Add Review'}</Button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Review Modal (Manager only) */}
      {editReview && isManager && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handleEditSubmit} className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Edit Performance Review – {editReview.name}</h2>
              <button type="button" onClick={() => setEditReview(null)} className="text-slate-400 hover:text-slate-600 p-2 rounded-lg">✕</button>
            </div>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              {['technical', 'communication', 'productivity', 'teamwork', 'punctuality'].map(metric => (
                <div key={metric}>
                  <label className="block text-sm font-medium text-slate-700 mb-1 capitalize">{metric}</label>
                  <select
                    value={editReview.reviews[metric] || 4}
                    onChange={e => setEditReview({
                      ...editReview,
                      reviews: { ...editReview.reviews, [metric]: Number(e.target.value) }
                    })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  >
                    <option value="5">5 - Excellent</option>
                    <option value="4">4 - Very Good</option>
                    <option value="3">3 - Good</option>
                    <option value="2">2 - Fair</option>
                    <option value="1">1 - Poor</option>
                  </select>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-slate-100 bg-slate-50">
              <Button type="button" variant="secondary" onClick={() => setEditReview(null)}>Cancel</Button>
              <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</Button>
            </div>
          </form>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Performance Management</h1>
          <p className="text-slate-500 mt-1">Review employee KPIs, metrics, and star ratings</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchReviews} className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors" title="Refresh">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          {isManager && (
            <Button variant="primary" onClick={() => setShowAddModal(true)}>
              <Plus className="w-4 h-4 mr-2" />Add Performance Review
            </Button>
          )}
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Average Performance Score', value: reviews.length > 0 ? (reviews.reduce((acc, r) => acc + (r.score || 0), 0) / reviews.length).toFixed(1) + ' / 5.0' : '4.4 / 5.0', icon: Star, color: 'text-amber-500', bg: 'bg-amber-50' },
          { label: 'Top Performer', value: reviews[0]?.name || 'Sarah Johnson', icon: Award, color: 'text-violet-600', bg: 'bg-violet-50' },
          { label: 'Overall Growth Rate', value: '+8.4%', icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        ].map(s => (
          <Card key={s.label} className="flex items-center gap-4 p-5!">
            <div className={`p-3 rounded-xl ${s.bg}`}>
              <s.icon className={`w-6 h-6 ${s.color}`} />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{s.label}</p>
              <p className="text-xl font-bold text-slate-800 mt-0.5">{s.value}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Radar Chart & Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <h3 className="font-semibold text-slate-800 mb-4">Competency Areas</h3>
          <div className="h-62.5 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={initialMetrics}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748B', fontSize: 10 }} />
                <Radar name="Staff" dataKey="A" stroke="#2563EB" fill="#2563EB" fillOpacity={0.4} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Performance Ratings List */}
        <Card className="lg:col-span-2 flex flex-col">
          <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
            <h3 className="font-semibold text-slate-800">Ratings Directory</h3>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search reviews..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-slate-50"
              />
            </div>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-5 py-3 text-left">Employee</th>
                  <th className="px-5 py-3 text-left">Department</th>
                  <th className="px-5 py-3 text-left">Overall Score</th>
                  <th className="px-5 py-3 text-left">Competency Level</th>
                  {isManager && <th className="px-5 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={isManager ? 5 : 4} className="text-center py-8 text-slate-400">Loading ratings…</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={isManager ? 5 : 4} className="text-center py-8 text-slate-400">No performance records found</td></tr>
                ) : (
                  filtered.map(r => (
                    <tr key={r.id} className="border-b border-slate-50 last:border-0 hover:bg-blue-50/20 transition-colors">
                      <td className="px-5 py-4 font-semibold text-slate-800">{r.name}</td>
                      <td className="px-5 py-4 text-slate-600">{r.dept}</td>
                      <td className="px-5 py-4 font-bold text-amber-500 flex items-center gap-1">
                        <Star className="w-4 h-4 fill-current" /> {r.score}
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={r.status === 'Excellent' ? 'success' : r.status === 'Very Good' ? 'primary' : 'warning'}>{r.status}</Badge>
                      </td>
                      {isManager && (
                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => setEditReview(r)}
                            className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Edit Review (Manager)"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Performance;
