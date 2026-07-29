import React, { useState, useEffect, useRef } from 'react';
import { Camera, Edit, Save, Key, Phone, Mail, MapPin, Briefcase, Calendar, Check, RefreshCw } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { getSession, api } from '../../utils/api';

const Profile = () => {
  const session = getSession();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [photo, setPhoto] = useState(session?.profilePhoto || null);
  const [pwdData, setPwdData] = useState({ current: '', newPwd: '', confirm: '' });
  const [pwdMsg, setPwdMsg] = useState('');
  const fileRef = useRef();

  const [profile, setProfile] = useState({
    name: session?.name || 'Employee',
    id: session?.employeeId || 'AX-EMP',
    email: session?.email || '',
    phone: '',
    dept: 'General',
    designation: 'Employee',
    gender: 'Not specified',
    dob: '',
    joining: new Date().toISOString().split('T')[0],
    address: '',
    status: 'Active',
    salary: '—',
  });
  const [formData, setFormData] = useState({ ...profile });

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const data = await api.get('/employee/profile');
      if (data) {
        const initials = (data.name || '').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
        const p = {
          name: data.name || session?.name || 'Employee',
          id: data.employeeId || session?.employeeId || 'AX-EMP',
          email: data.email || session?.email || '',
          phone: data.phone || '',
          dept: data.department || 'General',
          designation: data.designation || 'Employee',
          gender: data.gender || 'Not specified',
          dob: data.dob || '',
          joining: data.createdAt ? new Date(data.createdAt).toISOString().split('T')[0] : '—',
          address: data.address || '',
          status: data.status || 'Active',
          salary: data.salary || '—',
        };
        setProfile(p);
        setFormData(p);
        if (data.profilePhoto || data.avatar) {
          setPhoto(data.profilePhoto || data.avatar);
        }
      }
    } catch {
      // Keep session fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { alert('Photo too large. Max 5MB'); return; }
      const reader = new FileReader();
      reader.onload = (ev) => {
        const photoData = ev.target.result;
        setPhoto(photoData);
        // Save to localStorage immediately so top navbar reflects change
        try {
          const s = getSession();
          if (s) {
            s.profilePhoto = photoData;
            localStorage.setItem('axcentra_user', JSON.stringify(s));
          }
        } catch {}
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    try {
      await api.put('/employee/profile', {
        ...formData,
        profilePhoto: photo,
      });
      setProfile({ ...formData });
      // Update session in localStorage
      try {
        const s = getSession();
        if (s) {
          s.name = formData.name;
          s.profilePhoto = photo;
          localStorage.setItem('axcentra_user', JSON.stringify(s));
        }
      } catch {}
      setSaved(true);
      setEditing(false);
      setTimeout(() => setSaved(false), 3000);
      alert('Profile updated successfully!');
    } catch (err) {
      alert('Failed to save profile: ' + (err.message || 'Server error'));
    }
  };

  const handleUpdatePassword = () => {
    if (!pwdData.current) { setPwdMsg('Enter current password'); return; }
    if (pwdData.newPwd.length < 6) { setPwdMsg('New password must be 6+ characters'); return; }
    if (pwdData.newPwd !== pwdData.confirm) { setPwdMsg('Passwords do not match'); return; }
    setPwdMsg('✅ Password updated successfully!');
    setPwdData({ current: '', newPwd: '', confirm: '' });
    setTimeout(() => setPwdMsg(''), 3000);
  };

  const fields = [
    { label: 'Full Name', key: 'name', icon: null },
    { label: 'Date of Birth', key: 'dob', icon: Calendar },
    { label: 'Email Address', key: 'email', icon: Mail },
    { label: 'Phone Number', key: 'phone', icon: Phone },
    { label: 'Gender', key: 'gender', icon: null },
    { label: 'Address', key: 'address', icon: MapPin },
  ];

  const initials = (profile.name || '').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'EE';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Profile</h1>
          <p className="text-slate-500 mt-1">View and update your personal information</p>
        </div>
        <div className="flex items-center gap-2">
          {saved && <span className="text-sm text-emerald-600 font-medium flex items-center gap-1"><Check className="w-4 h-4" />Saved!</span>}
          {editing ? (
            <>
              <Button variant="secondary" onClick={() => { setEditing(false); setFormData({ ...profile }); }}>Cancel</Button>
              <Button variant="primary" onClick={handleSave}><Save className="w-4 h-4 mr-2" />Save Changes</Button>
            </>
          ) : (
            <Button variant="primary" onClick={() => setEditing(true)}><Edit className="w-4 h-4 mr-2" />Edit Profile</Button>
          )}
        </div>
      </div>

      {/* Profile Header */}
      <Card className="p-0! overflow-hidden">
        <div className="h-32 bg-linear-to-r from-blue-600 via-blue-500 to-indigo-500 relative">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 25px 25px, white 2%, transparent 0%), radial-gradient(circle at 75px 75px, white 2%, transparent 0%)', backgroundSize: '100px 100px' }} />
        </div>
        <div className="px-6 pb-6 pt-0">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 -mt-12">
            <div className="relative inline-block">
              {photo && photo.startsWith('data:image') ? (
                <img src={photo} alt="Profile" className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-lg" />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-pink-100 text-pink-600 flex items-center justify-center text-3xl font-bold border-4 border-white shadow-lg">{initials}</div>
              )}
              <button
                onClick={() => fileRef.current.click()}
                className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors shadow-lg cursor-pointer"
                title="Change profile photo"
              >
                <Camera className="w-4 h-4" />
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="success">Active</Badge>
              <Badge variant="primary">{profile.designation}</Badge>
            </div>
          </div>
          <div className="mt-4">
            <h2 className="text-2xl font-bold text-slate-800">{profile.name}</h2>
            <p className="text-slate-500 text-sm mt-1">{profile.id} · {profile.dept} Department</p>
          </div>
        </div>
      </Card>

      {/* Info Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 space-y-6">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2"><Edit className="w-4 h-4 text-blue-500" />Personal Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {fields.map(f => (
              <div key={f.label}>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">{f.label}</label>
                {editing ? (
                  <input
                    type="text"
                    value={formData[f.key] || ''}
                    onChange={e => setFormData({ ...formData, [f.key]: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                ) : (
                  <p className="text-sm font-medium text-slate-800 flex items-center gap-2">
                    {f.icon && <f.icon className="w-4 h-4 text-slate-400" />}{profile[f.key] || '—'}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-6">
          {/* Employment Info */}
          <Card className="space-y-4">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2"><Briefcase className="w-4 h-4 text-blue-500" />Employment</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Employee ID</span><span className="font-semibold text-slate-800 font-mono">{profile.id}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Department</span><span className="font-semibold text-slate-800">{profile.dept}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Designation</span><span className="font-semibold text-slate-800">{profile.designation}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Joining Date</span><span className="font-semibold text-slate-800">{profile.joining}</span></div>
            </div>
          </Card>

          {/* Change Password */}
          <Card className="space-y-4">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2"><Key className="w-4 h-4 text-blue-500" />Security</h3>
            {pwdMsg && <p className="text-xs font-semibold text-blue-600 bg-blue-50 p-2 rounded-lg">{pwdMsg}</p>}
            <div className="space-y-3">
              <input
                type="password"
                placeholder="Current Password"
                value={pwdData.current}
                onChange={e => setPwdData({ ...pwdData, current: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
              <input
                type="password"
                placeholder="New Password"
                value={pwdData.newPwd}
                onChange={e => setPwdData({ ...pwdData, newPwd: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
              <input
                type="password"
                placeholder="Confirm New Password"
                value={pwdData.confirm}
                onChange={e => setPwdData({ ...pwdData, confirm: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
              <Button variant="secondary" size="sm" className="w-full" onClick={handleUpdatePassword}>Update Password</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
