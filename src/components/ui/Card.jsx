import React from 'react';

const Card = ({ children, className = '', title, subtitle, action, ...props }) => {
  return (
    <div 
      className={`bg-white rounded-2xl shadow-[0_2px_12px_-4px_rgba(0,0,0,0.08)] border border-slate-100 ${className}`}
      {...props}
    >
      {(title || subtitle || action) && (
        <div className="px-6 pt-5 pb-4 flex items-start justify-between gap-2">
          <div>
            {title && <h3 className="font-bold text-slate-800 text-base">{title}</h3>}
            {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={title || subtitle || action ? 'px-6 pb-6' : 'p-6'}>
        {children}
      </div>
    </div>
  );
};

export default Card;
