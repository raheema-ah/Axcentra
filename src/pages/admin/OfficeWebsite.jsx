import { useState, useEffect, useRef } from 'react';
import {
  Building2, Plus, Save, Trash2, Power, Key, Copy, Check,
  RefreshCw, Palette, Eye, ChevronRight, Mail, Phone, MapPin, X,
  Image, Upload, Loader2, User, Hash, Globe
} from 'lucide-react';
import { api } from '../../utils/api';

// ─── Sub-components ────────────────────────────────────────────────────────────

const StatusBadge = ({ status }) => {
  const colors = status === 'Active'
    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
    : 'bg-amber-50 text-amber-700 border-amber-200';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${colors}`}>
      {status}
    </span>
  );
};

const OfficeCard = ({ office, selected, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full text-left p-3 rounded-xl border transition-all ${
      selected
        ? 'bg-blue-50 border-blue-200 shadow-sm'
        : 'bg-white border-slate-200 hover:border-blue-200 hover:bg-slate-50'
    }`}
  >
    <div className="flex items-center gap-3">
      <div
        className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center"
        style={{ background: `linear-gradient(135deg, ${office.primaryColor || '#2563eb'}, ${office.secondaryColor || '#7c3aed'})` }}
      >
        {office.logo
          ? <img src={office.logo} alt="logo" className="w-9 h-9 object-cover rounded-xl" />
          : <Building2 className="w-4 h-4 text-white" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-800 truncate">{office.officeName}</p>
        <p className="text-xs text-slate-500 truncate">{office.officeCode}</p>
      </div>
      <StatusBadge status={office.status} />
    </div>
  </button>
);

const DashboardPreview = ({ office }) => (
  <div
    className="rounded-xl overflow-hidden border border-slate-200"
    style={{ background: `linear-gradient(135deg, ${office?.primaryColor || '#2563eb'}18, ${office?.secondaryColor || '#7c3aed'}18)` }}
  >
    {/* Mock nav */}
    <div
      className="px-4 py-3 flex items-center gap-3"
      style={{ background: `linear-gradient(90deg, ${office?.primaryColor || '#2563eb'}, ${office?.secondaryColor || '#7c3aed'})` }}
    >
      <div className="w-7 h-7 rounded-lg overflow-hidden flex items-center justify-center bg-white/20">
        {office?.logo
          ? <img src={office.logo} alt="logo" className="w-7 h-7 object-cover" />
          : <Building2 className="w-4 h-4 text-white" />}
      </div>
      <span className="text-white font-semibold text-sm">{office?.officeName || 'Office Dashboard'}</span>
      <div className="ml-auto flex gap-2">
        <div className="w-6 h-6 rounded-full bg-white/20" />
        <div className="w-6 h-6 rounded-full bg-white/30" />
      </div>
    </div>
    {/* Mock cards */}
    <div className="p-4 grid grid-cols-4 gap-3">
      {[
        { label: 'Employees', color: office?.primaryColor || '#2563eb' },
        { label: 'Tasks', color: office?.secondaryColor || '#7c3aed' },
        { label: 'Reports', color: office?.thirdColor || '#10b981' },
        { label: 'Projects', color: office?.fourthColor || '#f59e0b' },
      ].map(({ label, color }) => (
        <div key={label} className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
          <div className="w-6 h-6 rounded-lg mb-2" style={{ background: `${color}33` }} />
          <p className="text-[10px] font-semibold text-slate-600">{label}</p>
          <p className="text-lg font-bold text-slate-800 mt-0.5">—</p>
        </div>
      ))}
    </div>
    {/* Mock table header */}
    <div className="mx-4 mb-4 rounded-xl bg-white border border-slate-100 overflow-hidden">
      <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 flex gap-4">
        {['Name', 'Role', 'Status'].map(h => (
          <div key={h} className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">{h}</div>
        ))}
      </div>
      {[1, 2].map(i => (
        <div key={i} className="px-4 py-2.5 flex gap-4 items-center border-b border-slate-50 last:border-0">
          <div className="w-20 h-2.5 bg-slate-100 rounded-full" />
          <div className="w-14 h-2.5 bg-slate-100 rounded-full" />
          <div className="w-10 h-4 rounded-full" style={{ background: `${office?.primaryColor || '#2563eb'}22` }} />
        </div>
      ))}
    </div>
  </div>
);

// ─── Review Office Modal (Split Edit & Manager Dashboard Replica) ────────────────
const ReviewOfficeModal = ({ office, onChange, onSave, onClose }) => {
  const [saving, setSaving] = useState(false);
  if (!office) return null;
  const pc = office.primaryColor || '#2563eb';
  const sc = office.secondaryColor || '#7c3aed';
  const tc = office.thirdColor || '#10b981';
  const fc = office.fourthColor || '#f59e0b';
  const mgrInitials = office.managerName ? office.managerName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'MG';

  const sidebarItems = [
    'Dashboard', 'Employees', 'Departments', 'Attendance', 'Leave Mgmt',
    'Payroll', 'Performance', 'Projects', 'Tasks', 'Announcements',
    'Documents', 'Reports', 'Settings'
  ];

  const handleFieldChange = (key, val) => {
    if (onChange) {
      onChange(prev => ({ ...prev, [key]: val }));
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      handleFieldChange('logo', ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-200 flex items-center justify-center p-3" style={{ background: 'rgba(0,0,0,0.6)' }}>
      <div className="bg-slate-50 rounded-2xl shadow-2xl w-full max-w-6xl h-[92vh] overflow-hidden flex flex-col">
        {/* Modal top bar */}
        <div className="flex items-center justify-between px-5 py-3 bg-white border-b border-slate-200">
          <div className="flex items-center gap-3">
            {office.logo ? (
              <img src={office.logo} alt="logo" className="w-8 h-8 rounded-lg object-cover" />
            ) : (
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: pc }}><Building2 className="w-4 h-4 text-white" /></div>
            )}
            <div>
              <p className="text-sm font-bold text-slate-800">{office.officeName || 'Department'} — Customize & Review Dashboard</p>
              <p className="text-[10px] text-slate-500">{office.officeCode || 'Draft'} · {office.companyName}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        {/* Dynamic Split Layout */}
        <div className="flex flex-1 overflow-hidden">
          
          {/* LEFT PANEL: Live Editor Form (only if onChange is provided) */}
          {onChange ? (
            <div className="w-80 bg-white border-r border-slate-200 flex flex-col shrink-0 overflow-y-auto p-4 space-y-4">
              <div>
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Branding & Details</h3>
                <p className="text-[10px] text-slate-400">Change any option below to see live updates on the right dashboard.</p>
              </div>

              {/* Office Code - Read Only */}
              {office.officeCode && (
                <div className="bg-linear-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-xl p-3">
                  <p className="text-[9px] font-bold text-indigo-500 uppercase tracking-wider mb-1">🔑 Department Code (Manager Login)</p>
                  <div className="flex items-center gap-2">
                    <span className="flex-1 text-sm font-bold font-mono text-indigo-700 select-all">{office.officeCode}</span>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(office.officeCode)}
                      className="text-[9px] bg-indigo-100 hover:bg-indigo-200 text-indigo-600 px-2 py-1 rounded-md font-semibold transition-colors"
                    >
                      Copy
                    </button>
                  </div>
                  <p className="text-[8.5px] text-indigo-400 mt-1">Share this code with the Manager to login</p>
                </div>
              )}

              {/* Office Logo */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Department Logo</label>
                <div className="flex items-center gap-2">
                  {office.logo ? (
                    <img src={office.logo} alt="logo" className="w-10 h-10 rounded-lg object-cover border border-slate-200" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center border border-slate-200"><Image className="w-4 h-4 text-slate-400" /></div>
                  )}
                  <div className="flex-1 flex flex-col gap-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="text-[9px] text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[9px] file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
                    />
                    <input
                      type="text"
                      placeholder="Or paste Logo URL..."
                      value={office.logo || ''}
                      onChange={e => handleFieldChange('logo', e.target.value)}
                      className="w-full text-[9.5px] border border-slate-200 rounded-md px-2 py-1 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Text & Contact Fields */}
              <div className="space-y-3">
                {[
                  { key: 'officeName', label: 'Department Name *', type: 'text', icon: Building2 },
                  { key: 'companyName', label: 'Company Name *', type: 'text', icon: Building2 },
                  { key: 'managerName', label: 'Manager Name', type: 'text', icon: User },
                  { key: 'email', label: 'Department Email', type: 'email', icon: Mail },
                  { key: 'phone', label: 'Department Phone', type: 'text', icon: Phone },
                  { key: 'address', label: 'Address', type: 'text', icon: MapPin },
                  { key: 'website', label: 'Website URL', type: 'url', icon: Globe },
                ].map(({ key, label, type, icon: Icon }) => (
                  <div key={key}>
                    <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">{label}</label>
                    <div className="flex items-center gap-1.5 border border-slate-200 rounded-lg px-2 py-1.5 bg-slate-50 focus-within:bg-white focus-within:border-blue-500 transition-colors">
                      <Icon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <input
                        type={type}
                        value={office[key] || ''}
                        onChange={e => handleFieldChange(key, e.target.value)}
                        className="flex-1 bg-transparent text-[11px] text-slate-700 outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Cover/Banner Image */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Cover / Banner Image</label>
                <input
                  type="text"
                  placeholder="Banner image URL..."
                  value={office.coverImage || ''}
                  onChange={e => handleFieldChange('coverImage', e.target.value)}
                  className="w-full text-[10px] border border-slate-200 rounded-lg px-2 py-1.5 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* About Company */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">About Company</label>
                <textarea
                  rows={2}
                  placeholder="Short company description..."
                  value={office.aboutCompany || ''}
                  onChange={e => handleFieldChange('aboutCompany', e.target.value)}
                  className="w-full text-[10px] border border-slate-200 rounded-lg p-2 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Colors */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-2">Theme Colors</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'primaryColor', label: 'Primary', def: '#2563eb' },
                    { key: 'secondaryColor', label: 'Secondary', def: '#7c3aed' },
                    { key: 'thirdColor', label: 'Third', def: '#10b981' },
                    { key: 'fourthColor', label: 'Fourth', def: '#f59e0b' },
                  ].map(({ key, label, def }) => (
                    <div key={key} className="border border-slate-200 rounded-lg p-1.5 flex items-center gap-1.5 bg-slate-50">
                      <input
                        type="color"
                        value={office[key] || def}
                        onChange={e => handleFieldChange(key, e.target.value)}
                        className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-[8px] text-slate-400 font-semibold uppercase truncate">{label}</p>
                        <p className="text-[9px] font-mono text-slate-600 truncate">{office[key] || def}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Social Media Links */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-2">Social Media Links</label>
                <div className="space-y-1.5">
                  {[
                    { key: 'linkedin', label: 'LinkedIn' },
                    { key: 'facebook', label: 'Facebook' },
                    { key: 'instagram', label: 'Instagram' },
                    { key: 'twitter', label: 'X (Twitter)' },
                  ].map((s) => (
                    <div key={s.key} className="flex items-center gap-2">
                      <span className="w-16 text-[9px] font-semibold text-slate-500">{s.label}:</span>
                      <input
                        type="url"
                        placeholder={`https://${s.key}.com/...`}
                        value={office.socialLinks?.[s.key] || ''}
                        onChange={e => {
                          const updated = { ...(office.socialLinks || {}), [s.key]: e.target.value };
                          handleFieldChange('socialLinks', updated);
                        }}
                        className="flex-1 text-[9.5px] border border-slate-200 rounded-md px-2 py-1 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {/* RIGHT PANEL: The live Manager Dashboard replica */}
          <div className="flex-1 flex overflow-hidden">
            {/* Sidebar */}
            <div className="w-40 bg-white border-r border-slate-200 flex flex-col shrink-0">
              <div className="px-3 py-3 border-b border-slate-100" style={{ background: `linear-gradient(135deg, ${pc}, ${sc})` }}>
                <div className="flex items-center gap-2">
                  {office.logo ? (
                    <img src={office.logo} alt="logo" className="w-6 h-6 rounded-md object-cover" />
                  ) : (
                    <div className="w-6 h-6 rounded-md bg-white/20 flex items-center justify-center"><Building2 className="w-3 h-3 text-white" /></div>
                  )}
                  <div>
                    <p className="text-[10px] font-bold text-white truncate max-w-20">{office.officeName}</p>
                    <p className="text-[8px] text-white/60 uppercase tracking-wider truncate max-w-20">{office.companyName}</p>
                  </div>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
                {sidebarItems.map((item, i) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-md text-[10px] font-medium transition-colors"
                    style={i === 0 ? { backgroundColor: pc, color: 'white' } : { color: '#64748b' }}
                  >
                    <div className="w-3.5 h-3.5 rounded" style={i === 0 ? { background: 'rgba(255,255,255,0.3)' } : { background: '#f1f5f9' }} />
                    <span className="truncate">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Main content area */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Top Navbar */}
              <div className="h-10 bg-white border-b border-slate-200 flex items-center justify-between px-4 shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-24 h-5 bg-slate-100 rounded-md" />
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-slate-100" />
                  <div className="w-5 h-5 rounded-full bg-slate-100 relative">
                    <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
                  </div>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[8px] font-bold" style={{ background: pc }}>
                    {mgrInitials}
                  </div>
                </div>
              </div>

              {/* Dashboard body */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {/* Office Branding Banner */}
                <div className="rounded-xl p-3 flex items-center gap-3 border animate-pulse" style={{ background: `${pc}12`, borderColor: `${pc}30` }}>
                  {office.logo ? (
                    <img src={office.logo} alt="logo" className="w-9 h-9 rounded-lg object-cover border border-slate-200/50" />
                  ) : (
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: pc }}><Building2 className="w-4 h-4 text-white" /></div>
                  )}
                  <div className="flex-1">
                    <p className="text-xs font-bold text-slate-800">{office.officeName || 'Office'}</p>
                    <p className="text-[9px] text-slate-500">{office.companyName || 'Company'} · {office.officeCode || 'OFF-XXXX'}</p>
                  </div>
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-white font-bold text-[8px]" style={{ background: pc }}>
                    {mgrInitials}
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-[10px] font-medium text-slate-700">{office.managerName || 'No Manager Assigned'}</p>
                    <p className="text-[8px] text-slate-400">Manager</p>
                  </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: 'Total Employees', value: '24', color: pc },
                    { label: 'Present Today', value: '21', color: sc },
                    { label: 'Pending Leaves', value: '3', color: tc },
                    { label: 'Active Projects', value: '7', color: fc },
                  ].map(s => (
                    <div key={s.label} className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center mb-2" style={{ background: `${s.color}15` }}>
                        <div className="w-3.5 h-3.5 rounded" style={{ background: `${s.color}40` }} />
                      </div>
                      <p className="text-lg font-bold text-slate-800">{s.value}</p>
                      <p className="text-[9px] text-slate-500 mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                    <p className="text-[10px] font-bold text-slate-700 mb-1">Revenue Overview</p>
                    <div className="h-20 flex items-end gap-1 px-1 mt-2">
                      {[40, 30, 55, 45, 65, 50, 70].map((h, i) => (
                        <div key={i} className="flex-1 rounded-t" style={{ height: `${h}%`, background: `linear-gradient(to top, ${pc}, ${pc}90)`, opacity: 0.7 + (i * 0.04) }} />
                      ))}
                    </div>
                  </div>
                  <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                    <p className="text-[10px] font-bold text-slate-700 mb-1">Weekly Attendance</p>
                    <div className="h-20 flex items-end gap-1.5 px-1 mt-2">
                      {[
                        { p: 85, a: 15 }, { p: 90, a: 10 }, { p: 80, a: 20 },
                        { p: 92, a: 8 }, { p: 78, a: 22 }
                      ].map((d, i) => (
                        <div key={i} className="flex-1 flex gap-0.5">
                          <div className="flex-1 rounded-t" style={{ height: `${d.p}%`, background: pc }} />
                          <div className="flex-1 rounded-t" style={{ height: `${d.a}%`, background: '#fca5a5' }} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Activities & Leaves Row */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                    <p className="text-[10px] font-bold text-slate-700 mb-2">Recent Activities</p>
                    {[
                      { name: 'Sarah Johnson', dept: 'Marketing', action: 'Check-in', status: 'Present', color: 'bg-emerald-100 text-emerald-700' },
                      { name: 'Michael Chen', dept: 'Engineering', action: 'Profile Update', status: 'Pending', color: 'bg-amber-100 text-amber-700' },
                    ].map((a, i) => (
                      <div key={i} className="flex items-center justify-between py-1.5 border-t border-slate-50">
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-[7px]">
                            {a.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <p className="text-[9px] font-semibold text-slate-700">{a.name}</p>
                            <p className="text-[7px] text-slate-400">{a.dept} · {a.action}</p>
                          </div>
                        </div>
                        <span className={`text-[7px] px-1.5 py-0.5 rounded-full font-medium ${a.color}`}>{a.status}</span>
                      </div>
                    ))}
                  </div>
                  <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                    <p className="text-[10px] font-bold text-slate-700 mb-2">Leave Requests</p>
                    {[
                      { name: 'Alex Wong', type: 'Sick Leave', dur: '2 Days' },
                      { name: 'Priya Patel', type: 'Casual Leave', dur: '1 Day' },
                    ].map((r, i) => (
                      <div key={i} className="py-1.5 border-t border-slate-50 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center font-bold text-[7px]">
                            {r.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <p className="text-[9px] font-semibold text-slate-700">{r.name}</p>
                            <p className="text-[7px] font-medium" style={{ color: pc }}>{r.type} · {r.dur}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Branding Colors Strip */}
                <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                  <p className="text-[10px] font-bold text-slate-700 mb-2">Branding Colors Strip</p>
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      { label: 'Primary', value: pc },
                      { label: 'Secondary', value: sc },
                      { label: 'Third', value: tc },
                      { label: 'Fourth', value: fc },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg shadow-sm ring-1 ring-slate-200" style={{ background: value }} />
                        <div>
                          <p className="text-[8px] text-slate-500 font-medium">{label}</p>
                          <p className="text-[7px] text-slate-400 font-mono">{value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-white border-t border-slate-200 flex items-center justify-between">
          <p className="text-[10px] text-slate-400">
            {onSave ? 'Edit any field on the left, then click Save Changes.' : 'Preview only — no editing available.'}
          </p>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition-colors">
              Close
            </button>
            {onSave && (
              <button
                onClick={async () => {
                  setSaving(true);
                  await onSave();
                  setSaving(false);
                }}
                disabled={saving}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-semibold transition-colors"
                style={{ background: saving ? 'rgba(37,99,235,.6)' : '#2563eb' }}
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Main component ────────────────────────────────────────────────────────────

const OfficeWebsite = () => {
  const [offices, setOffices] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({});
  const [activeTab, setActiveTab] = useState('branding');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newOfficeName, setNewOfficeName] = useState('');
  const [creating, setCreating] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Derived: merge selected + form for live preview
  const previewOffice = { ...selected, ...form };

  // ── Fetch offices ──
  const fetchOffices = async () => {
    try {
      setLoading(true);
      const offices = await api.get('/admin/offices');
      setOffices(offices || []);
    } catch {
      setError('Failed to load offices.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOffices(); }, []);

  // ── Select an office ──
  const handleSelect = (office) => {
    setSelected(office);
    setForm({
      officeName: office.officeName,
      companyName: office.companyName || '',
      managerName: office.managerName || '',
      logo: office.logo || '',
      primaryColor: office.primaryColor || '#2563eb',
      secondaryColor: office.secondaryColor || '#7c3aed',
      thirdColor: office.thirdColor || '#10b981',
      fourthColor: office.fourthColor || '#f59e0b',
      email: office.email || '',
      phone: office.phone || '',
      address: office.address || '',
    });
    setActiveTab('branding');
    setIsEditing(false);
  };

  // ── Save branding ──
  const handleSave = async () => {
    try {
      setSaving(true);
      const res = await api.put(`/admin/offices/${selected.officeCode}`, form);
      const updated = { ...selected, ...form };
      setSelected(updated);
      setOffices(prev => prev.map(o => o.officeCode === selected.officeCode ? updated : o));
      setShowReview(false);
    } catch {
      alert('Save failed. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // ── Toggle active/inactive ──
  const handleToggleStatus = async () => {
    try {
      const newStatus = selected.status === 'Active' ? 'Inactive' : 'Active';
      await api.put(`/admin/offices/${selected.officeCode}/status`, { status: newStatus });
      const updated = { ...selected, status: newStatus };
      setSelected(updated);
      setOffices(prev => prev.map(o => o.officeCode === selected.officeCode ? updated : o));
    } catch {
      alert('Status update failed.');
    }
  };

  // ── Delete office ──
  const handleDelete = async () => {
    if (!window.confirm(`Delete "${selected.officeName}"? This cannot be undone.`)) return;
    try {
      setDeleting(true);
      await api.delete(`/admin/offices/${selected.officeCode}`);
      setOffices(prev => prev.filter(o => o.officeCode !== selected.officeCode));
      setSelected(null);
    } catch {
      alert('Delete failed.');
    } finally {
      setDeleting(false);
    }
  };

  // ── Copy invitation code ──
  const copyToClipboard = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    });
  };

  // ── Regenerate invitation code ──
  const handleRegenerateCode = async () => {
    if (!window.confirm('Regenerate the invitation code? Existing pending registrations will need the new code.')) return;
    try {
      const res = await api.post(`/admin/offices/${selected.officeCode}/regenerate-code`);
      const newCode = res.invitationCode;
      const updated = { ...selected, invitationCode: newCode };
      setSelected(updated);
      setOffices(prev => prev.map(o => o.officeCode === selected.officeCode ? updated : o));
    } catch {
      alert('Failed to regenerate code.');
    }
  };

  // ── Create new office ──
  const handleCreate = async () => {
    if (!newOfficeName.trim()) return;
    try {
      setCreating(true);
      const created = await api.post('/admin/offices', { officeName: newOfficeName.trim() });
      setOffices(prev => [...prev, created]);
      setNewOfficeName('');
      setShowCreate(false);
      handleSelect(created);
    } catch (err) {
      alert('Failed to create office: ' + (err.message || 'Server error'));
    } finally {
      setCreating(false);
    }
  };

  // ── Render ──
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-4 sm:p-6">
      {/* Review Office Modal */}
      {showReview && selected && (
        <ReviewOfficeModal
          office={{ ...selected, ...form }}
          onChange={setForm}
          onSave={handleSave}
          onClose={() => setShowReview(false)}
        />
      )}
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white">Department Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage departments, branding, and invitation codes</p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> Create Department
        </button>
      </div>

      {/* Create office inline form */}
      {showCreate && (
        <div className="mb-4 flex gap-2 items-center bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4">
          <input
            className="flex-1 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2 text-sm bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            placeholder="Department name…"
            value={newOfficeName}
            onChange={e => setNewOfficeName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCreate()}
            autoFocus
          />
          <button
            onClick={handleCreate}
            disabled={creating}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
          >
            {creating ? 'Creating…' : 'Create'}
          </button>
          <button onClick={() => setShowCreate(false)} className="px-3 py-2 rounded-xl text-sm text-slate-500 hover:bg-slate-100 transition-colors">Cancel</button>
        </div>
      )}

      {error && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* ── Sidebar list ── */}
          <div className="lg:col-span-4 space-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1">Offices ({offices.length})</p>
            {offices.length === 0 ? (
              <div className="text-center py-12 px-4 bg-white rounded-2xl border border-slate-200">
                <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-medium text-sm">No offices yet</p>
                <p className="text-slate-400 text-xs mt-1">Click "Create Department" to add your first department</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[calc(100vh-220px)] overflow-y-auto pr-0.5">
                {offices.map(o => (
                  <OfficeCard key={o.officeCode} office={o} selected={selected?.officeCode === o.officeCode} onClick={() => handleSelect(o)} />
                ))}
              </div>
            )}
          </div>

          {/* ── Editor + Preview ── */}
          <div className="lg:col-span-8 space-y-4">
            {!selected ? (
              <div className="h-64 flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-200">
                <ChevronRight className="w-8 h-8 text-slate-300 mb-2" />
                <p className="text-slate-500 text-sm">Select an office to edit</p>
              </div>
            ) : (
              <>
                {/* Office Header card */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-5">
                  {/* Title row */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl overflow-hidden shrink-0"
                        style={{ background: `linear-gradient(135deg, ${form.primaryColor || '#2563eb'}, ${form.secondaryColor || '#7c3aed'})` }}
                      >
                        {form.logo
                          ? <img src={form.logo} alt="logo" className="w-10 h-10 object-cover" />
                          : <Building2 className="w-5 h-5 text-white m-auto mt-2.5" />}
                      </div>
                      <div>
                        <h2 className="font-bold text-slate-800 dark:text-white">{selected.officeName}</h2>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[10px] font-semibold text-indigo-500 uppercase tracking-wide">Department Code:</span>
                          <span className="text-xs font-bold font-mono text-indigo-700 bg-indigo-50 border border-indigo-200 rounded px-1.5 py-0.5">{selected.officeCode}</span>
                          <span className="text-[9px] text-slate-400 bg-slate-100 rounded px-1 py-0.5">🔒 Immutable</span>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons - Top Level */}
                    {!isEditing && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setShowReview(true)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-50 text-purple-600 hover:bg-purple-100 transition-colors border border-purple-200"
                        >
                          <Eye className="w-3 h-3" /> Review & Customize
                        </button>
                        <button
                          onClick={() => setIsEditing(true)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors border border-blue-200"
                        >
                          <Palette className="w-3 h-3" /> Edit Branding
                        </button>
                        <button
                          onClick={handleToggleStatus}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                            selected.status === 'Active'
                              ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          <Power className="w-3 h-3" />
                          {selected.status === 'Active' ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          onClick={handleDelete}
                          disabled={deleting}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      </div>
                    )}

                    {isEditing && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setIsEditing(false)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                        >
                          <X className="w-3 h-3" /> Cancel Edit
                        </button>
                        <button
                          onClick={handleSave}
                          disabled={saving}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-colors shadow-sm"
                          style={{ background: saving ? 'rgba(37,99,235,.6)' : '#2563eb' }}
                        >
                          <Save className="w-3 h-3" /> {saving ? 'Saving…' : 'Save Changes'}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Invitation Code */}
                  <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-2">
                    <div className="flex items-center gap-2 flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600">
                      <Key className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-sm font-mono font-semibold text-slate-700 dark:text-slate-200 flex-1">
                        {selected.invitationCode || '—'}
                      </span>
                      <button onClick={() => copyToClipboard(selected.invitationCode)} className="text-slate-400 hover:text-blue-500 transition-colors">
                        {copiedCode ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                    <button
                      onClick={handleRegenerateCode}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Regenerate
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1.5 ml-1">
                    Share this invitation code with your Manager and Employees so they can self‑register.
                  </p>

                  {/* Tabs */}
                  {isEditing && (
                  <div className="flex mt-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-700 p-1">
                    {[
                      { id: 'branding', label: 'Branding', icon: Palette },
                      { id: 'preview', label: 'Dashboard Preview', icon: Eye },
                    ].map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                          activeTab === tab.id ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
                        }`}
                      >
                        <tab.icon className="w-4 h-4" />
                        {tab.label}
                      </button>
                    ))}
                  </div>
                  )}

                  {/* Branding Panel */}
                  {isEditing && activeTab === 'branding' && (
                    <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Department Name */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Department Name</label>
                          <input
                            className="w-full border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            value={form.officeName || ''} onChange={e => setForm({ ...form, officeName: e.target.value })}
                          />
                        </div>
                        {/* Company Name */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Company Name</label>
                          <input
                            className="w-full border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            value={form.companyName || ''} onChange={e => setForm({ ...form, companyName: e.target.value })}
                          />
                        </div>
                        {/* Manager Name */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Manager Name</label>
                          <input
                            className="w-full border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            value={form.managerName || ''} onChange={e => setForm({ ...form, managerName: e.target.value })}
                          />
                        </div>
                        {/* Logo URL */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Logo URL</label>
                          <input
                            className="w-full border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            value={form.logo || ''} onChange={e => setForm({ ...form, logo: e.target.value })} placeholder="https://..."
                          />
                        </div>
                        {/* Primary Color */}
                        <div>
                          <label className="flex text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5  items-center gap-1">
                            <Palette className="w-3 h-3" /> Primary Color
                          </label>
                          <div className="flex items-center gap-3 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 bg-white dark:bg-slate-700">
                            <input type="color" value={form.primaryColor || '#2563eb'} onChange={e => setForm({ ...form, primaryColor: e.target.value })} className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent" />
                            <span className="text-sm font-mono text-slate-600 dark:text-slate-300">{form.primaryColor}</span>
                          </div>
                        </div>
                        {/* Secondary Color */}
                        <div>
                          <label className="flex text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5  items-center gap-1">
                            <Palette className="w-3 h-3" /> Secondary Color
                          </label>
                          <div className="flex items-center gap-3 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 bg-white dark:bg-slate-700">
                            <input type="color" value={form.secondaryColor || '#7c3aed'} onChange={e => setForm({ ...form, secondaryColor: e.target.value })} className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent" />
                            <span className="text-sm font-mono text-slate-600 dark:text-slate-300">{form.secondaryColor}</span>
                          </div>
                        </div>
                        {/* Third Color */}
                        <div>
                          <label className="flex text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 items-center gap-1">
                            <Palette className="w-3 h-3" /> Third Color
                          </label>
                          <div className="flex items-center gap-3 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 bg-white dark:bg-slate-700">
                            <input type="color" value={form.thirdColor || '#10b981'} onChange={e => setForm({ ...form, thirdColor: e.target.value })} className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent" />
                            <span className="text-sm font-mono text-slate-600 dark:text-slate-300">{form.thirdColor}</span>
                          </div>
                        </div>
                        {/* Fourth Color */}
                        <div>
                          <label className="flex text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 items-center gap-1">
                            <Palette className="w-3 h-3" /> Fourth Color
                          </label>
                          <div className="flex items-center gap-3 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 bg-white dark:bg-slate-700">
                            <input type="color" value={form.fourthColor || '#f59e0b'} onChange={e => setForm({ ...form, fourthColor: e.target.value })} className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent" />
                            <span className="text-sm font-mono text-slate-600 dark:text-slate-300">{form.fourthColor}</span>
                          </div>
                        </div>
                        {/* Department Email */}
                        <div>
                          <label className="flex text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 items-center gap-1">
                            <Mail className="w-3 h-3" /> Department Email
                          </label>
                          <input
                            type="email"
                            className="w-full border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="office@company.com"
                          />
                        </div>
                        {/* Department Phone */}
                        <div>
                          <label className="flex text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 items-center gap-1">
                            <Phone className="w-3 h-3" /> Department Phone
                          </label>
                          <input
                            type="tel"
                            className="w-full border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            value={form.phone || ''} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+1 (555) 000-0000"
                          />
                        </div>
                        {/* Address */}
                        <div className="sm:col-span-2">
                          <label className="flex text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 items-center gap-1">
                            <MapPin className="w-3 h-3" /> Address
                          </label>
                          <input
                            className="w-full border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            value={form.address || ''} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="123 Business Ave, City, State"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Dashboard Preview Panel */}
                  {isEditing && activeTab === 'preview' && (
                    <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="flex gap-1">
                          <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                          <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                        </div>
                        <span className="text-xs text-slate-400 font-medium">Manager Dashboard — {form.officeName || selected.officeName}</span>
                      </div>
                      <DashboardPreview office={previewOffice} />
                      <p className="text-[11px] text-slate-400 mt-3 text-center">
                        This is how the Manager Dashboard will look for this department. Changes to branding are reflected live after saving.
                      </p>
                    </div>
                  )}
                </div>{/* end Office Header card */}
              </>
            )}
          </div>{/* end Editor + Preview col */}
        </div>
      )}
    </div>
  );
};

export default OfficeWebsite;
