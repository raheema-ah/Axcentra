import React, { useState, useEffect } from 'react';
import { Star, TrendingUp, Award, BarChart2, RefreshCw } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { api, getSession } from '../../utils/api';

const ratingLabel = (r) => {
  if (r >= 5) return { text: 'Excellent', color: 'success' };
  if (r >= 4) return { text: 'Good', color: 'primary' };
  if (r >= 3) return { text: 'Average', color: 'warning' };
  return { text: 'Needs Improvement', color: 'danger' };
};

const StarRating = ({ value, max = 5 }) => (
  <div className="flex gap-0.5">
    {Array.from({ length: max }).map((_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < Math.round(value) ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}`}
      />
    ))}
  </div>
);

const EmployeePerformance = () => {
  const session = getSession();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPerformance = async () => {
    setLoading(true);
    try {
      const data = await api.get('/employee/performance');
      const list = Array.isArray(data) ? data : (data.records || []);
      setRecords(list);
    } catch {
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPerformance(); }, []);

  const avgRating = records.length
    ? (records.reduce((s, r) => s + (r.rating || 0), 0) / records.length).toFixed(1)
    : '—';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Performance</h1>
          <p className="text-sm text-slate-500 mt-0.5">View your performance reviews and ratings</p>
        </div>
        <button
          onClick={fetchPerformance}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-medium shadow-sm transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
            <Star className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Avg Rating</p>
            <p className="text-2xl font-black text-slate-800">{avgRating}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center">
            <BarChart2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Reviews</p>
            <p className="text-2xl font-black text-slate-800">{records.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Latest</p>
            <p className="text-2xl font-black text-slate-800">
              {records.length ? ratingLabel(records[0]?.rating || 0).text : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Reviews Table */}
      <Card title="Performance Reviews" subtitle="All evaluations from your manager">
        {loading ? (
          <div className="flex items-center justify-center py-12 text-slate-400 text-sm gap-2">
            <RefreshCw className="w-4 h-4 animate-spin" /> Loading reviews…
          </div>
        ) : records.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400">
            <TrendingUp className="w-10 h-10 mb-3 opacity-40" />
            <p className="text-sm font-medium">No performance reviews yet</p>
            <p className="text-xs mt-1">Your manager will add reviews here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {records.map((rec, i) => {
              const label = ratingLabel(rec.rating || 0);
              return (
                <div
                  key={rec._id || i}
                  className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:shadow-sm transition-all"
                >
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-semibold text-slate-800 text-sm">
                          {rec.period || rec.month || new Date(rec.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                        </span>
                        <Badge variant={label.color}>{label.text}</Badge>
                      </div>
                      <StarRating value={rec.rating || 0} />
                      {rec.comments && (
                        <p className="mt-2 text-sm text-slate-600 leading-relaxed">{rec.comments}</p>
                      )}
                      {rec.goals && (
                        <p className="mt-1 text-xs text-slate-400"><span className="font-medium">Goals:</span> {rec.goals}</p>
                      )}
                    </div>
                    <div className="text-right text-xs text-slate-400 shrink-0">
                      <p>{rec.reviewedBy || rec.managerName || 'Manager'}</p>
                      <p className="mt-0.5">{new Date(rec.createdAt || rec.date).toLocaleDateString('en-IN')}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
};

export default EmployeePerformance;
