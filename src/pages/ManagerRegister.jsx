import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Upload, ArrowLeft, CheckCircle } from "lucide-react";
import { api } from "../utils/api";
import Toast from "../components/Toast";

const departmentTypes = [
  "Human Resources (HR)",
  "Information Technology (IT)",
  "Finance",
  "Accounts",
  "Sales",
  "Marketing",
  "Operations",
  "Customer Support",
  "Research & Development",
  "Administration",
  "Other",
];

const ManagerRegister = () => {
  const navigate = useNavigate();
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    officeName: "",
    companyName: "",
    departmentType: "",
    otherDepartmentType: "",
    totalEmployees: "",
    managerName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    address: "",
    city: "",
    state: "",
    country: "",
  });

  const [logo, setLogo] = useState("");
  const [photo, setPhoto] = useState("");
  const [idProof, setIdProof] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e, setter) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setToast({ type: "error", message: "File size should not exceed 2MB." });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => { setter(reader.result); };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setToast({ type: "error", message: "Passwords do not match." });
      return;
    }
    if (!formData.officeName.trim()) {
      setToast({ type: "error", message: "Department Name is required." });
      return;
    }
    if (!formData.departmentType) {
      setToast({ type: "error", message: "Please select Department Type." });
      return;
    }
    if (formData.departmentType === "Other" && !formData.otherDepartmentType.trim()) {
      setToast({ type: "error", message: "Please enter Other Department Type." });
      return;
    }
    if (!formData.managerName.trim()) {
      setToast({ type: "error", message: "Manager Full Name is required." });
      return;
    }
    if (!formData.email.trim()) {
      setToast({ type: "error", message: "Official Email Address is required." });
      return;
    }
    if (!formData.phone.trim()) {
      setToast({ type: "error", message: "Mobile Number is required." });
      return;
    }
    if (!formData.password) {
      setToast({ type: "error", message: "Password is required." });
      return;
    }

    setLoading(true);
    try {
      const officeType =
        formData.departmentType === "Other"
          ? formData.otherDepartmentType
          : formData.departmentType;

      await api.post("/auth/register/manager", {
        officeName: formData.officeName,
        departmentName: formData.officeName,
        companyName: formData.companyName || formData.officeName,
        managerName: formData.managerName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        country: formData.country,
        officeType,
        departmentType: officeType,
        totalEmployees: Number(formData.totalEmployees || 0),
        logo,
        photo,
        idProof,
      });

      setSuccess(true);
    } catch (err) {
      setToast({ type: "error", message: err.message || "Registration Failed" });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 max-w-md w-full p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Registration Submitted!</h2>
          <p className="text-sm text-slate-500 mt-3 leading-6">
            Your department registration has been submitted successfully.
            Please wait for Admin approval. You will be able to log in once approved.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="mt-8 w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <Link to="/login" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Login
        </Link>

        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8">
          <div className="border-b border-slate-200 pb-6 mb-8">
            <h1 className="text-3xl font-bold text-slate-800">Manager Registration</h1>
            <p className="text-sm text-slate-500 mt-2">
              Fill in your department and manager details for registration. Admin will review your request.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-10">

            {/* Section 1: Department Information */}
            <div>
              <h2 className="text-blue-600 font-bold uppercase tracking-widest text-sm mb-6">
                Department Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Department Name *</label>
                  <input type="text" name="officeName" value={formData.officeName} onChange={handleChange}
                    placeholder="Enter Department Name"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600" required />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Department Type *</label>
                  <select name="departmentType" value={formData.departmentType} onChange={handleChange}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600" required>
                    <option value="">Select Department Type</option>
                    {departmentTypes.map((type) => (<option key={type} value={type}>{type}</option>))}
                  </select>
                </div>

                {formData.departmentType === "Other" && (
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-2">Specify Other Department Type *</label>
                    <input type="text" name="otherDepartmentType" value={formData.otherDepartmentType} onChange={handleChange}
                      placeholder="Enter Department Type"
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600" required />
                  </div>
                )}

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Department Logo (Optional)</label>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 px-5 py-3 border border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-blue-600">
                      <Upload className="w-4 h-4" />
                      <span className="text-sm">Upload Logo</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, setLogo)} />
                    </label>
                    {logo && <img src={logo} alt="Logo" className="w-16 h-16 rounded-lg border object-cover" />}
                  </div>
                </div>

              </div>
            </div>

            {/* Section 2: Manager Information */}
            <div>
              <h2 className="text-blue-600 font-bold uppercase tracking-widest text-sm mb-6">Manager Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Manager Full Name *</label>
                  <input type="text" name="managerName" value={formData.managerName} onChange={handleChange}
                    placeholder="Enter Manager Full Name"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600" required />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Official Email Address *</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange}
                    placeholder="manager@company.com"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600" required />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Mobile Number *</label>
                  <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
                    placeholder="Mobile Number"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600" required />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Profile Photo (Optional)</label>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 px-5 py-3 border border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-blue-600">
                      <Upload className="w-4 h-4" />
                      <span className="text-sm">Upload Photo</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, setPhoto)} />
                    </label>
                    {photo && <img src={photo} alt="Profile" className="w-16 h-16 rounded-lg object-cover border" />}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Password *</label>
                  <input type="password" name="password" value={formData.password} onChange={handleChange}
                    placeholder="Enter Password"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600" required />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Confirm Password *</label>
                  <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange}
                    placeholder="Confirm Password"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600" required />
                </div>

              </div>
            </div>

            {/* Submit */}
            <div className="border-t border-slate-200 pt-6 flex items-center justify-between">
              <span className="text-xs text-slate-500">* Required fields</span>
              <button type="submit" disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-8 py-3 rounded-xl font-semibold transition flex items-center gap-2">
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>Submitting...</>
                ) : "Submit Registration"}
              </button>
            </div>

          </form>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default ManagerRegister;
