import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../utils/api.js';
import { Upload, ArrowLeft, CheckCircle } from 'lucide-react';
import Toast from '../components/Toast.jsx';

const EmployeeRegister = () => {
  const navigate = useNavigate();
  const [toast, setToast] = useState(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // List of active offices
  const [offices, setOffices] = useState([]);

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    gender: 'Male',
    dob: '',
    address: '',
    qualification: '',
    experience: '',
    department: '',
    designation: '',
    officeId: '' // selected office ObjectId
  });

  // Base64 files
  const [photo, setPhoto] = useState('');
  const [resume, setResume] = useState('');
  const [idProof, setIdProof] = useState('');

  // Fetch offices list on mount
  useEffect(() => {
    const fetchOffices = async () => {
      try {
        const data = await api.get('/auth/offices');
        setOffices(data);
        if (data.length > 0) {
          setFormData(prev => ({ ...prev, officeId: data[0]._id }));
        }
      } catch (err) {
        console.error('Error fetching offices:', err.message);
      }
    };
    fetchOffices();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e, setFileState) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setToast({ message: 'File size should not exceed 2MB.', type: 'error' });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFileState(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { password, confirmPassword } = formData;
    if (password !== confirmPassword) {
      setToast({ message: 'Passwords do not match.', type: 'error' });
      return;
    }

    const requiredFields = ['name', 'email', 'phone', 'password', 'gender', 'dob', 'address', 'officeId'];
    for (const key of requiredFields) {
      if (!formData[key] || !String(formData[key]).trim()) {
        setToast({ message: `Please fill in all required fields (missing: ${key}).`, type: 'error' });
        return;
      }
    }

    if (!formData.officeId) {
      setToast({ message: 'Please select a Department.', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const { confirmPassword: _skip, ...payload } = formData;
      const selectedOfficeObj = offices.find(o => o._id === formData.officeId);
      await api.post('/auth/register/employee', {
        ...payload,
        department: selectedOfficeObj?.officeName || formData.department || 'General',
        photo,
        resume,
        idProof
      });
      setSuccess(true);
    } catch (err) {
      setToast({ message: err.message || 'Registration failed.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-xl max-w-md w-full border border-slate-100 text-center flex flex-col items-center justify-center gap-4 animate-in zoom-in-95 duration-200">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
            <CheckCircle className="w-10 h-10" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-800">Registration Submitted</h2>
          <p className="text-sm text-slate-500 font-medium leading-relaxed">
            Registration submitted successfully. Waiting for Manager approval. Your Manager will review your details and approve your account.
          </p>
          <button
            onClick={() => navigate('/login')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-sm transition-all shadow-md shadow-blue-500/10 mt-2"
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-4xl mx-auto">
        <Link to="/login" className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Login
        </Link>

        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 md:p-10 animate-in fade-in duration-300">
          <div className="border-b border-slate-100 pb-6 mb-8">
            <h1 className="text-2xl font-extrabold text-slate-800">Employee Registration</h1>
            <p className="text-xs text-slate-400 font-semibold mt-1">Submit your details to register as an employee in your department.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Select Department */}
            <div>
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-4">Department Selection</h3>
              <div className="grid grid-cols-1 gap-5">
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-2">Select Department *</label>
                  <select
                    name="officeId"
                    value={formData.officeId}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-xs outline-none focus:border-blue-600 font-semibold text-slate-750"
                    required
                  >
                    <option value="">Select Department</option>
                    {offices.map((office) => (
                      <option key={office._id} value={office._id}>
                        {office.officeName} ({office.companyName})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Personal Information */}
            <div>
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-4">Personal Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-2">Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter Full Name"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-xs outline-none focus:border-blue-600 font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-2">Official Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@company.com"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-xs outline-none focus:border-blue-600 font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-2">Mobile Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Mobile Number"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-xs outline-none focus:border-blue-600 font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-2">Gender *</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-xs outline-none focus:border-blue-600 font-semibold text-slate-700"
                    required
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-2">Date of Birth *</label>
                  <input
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-xs outline-none focus:border-blue-600 font-semibold text-slate-700"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-2">Profile Photo (Optional)</label>
                  <div className="flex items-center gap-3">
                    <label className="flex-1 flex items-center justify-center gap-2 border border-dashed border-slate-300 hover:border-blue-500 rounded-xl py-2.5 px-4 cursor-pointer text-xs font-bold text-slate-500 hover:text-blue-600 transition-colors">
                      <Upload className="w-4 h-4" />
                      Select Photo
                      <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setPhoto)} className="hidden" />
                    </label>
                    {photo && <img src={photo} alt="Photo" className="w-10 h-10 object-cover rounded-lg border border-slate-200 bg-slate-50" />}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-2">Password *</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter Password"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-xs outline-none focus:border-blue-600 font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-2">Confirm Password *</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm Password"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-xs outline-none focus:border-blue-600 font-medium"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Address */}
            <div>
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-4">Address</h3>
              <div className="grid grid-cols-1 gap-5">
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-2">Residential Address *</label>
                  <textarea
                    name="address"
                    rows="3"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter full residential address"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-xs outline-none focus:border-blue-600 font-medium"
                    required
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="border-t border-slate-100 pt-6 flex items-center justify-between">
              <span className="text-[10px] text-slate-400 font-bold">* Fields are mandatory</span>
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold py-3 px-6 rounded-xl text-xs transition-all shadow-md shadow-blue-500/10 hover:shadow-lg disabled:opacity-50 flex items-center gap-2"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  'Submit Registration'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default EmployeeRegister;
