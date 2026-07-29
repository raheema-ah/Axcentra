import React, { useState } from 'react';
import { Building2, Clock, Calendar, Lock, Bell, Palette, Save, Upload, Check } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const tabs = [
  { id: 'company', label: 'Company Profile', icon: Building2 },
  { id: 'timings', label: 'Office Timings', icon: Clock },
  { id: 'holidays', label: 'Holidays', icon: Calendar },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'security', label: 'Security', icon: Lock },
];

const initialHolidays = [
  { date: '2026-01-01', name: "New Year's Day", day: 'Thursday' },
  { date: '2026-01-26', name: 'Republic Day', day: 'Monday' },
  { date: '2026-04-14', name: 'Ambedkar Jayanti', day: 'Tuesday' },
  { date: '2026-08-15', name: 'Independence Day', day: 'Saturday' },
  { date: '2026-10-02', name: 'Gandhi Jayanti', day: 'Friday' },
  { date: '2026-10-24', name: 'Dussehra', day: 'Saturday' },
  { date: '2026-11-14', name: 'Diwali', day: 'Saturday' },
  { date: '2026-12-25', name: 'Christmas Day', day: 'Friday' },
];

const Settings = () => {
  const [activeTab, setActiveTab] = useState('company');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [holidayList, setHolidayList] = useState(initialHolidays);
  const [showAddHoliday, setShowAddHoliday] = useState(false);
  const [newHoliday, setNewHoliday] = useState({ date: '', name: '' });

  const triggerSave = (e) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleAddHoliday = (e) => {
    e.preventDefault();
    if (!newHoliday.date || !newHoliday.name) return;
    const dateObj = new Date(newHoliday.date);
    const dayStr = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
    const formatted = {
      date: newHoliday.date,
      name: newHoliday.name,
      day: dayStr
    };
    setHolidayList([...holidayList, formatted]);
    setNewHoliday({ date: '', name: '' });
    setShowAddHoliday(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'company':
        return (
          <form onSubmit={triggerSave} className="space-y-6">
            <h2 className="text-lg font-semibold text-slate-800">Company Profile</h2>
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-bold text-2xl shrink-0">AX</div>
              <div>
                <h3 className="font-medium text-slate-800">Company Logo</h3>
                <p className="text-sm text-slate-500 mt-1">Upload a PNG or JPG (max 2MB)</p>
                <Button type="button" variant="secondary" size="sm" className="mt-2"><Upload className="w-3.5 h-3.5 mr-1" />Change Logo</Button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                { label: 'Company Name', value: 'Axcentra Inc.' },
                { label: 'Industry', value: 'Technology' },
                { label: 'Company Email', value: 'info@axcentra.com' },
                { label: 'Phone Number', value: '+1 800-AXC-ENTR' },
                { label: 'Website', value: 'https://axcentra.com' },
                { label: 'Founded Year', value: '2015' },
              ].map(f => (
                <div key={f.label}>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">{f.label}</label>
                  <input type="text" defaultValue={f.value} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" required />
                </div>
              ))}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Headquarters Address</label>
                <textarea rows={2} defaultValue="123 Business Ave, Tech City, TC 10001, USA" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none" required />
              </div>
            </div>
            <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-2" />Save Changes</Button>
          </form>
        );

      case 'timings':
        return (
          <form onSubmit={triggerSave} className="space-y-6">
            <h2 className="text-lg font-semibold text-slate-800">Office Timings</h2>
            <div className="space-y-3">
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => (
                <div key={day} className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                  <span className="w-24 text-sm font-medium text-slate-700">{day}</span>
                  <div className="flex items-center gap-3 flex-1">
                    <input type="time" defaultValue="09:00" className="px-3 py-2 border border-slate-200 rounded-lg text-sm" />
                    <span className="text-slate-400 text-sm">to</span>
                    <input type="time" defaultValue="18:00" className="px-3 py-2 border border-slate-200 rounded-lg text-sm" />
                  </div>
                  <span className="text-sm text-emerald-600 font-medium">Working Day</span>
                </div>
              ))}
              {['Saturday', 'Sunday'].map(day => (
                <div key={day} className="flex items-center gap-4 p-4 bg-red-50 rounded-xl">
                  <span className="w-24 text-sm font-medium text-slate-700">{day}</span>
                  <span className="text-sm text-red-500 font-medium">Holiday / Off</span>
                </div>
              ))}
            </div>
            <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-2" />Save Timings</Button>
          </form>
        );

      case 'holidays':
        return (
          <div className="space-y-5">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-slate-800">Holiday Calendar 2026</h2>
              <Button type="button" variant="primary" size="sm" onClick={() => setShowAddHoliday(true)}><Calendar className="w-4 h-4 mr-1.5" />Add Holiday</Button>
            </div>

            {showAddHoliday && (
              <form onSubmit={handleAddHoliday} className="p-4 border border-slate-100 rounded-xl bg-slate-50 space-y-3">
                <h4 className="font-semibold text-slate-850 text-sm">Add Custom Holiday</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="date" value={newHoliday.date} onChange={e => setNewHoliday({ ...newHoliday, date: e.target.value })} className="px-3 py-2 border rounded-lg text-sm bg-white" required />
                  <input type="text" placeholder="Holiday name (e.g. New Year)" value={newHoliday.name} onChange={e => setNewHoliday({ ...newHoliday, name: e.target.value })} className="px-3 py-2 border rounded-lg text-sm bg-white" required />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="secondary" size="sm" onClick={() => setShowAddHoliday(false)}>Cancel</Button>
                  <Button type="submit" variant="primary" size="sm">Save Holiday</Button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {holidayList.map(h => (
                <div key={h.date} className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl hover:bg-blue-50 transition-colors group relative">
                  <div className="w-12 h-12 bg-blue-600 text-white rounded-xl flex flex-col items-center justify-center text-center shrink-0">
                    <span className="text-[10px] font-medium">{new Date(h.date).toLocaleString('default', { month: 'short' }).toUpperCase()}</span>
                    <span className="text-lg font-bold leading-tight">{new Date(h.date).getDate()}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-800 text-sm">{h.name}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{h.day}, {h.date}</p>
                  </div>
                  <button onClick={() => setHolidayList(holidayList.filter(item => item.date !== h.date))} className="absolute top-2 right-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity" title="Delete holiday">✕</button>
                </div>
              ))}
            </div>
          </div>
        );

      case 'security':
        return (
          <form onSubmit={triggerSave} className="space-y-6">
            <h2 className="text-lg font-semibold text-slate-800">Security Settings</h2>
            <div className="space-y-5 max-w-md">
              {[
                { label: 'Current Password', placeholder: 'Enter current password' },
                { label: 'New Password', placeholder: 'Enter new password' },
                { label: 'Confirm New Password', placeholder: 'Confirm new password' },
              ].map(f => (
                <div key={f.label}>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">{f.label}</label>
                  <input type="password" placeholder={f.placeholder} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" required />
                </div>
              ))}
              <Button type="submit" variant="primary"><Lock className="w-4 h-4 mr-2" />Update Password</Button>
            </div>
            <div className="pt-4 border-t border-slate-100 space-y-3 max-w-md">
              <h3 className="font-medium text-slate-800">Two-Factor Authentication</h3>
              <p className="text-sm text-slate-500">Add an extra layer of security to your account.</p>
              <Button type="button" variant="secondary">Enable 2FA</Button>
            </div>
          </form>
        );

      default:
        return (
          <form onSubmit={triggerSave} className="space-y-6">
            <h2 className="text-lg font-semibold text-slate-800 capitalize">{activeTab} Settings</h2>
            <p className="text-sm text-slate-500">Configure parameters for {activeTab}.</p>
            <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-2" />Save Changes</Button>
          </form>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Settings</h1>
          <p className="text-slate-500 mt-1">Manage your company preferences and configurations</p>
        </div>
        {saveSuccess && (
          <div className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 text-emerald-700 border border-emerald-250 rounded-xl text-sm font-semibold animate-pulse shadow-sm">
            <Check className="w-4 h-4" /> Settings updated successfully!
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Nav */}
        <nav className="lg:w-56 shrink-0">
          <div className="bg-white rounded-2xl border border-slate-100 p-2 space-y-1 shadow-sm">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                <tab.icon className="w-4 h-4 shrink-0" />{tab.label}
              </button>
            ))}
          </div>
        </nav>
        {/* Content */}
        <Card className="flex-1 min-h-100 bg-white">{renderContent()}</Card>
      </div>
    </div>
  );
};

export default Settings;
