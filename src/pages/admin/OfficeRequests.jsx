import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2, XCircle, Clock, Building2, User, Phone, Mail, MapPin,
  Palette, Upload, X, Hash, RefreshCw, ChevronDown, ChevronUp, Image, Eye,
  Key, Globe, Check, Save, Loader2
} from 'lucide-react';
import { api } from '../../utils/api';

const statusBadge = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700'
};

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

              {/* Text Fields */}
              <div className="space-y-3">
                {[
                  { key: 'officeName', label: 'Department Name *', type: 'text', icon: Building2 },
                  { key: 'companyName', label: 'Company Name *', type: 'text', icon: Building2 },
                  { key: 'managerName', label: 'Manager Name', type: 'text', icon: User },
                  { key: 'email', label: 'Department Email', type: 'email', icon: Mail },
                  { key: 'phone', label: 'Department Phone', type: 'text', icon: Phone },
                  { key: 'address', label: 'Address', type: 'text', icon: MapPin },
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

              {/* Colors */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-2">Branding Colors</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'primaryColor', label: 'Primary Color', def: '#2563eb' },
                    { key: 'secondaryColor', label: 'Secondary Color', def: '#7c3aed' },
                    { key: 'thirdColor', label: 'Third Color', def: '#10b981' },
                    { key: 'fourthColor', label: 'Fourth Color', def: '#f59e0b' },
                  ].map(({ key, label, def }) => (
                    <div key={key} className="border border-slate-200 rounded-lg p-1.5 flex items-center gap-1.5 bg-slate-50">
                      <input
                        type="color"
                        value={office[key] || def}
                        onChange={e => handleFieldChange(key, e.target.value)}
                        className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-[8px] text-slate-400 font-semibold uppercase truncate">{label.split(' ')[0]}</p>
                        <p className="text-[9px] font-mono text-slate-600 truncate">{office[key] || def}</p>
                      </div>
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
                <div className="rounded-xl p-3 flex items-center gap-3 border" style={{ background: `${pc}12`, borderColor: `${pc}30` }}>
                  {office.logo ? (
                    <img src={office.logo} alt="logo" className="w-9 h-9 rounded-lg object-cover" />
                  ) : (
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: pc }}><Building2 className="w-4 h-4 text-white" /></div>
                  )}
                  <div className="flex-1">
                    <p className="text-xs font-bold text-slate-800">{office.officeName}</p>
                    <p className="text-[9px] text-slate-500">{office.companyName} · {office.officeCode || 'DRAFT'}</p>
                  </div>
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-white font-bold text-[8px]" style={{ background: pc }}>
                    {mgrInitials}
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-[10px] font-medium text-slate-700">{office.managerName}</p>
                    <p className="text-[8px] text-slate-400">Manager</p>
                  </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: 'Total Employees', value: '24', trend: '+5%', color: pc },
                    { label: 'Present Today', value: '21', trend: '+2%', color: sc },
                    { label: 'Pending Leaves', value: '3', trend: '', color: tc },
                    { label: 'Active Projects', value: '7', trend: '+1%', color: fc },
                  ].map(s => (
                    <div key={s.label} className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                      <div className="flex justify-between items-start mb-2">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${s.color}15` }}>
                          <div className="w-3.5 h-3.5 rounded" style={{ background: `${s.color}40` }} />
                        </div>
                        {s.trend && <span className="text-[8px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">{s.trend}</span>}
                      </div>
                      <p className="text-lg font-bold text-slate-800">{s.value}</p>
                      <p className="text-[9px] text-slate-500 mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-2 gap-2">
                  {/* Revenue Chart Mock */}
                  <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                    <p className="text-[10px] font-bold text-slate-700 mb-1">Revenue Overview</p>
                    <p className="text-[8px] text-slate-400 mb-2">Monthly revenue trend</p>
                    <div className="h-24 flex items-end gap-1 px-1">
                      {[40, 30, 55, 45, 65, 50, 70].map((h, i) => (
                        <div key={i} className="flex-1 rounded-t" style={{ height: `${h}%`, background: `linear-gradient(to top, ${pc}, ${pc}90)`, opacity: 0.7 + (i * 0.04) }} />
                      ))}
                    </div>
                    <div className="flex justify-between mt-1.5 px-1">
                      {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'].map(m => (
                        <span key={m} className="text-[7px] text-slate-400">{m}</span>
                      ))}
                    </div>
                  </div>
                  {/* Attendance Chart Mock */}
                  <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                    <p className="text-[10px] font-bold text-slate-700 mb-1">Weekly Attendance</p>
                    <p className="text-[8px] text-slate-400 mb-2">Present vs Absent</p>
                    <div className="h-24 flex items-end gap-1.5 px-1">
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
                    <div className="flex justify-between mt-1.5 px-1">
                      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(d => (
                        <span key={d} className="text-[7px] text-slate-400">{d}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Activities & Leaves Row */}
                <div className="grid grid-cols-2 gap-2">
                  {/* Recent Activities */}
                  <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-[10px] font-bold text-slate-700">Recent Activities</p>
                      <span className="text-[8px] text-blue-500 font-medium">View All</span>
                    </div>
                    {[
                      { name: 'Sarah Johnson', dept: 'Marketing', action: 'Check-in', status: 'Present', color: 'bg-emerald-100 text-emerald-700' },
                      { name: 'Michael Chen', dept: 'Engineering', action: 'Profile Update', status: 'Pending', color: 'bg-amber-100 text-amber-700' },
                      { name: 'Elena Rodriguez', dept: 'HR', action: 'Leave Request', status: 'Pending', color: 'bg-amber-100 text-amber-700' },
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
                  {/* Leave Requests */}
                  <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-[10px] font-bold text-slate-700">Leave Requests</p>
                      <span className="text-[8px] text-slate-400 font-medium">2 pending</span>
                    </div>
                    {[
                      { name: 'Alex Wong', type: 'Sick Leave', dur: '2 Days', reason: 'Fever and body ache' },
                      { name: 'Priya Patel', type: 'Casual Leave', dur: '1 Day', reason: 'Personal work' },
                    ].map((r, i) => (
                      <div key={i} className="py-1.5 border-t border-slate-50 flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center font-bold text-[7px]">
                            {r.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <p className="text-[9px] font-semibold text-slate-700">{r.name}</p>
                            <p className="text-[7px] font-medium" style={{ color: pc }}>{r.type} · {r.dur}</p>
                            <p className="text-[7px] text-slate-400">{r.reason}</p>
                          </div>
                        </div>
                        <div className="flex gap-1 shrink-0 mt-0.5">
                          <div className="w-4 h-4 rounded bg-emerald-50 flex items-center justify-center"><Check className="w-2.5 h-2.5 text-emerald-500" /></div>
                          <div className="w-4 h-4 rounded bg-red-50 flex items-center justify-center"><X className="w-2.5 h-2.5 text-red-500" /></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Branding Colors Strip */}
                <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
                  <p className="text-[10px] font-bold text-slate-700 mb-2">Branding Colors</p>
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

// ─── Inline Office Creation Form (embedded inside the request card) ────────────
const InlineOfficeForm = ({ req, onSuccess, onCancel }) => {
  const [form, setForm] = useState({
    officeName: req.officeName || '',
    companyName: req.companyName || '',
    managerName: req.fullName || '',
    address: req.address || '',
    email: req.email || '',
    phone: req.phone || '',
    primaryColor: '#2563eb',
    secondaryColor: '#7c3aed',
    thirdColor: '#10b981',
    fourthColor: '#f59e0b',
    logo: '',
    officeCode: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [logoPreview, setLogoPreview] = useState('');
  const [showReview, setShowReview] = useState(false);
  const fileRef = useRef();

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));


  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUri = ev.target.result;
      set('logo', dataUri);
      setLogoPreview(dataUri);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!form.officeName.trim()) { alert('Department Name is required.'); return; }
    if (!form.companyName.trim()) { alert('Company Name is required.'); return; }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        themeColor: form.primaryColor,
      };
      const res = await api.post(`/admin/office-requests/${req._id}/approve`, payload);
      onSuccess(res);
    } catch (err) {
      alert(err.message || 'Failed to create office. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fields = [
    { key: 'officeName', label: 'Department Name *', icon: Building2, placeholder: 'e.g. Axcentra HQ' },
    { key: 'companyName', label: 'Company Name *', icon: Building2, placeholder: 'e.g. Axcentra Corp' },
    { key: 'managerName', label: 'Manager Name', icon: User, placeholder: 'Full name' },
    { key: 'address', label: 'Address', icon: MapPin, placeholder: 'Street, City, Country' },
    { key: 'email', label: 'Department Email', icon: Mail, placeholder: 'department@company.com' },
    { key: 'phone', label: 'Department Phone', icon: Phone, placeholder: '+91 9800000000' },
  ];

  const colorFields = [
    { key: 'primaryColor', label: 'Primary Color', default: '#2563eb' },
    { key: 'secondaryColor', label: 'Secondary Color', default: '#7c3aed' },
    { key: 'thirdColor', label: 'Third Color', default: '#10b981' },
    { key: 'fourthColor', label: 'Fourth Color', default: '#f59e0b' },
  ];

  return (
    <>
      {showReview && (
        <ReviewOfficeModal
          office={{ ...form, logo: logoPreview || form.logo, officeName: form.officeName, companyName: form.companyName }}
          onChange={setForm}
          onClose={() => setShowReview(false)}
        />
      )}
      <div className="mt-4 border-t border-slate-100 pt-4 space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Create Department Details</p>
          <button
            type="button"
            onClick={() => setShowReview(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-semibold transition-colors border border-blue-200"
          >
            <Eye className="w-3.5 h-3.5" /> Review Department
          </button>
        </div>

        {/* Logo Upload */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Department Logo</label>
          <div className="flex items-center gap-3">
            {logoPreview ? (
              <img src={logoPreview} alt="logo" className="w-12 h-12 rounded-xl object-cover border border-slate-200" />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
                <Image className="w-5 h-5 text-slate-400" />
              </div>
            )}
            <button
              type="button"
              onClick={() => fileRef.current.click()}
              className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              <Upload className="w-3.5 h-3.5" /> Upload Logo
            </button>
            {logoPreview && (
              <button
                type="button"
                onClick={() => { set('logo', ''); setLogoPreview(''); fileRef.current.value = ''; }}
                className="text-xs text-red-500 hover:text-red-700"
              >
                Remove
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
          </div>
        </div>

        {/* Generated Office Code Banner - read only, auto-assigned on creation */}
        <div className="flex items-center gap-3 bg-linear-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-xl px-4 py-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
            <Hash className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-[10px] font-semibold text-indigo-500 uppercase tracking-wide">Department Code</p>
            <p className="text-sm font-bold text-indigo-700 font-mono">Random unique ID — generated on creation</p>
            <p className="text-[10px] text-indigo-400">e.g. AX-K7M2P9QR · Cannot be guessed or predicted</p>
          </div>
          <div className="text-[10px] text-indigo-400 bg-white border border-indigo-200 rounded-lg px-2 py-1 whitespace-nowrap">
            🔒 Unique & Immutable
          </div>
        </div>

        {/* Text Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {fields.map(({ key, label, icon: Icon, placeholder }) => (
            <div key={key}>
              <label className="block text-xs font-medium text-slate-700 mb-1">{label}</label>
              <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2">
                <Icon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <input
                  className="flex-1 text-sm text-slate-700 outline-none bg-transparent"
                  value={form[key] || ''}
                  onChange={e => set(key, e.target.value)}
                  placeholder={placeholder}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Colors — 4 pickers in 2x2 grid */}
        <div className="grid grid-cols-2 gap-3">
          {colorFields.map(({ key, label, default: def }) => (
            <div key={key}>
              <label className="block text-xs font-medium text-slate-700 mb-1">{label}</label>
              <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2">
                <Palette className="w-3.5 h-3.5 text-slate-400" />
                <input
                  type="color"
                  value={form[key] || def}
                  onChange={e => set(key, e.target.value)}
                  className="w-7 h-7 rounded border-0 cursor-pointer"
                />
                <span className="text-xs text-slate-600 font-mono">{form[key]}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Info Note */}
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-700">
          <strong>Approval will:</strong> Create the department, generate a unique Department Code, activate the manager's account, and send an invitation code.
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2 shadow-md cursor-pointer"
          >
            {submitting ? (
              <><RefreshCw className="w-4 h-4 animate-spin" />Creating...</>
            ) : (
              <><CheckCircle2 className="w-4 h-4" />Create Department</>
            )}
          </button>
        </div>
      </div>
    </>
  );
};

// ─── Office Created Success Modal ──────────────────────────────────────────────
const OfficeCreatedModal = ({ data, onClose }) => {
  const [copiedCode, setCopiedCode] = React.useState(false);
  const [copiedInvite, setCopiedInvite] = React.useState(false);

  const copy = (text, which) => {
    navigator.clipboard.writeText(text);
    if (which === 'code') { setCopiedCode(true); setTimeout(() => setCopiedCode(false), 2000); }
    if (which === 'invite') { setCopiedInvite(true); setTimeout(() => setCopiedInvite(false), 2000); }
  };

  return (
    <div className="fixed inset-0 z-300 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.65)' }}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-linear-to-br from-emerald-500 to-teal-600 px-6 py-8 text-center relative">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-9 h-9 text-white" />
          </div>
          <h2 className="text-xl font-bold text-white">Department Created!</h2>
          <p className="text-emerald-100 text-sm mt-1">{data.officeName} is now active</p>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-6 space-y-4">
          <p className="text-sm text-slate-500 text-center">Share the codes below with the Manager to access the office.</p>

          {/* Office Code */}
          <div className="border-2 border-indigo-200 bg-indigo-50 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
                <Hash className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider">Department Code</p>
                <p className="text-[10px] text-indigo-400">Manager uses this to login & access the department</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white border border-indigo-200 rounded-xl px-4 py-3">
              <span className="flex-1 text-lg font-bold font-mono text-indigo-700 tracking-widest">{data.officeCode}</span>
              <button
                onClick={() => copy(data.officeCode, 'code')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  copiedCode ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-100 hover:bg-indigo-200 text-indigo-600'
                }`}
              >
                {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
                {copiedCode ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Invitation Code */}
          <div className="border border-slate-200 bg-slate-50 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-slate-500 flex items-center justify-center">
                <Key className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Invitation Code</p>
                <p className="text-[10px] text-slate-400">Employees use this to self-register</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3">
              <span className="flex-1 text-base font-bold font-mono text-slate-700 tracking-widest">{data.invitationCode || '—'}</span>
              <button
                onClick={() => copy(data.invitationCode, 'invite')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  copiedInvite ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {copiedInvite ? <Check className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
                {copiedInvite ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-700">
            <strong>⚠️ Important:</strong> Save these codes now. Share the <strong>Department Code</strong> with the Manager so they can log in to the department system.
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

const OfficeRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [viewDetailsReq, setViewDetailsReq] = useState(null);
  const [toast, setToast] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [createdOffice, setCreatedOffice] = useState(null); // success modal data

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const data = await api.get('/admin/office-requests');
      setRequests(data);
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRequests(); }, []);

  const handleApproveSuccess = (res) => {
    setCreatedOffice(res); // open the Office Created modal
    setExpandedId(null);
    fetchRequests();
  };

  const handleReject = async (id) => {
    if (!window.confirm('Reject this request?')) return;
    try {
      await api.post(`/admin/office-requests/${id}/reject`, {});
      showToast('Request rejected');
      fetchRequests();
    } catch (err) {
      showToast(err.message || 'Failed to reject', 'error');
    }
  };

  const handleReviewProcessed = async (req) => {
    try {
      const office = await api.get(`/admin/office-requests/${req._id}/office`);
      setReviewTarget(office);
    } catch (err) {
      console.error(err);
      setReviewTarget({
        officeName: req.departmentName || req.officeName,
        companyName: req.companyName,
        managerName: req.fullName,
        email: req.email,
        phone: req.phone,
        address: req.address,
        officeCode: 'OFF-AX-DRAFT',
      });
    }
  };

  const handleSaveProcessedOffice = async () => {
    try {
      const payload = {
        officeName: reviewTarget.officeName,
        companyName: reviewTarget.companyName,
        managerName: reviewTarget.managerName,
        address: reviewTarget.address,
        email: reviewTarget.email,
        phone: reviewTarget.phone,
        primaryColor: reviewTarget.primaryColor,
        secondaryColor: reviewTarget.secondaryColor,
        thirdColor: reviewTarget.thirdColor,
        fourthColor: reviewTarget.fourthColor,
        logo: reviewTarget.logo,
      };
      await api.put(`/admin/offices/${reviewTarget.officeCode}`, payload);
      showToast('Office updated successfully!');
      fetchRequests();
      setReviewTarget(null);
    } catch (err) {
      alert(err.message || 'Failed to update office.');
    }
  };

  const pending = requests.filter(r => (r.status || '').toLowerCase() === 'pending');
  const processed = requests.filter(r => (r.status || '').toLowerCase() !== 'pending');

  return (
    <div className="space-y-6">
      {/* Office Created Success Modal */}
      {createdOffice && (
        <OfficeCreatedModal
          data={createdOffice}
          onClose={() => setCreatedOffice(null)}
        />
      )}

      {/* Review Office Modal */}
      {reviewTarget && (
        <ReviewOfficeModal
          office={reviewTarget}
          onChange={setReviewTarget}
          onSave={handleSaveProcessedOffice}
          onClose={() => setReviewTarget(null)}
        />
      )}

      {/* Complete View Details Modal */}
      {viewDetailsReq && (
        <div className="fixed inset-0 z-200 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-6 space-y-6 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                {viewDetailsReq.logo ? (
                  <img src={viewDetailsReq.logo} alt="Department Logo" className="w-12 h-12 rounded-xl object-cover border" />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-lg">
                    <Building2 className="w-6 h-6" />
                  </div>
                )}
                <div>
                  <h2 className="text-lg font-bold text-slate-800">{viewDetailsReq.departmentName || viewDetailsReq.officeName || 'Department'}</h2>
                  <p className="text-xs text-slate-500">{viewDetailsReq.departmentType || viewDetailsReq.officeType || 'Department Type'}</p>
                </div>
              </div>
              <button onClick={() => setViewDetailsReq(null)} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 font-bold">✕</button>
            </div>

            <div className="space-y-4 text-xs text-slate-700">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Status</span>
                  <span className={`inline-block mt-1 text-xs px-2.5 py-0.5 rounded-full font-bold uppercase ${statusBadge[(viewDetailsReq.status || 'pending').toLowerCase()] || 'bg-amber-100 text-amber-700'}`}>
                    {viewDetailsReq.status || 'Pending'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Registration Date</span>
                  <span className="font-bold text-slate-800 mt-1 block">
                    {new Date(viewDetailsReq.registrationDate || viewDetailsReq.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
                <h3 className="font-bold text-blue-600 uppercase text-[10px] tracking-wider">Manager Details</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block">Full Name</span>
                    <span className="font-bold text-slate-800">{viewDetailsReq.fullName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block">Official Email</span>
                    <span className="font-semibold text-slate-800">{viewDetailsReq.email}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block">Mobile Number</span>
                    <span className="font-semibold text-slate-800">{viewDetailsReq.phone}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block">Approval Date</span>
                    <span className="font-semibold text-slate-800">{viewDetailsReq.approvalDate ? new Date(viewDetailsReq.approvalDate).toLocaleDateString() : 'None'}</span>
                  </div>
                </div>
              </div>

              {viewDetailsReq.photo && (
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Profile Photo</span>
                  <img src={viewDetailsReq.photo} alt="Manager Profile" className="w-20 h-20 rounded-xl object-cover border" />
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4 flex justify-end gap-3">
              <button
                onClick={() => setViewDetailsReq(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 text-white font-semibold text-xs"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-100 px-5 py-3 rounded-xl text-white text-sm font-medium shadow-xl transition-all max-w-sm ${toast.type === 'error' ? 'bg-red-500' : 'bg-emerald-500'}`}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Department Requests</h1>
        <p className="text-slate-500 text-sm mt-1">Review and approve manager registration requests to create new departments.</p>
      </div>

      {/* Summary Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { label: 'Pending Requests', count: pending.length, color: 'bg-amber-100 text-amber-700' },
          { label: 'Approved Requests', count: processed.filter(r => (r.status || '').toLowerCase() === 'approved').length, color: 'bg-emerald-100 text-emerald-700' },
          { label: 'Rejected Requests', count: processed.filter(r => (r.status || '').toLowerCase() === 'rejected').length, color: 'bg-red-100 text-red-700' },
        ].map(s => (
          <div key={s.label} className="bg-white dark:bg-slate-800 rounded-2xl p-3.5 shadow-xs border border-slate-100 dark:border-slate-700 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{s.label}</span>
            <span className={`text-sm font-extrabold px-3 py-1 rounded-full whitespace-nowrap shrink-0 ${s.color}`}>{s.count}</span>
          </div>
        ))}
      </div>

      {/* Pending Requests List */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {pending.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-slate-800 mb-3">Pending Requests ({pending.length})</h2>
              <div className="space-y-4">
                {pending.map((req) => {
                  const isExpanded = expandedId === req._id;
                  const logoUrl = req.logo;
                  const deptName = req.departmentName || req.officeName || 'Department';
                  const deptType = req.departmentType || req.officeType || 'Other';

                  return (
                    <div
                      key={req._id}
                      className={`bg-white rounded-2xl shadow-sm border transition-all ${isExpanded ? 'border-emerald-200 shadow-md' : 'border-amber-100'}`}
                    >
                      {/* Request Card */}
                      <div className="p-5">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            {logoUrl ? (
                              <img src={logoUrl} alt="Logo" className="w-12 h-12 rounded-xl object-cover border" />
                            ) : (
                              <div className="w-12 h-12 rounded-xl bg-linear-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                                {req.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-slate-800 text-base">{deptName}</p>
                              <p className="text-xs text-blue-600 font-semibold">{deptType}</p>
                              <p className="text-xs text-slate-500 mt-0.5">Manager: {req.fullName} ({req.email})</p>
                            </div>
                          </div>
                          <span className={`text-xs px-3 py-1 rounded-full font-bold uppercase ${statusBadge[(req.status || 'pending').toLowerCase()] || 'bg-amber-100 text-amber-700'}`}>
                            {req.status || 'Pending'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 mb-4 bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs">
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold uppercase block">Mobile Number</span>
                            <span className="font-semibold text-slate-700">{req.phone || 'N/A'}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold uppercase block">Registration Date</span>
                            <span className="font-semibold text-slate-700">{new Date(req.registrationDate || req.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold uppercase block">Official Email</span>
                            <span className="font-semibold text-slate-700 truncate block">{req.email}</span>
                          </div>
                        </div>

                        {/* Four Actions: View Details, Review Department, Approve, Reject */}
                        {!isExpanded && (
                          <div className="flex flex-wrap items-center gap-3">
                            <button
                              onClick={() => setViewDetailsReq(req)}
                              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" /> View Details
                            </button>
                            <button
                              onClick={() => handleReviewProcessed(req)}
                              className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-xl transition-colors border border-blue-200 inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" /> Review Department
                            </button>
                            <button
                              onClick={() => setExpandedId(req._id)}
                              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                            </button>
                            <button
                              onClick={() => handleReject(req._id)}
                              className="px-5 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold rounded-xl transition-colors border border-red-200 inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Reject
                            </button>
                          </div>
                        )}

                        {isExpanded && (
                          <div className="flex items-center gap-2 text-xs text-emerald-600 font-semibold">
                            <ChevronUp className="w-4 h-4" /> Department creation form is open below
                          </div>
                        )}
                      </div>

                      {/* Inline Office Creation Form */}
                      {isExpanded && (
                        <div className="px-5 pb-5">
                          <InlineOfficeForm
                            req={req}
                            onSuccess={handleApproveSuccess}
                            onCancel={() => setExpandedId(null)}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Processed Requests Table */}
          {processed.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-slate-800 mb-3">Processed Requests</h2>
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase">Department</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase">Manager</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Email</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase font-mono">Status</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {processed.map(req => (
                      <tr key={req._id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-3 text-sm font-medium text-slate-800">{req.departmentName || req.officeName || 'Department'}</td>
                        <td className="px-5 py-3 text-sm font-medium text-slate-800">{req.fullName}</td>
                        <td className="px-5 py-3 text-sm text-slate-500 hidden md:table-cell">{req.email}</td>
                        <td className="px-5 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBadge[(req.status || 'pending').toLowerCase()] || 'bg-slate-100 text-slate-600'}`}>
                            {req.status}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setViewDetailsReq(req)}
                              className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-semibold transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" /> View Details
                            </button>
                            <button
                              onClick={() => handleReviewProcessed(req)}
                              className="flex items-center gap-1 text-xs px-3 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg transition-colors border border-blue-200 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" /> Review Department
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default OfficeRequests;
