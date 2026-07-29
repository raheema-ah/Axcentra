import React, { useState, useEffect } from 'react';
import { Shield, Bell, Database, Globe, Loader2 } from 'lucide-react';
import { api } from '../../utils/api';

const AdminSettings = () => {
  const [settings, setSettings] = useState({
    allowManagerRegistration: true,
    requireApproval: true,
    emailNotifications: true,
    systemMaintenance: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await api.get('/admin/settings');
        setSettings(data);
      } catch (err) {
        console.error('Failed to load settings', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const toggle = async (key) => {
    const updatedValue = !settings[key];
    setSettings(prev => ({ ...prev, [key]: updatedValue }));
    setSaving(true);
    try {
      await api.put('/admin/settings', { ...settings, [key]: updatedValue });
    } catch (err) {
      alert('Failed to update settings: ' + err.message);
      setSettings(prev => ({ ...prev, [key]: !updatedValue }));
    } finally {
      setSaving(false);
    }
  };

  const sections = [
    {
      icon: Shield,
      title: 'Security & Access',
      items: [
        { key: 'allowManagerRegistration', label: 'Allow Manager Self-Registration', desc: 'Managers can submit registration requests from the login page.' },
        { key: 'requireApproval', label: 'Require Admin Approval', desc: 'Manager accounts must be approved before they can log in.' },
      ],
    },
    {
      icon: Bell,
      title: 'Notifications',
      items: [
        { key: 'emailNotifications', label: 'Email Notifications', desc: 'Send email alerts for new office requests and system events.' },
      ],
    },
    {
      icon: Database,
      title: 'System',
      items: [
        { key: 'systemMaintenance', label: 'Maintenance Mode', desc: 'Temporarily disable access for non-admin users.' },
      ],
    },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-100 gap-2">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-slate-500 text-sm">Loading system settings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Settings</h1>
          <p className="text-slate-500 text-sm mt-1">Configure system-wide settings for the AXCENTRA platform.</p>
        </div>
        {saving && (
          <span className="flex items-center gap-1.5 text-xs text-blue-600 font-medium bg-blue-50 px-2.5 py-1 rounded-full animate-pulse">
            <Loader2 className="w-3 h-3 animate-spin" /> Saving...
          </span>
        )}
      </div>

      {sections.map(section => (
        <div key={section.title} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <section.icon className="w-4 h-4 text-blue-600" />
            </div>
            <h3 className="font-semibold text-slate-800">{section.title}</h3>
          </div>
          <div className="divide-y divide-slate-50">
            {section.items.map(item => (
              <div key={item.key} className="px-5 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-800">{item.label}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                </div>
                <button
                  onClick={() => toggle(item.key)}
                  className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${settings[item.key] ? 'bg-blue-600' : 'bg-slate-200'}`}
                >
                  <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${settings[item.key] ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="bg-linear-to-r from-blue-600 to-purple-700 rounded-2xl p-5 text-white">
        <div className="flex items-center gap-3 mb-2">
          <Globe className="w-5 h-5" />
          <h3 className="font-semibold">Platform Version</h3>
        </div>
        <p className="text-blue-100 text-sm">AXCENTRA Employee Management System v1.0.0</p>
        <p className="text-blue-200 text-xs mt-1">React + Node.js + Express + MongoDB</p>
      </div>
    </div>
  );
};

export default AdminSettings;
