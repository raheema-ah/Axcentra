import React, { useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4500);
    return () => clearTimeout(timer);
  }, [onClose]);

  const config = {
    success: {
      bg: 'bg-emerald-50 border-emerald-250',
      text: 'text-emerald-800',
      iconColor: 'text-emerald-500',
      icon: CheckCircle2,
    },
    error: {
      bg: 'bg-rose-50 border-rose-250',
      text: 'text-rose-800',
      iconColor: 'text-rose-500',
      icon: AlertCircle,
    },
    info: {
      bg: 'bg-blue-50 border-blue-250',
      text: 'text-blue-800',
      iconColor: 'text-blue-500',
      icon: Info,
    },
  };

  const style = config[type] || config.success;
  const Icon = style.icon;

  return (
    <div className="fixed top-5 right-5 z-999 animate-in fade-in slide-in-from-top-4 duration-300">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl border ${style.bg} ${style.text} shadow-lg shadow-black/5 min-w-70 max-w-sm`}>
        <Icon className={`w-5 h-5 ${style.iconColor} shrink-0`} />
        <span className="text-xs font-semibold flex-1 leading-relaxed">{message}</span>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-650 transition-colors p-1 rounded-lg hover:bg-black/5"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Toast;
