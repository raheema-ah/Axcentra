import React from 'react';

const StatCard = ({ title, label, value, icon: Icon, trend, trendValue, positive }) => {
  const displayLabel = label || title || '';
  const displayTrend = trendValue || trend || null;
  const isPositive = positive !== undefined ? positive : (trend === 'up');

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 group hover:shadow-md transition-all duration-200">
      <div className="flex justify-between items-center mb-2">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{displayLabel}</p>
        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-all duration-200">
          {Icon && <Icon className="w-4 h-4" />}
        </div>
      </div>
      <div className="flex items-baseline justify-between">
        <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
        {displayTrend && (
          <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-full ${
            isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
          }`}>
            {isPositive ? '↑' : '↓'} {displayTrend}
          </span>
        )}
      </div>
    </div>
  );
};

export default StatCard;
