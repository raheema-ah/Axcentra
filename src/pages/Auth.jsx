import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api, saveSession, getSession } from "../utils/api";
import Toast from "../components/Toast.jsx";

import {
  Mail,
  Lock,
  KeyRound,
  User,
  ArrowRight,
  Briefcase,
  Shield,
  Hash,
  Eye,
  EyeOff,
} from "lucide-react";

const Login = () => {
  const navigate = useNavigate();

  const [role, setRole] = useState("Employee");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [officeCode, setOfficeCode] = useState("");
  const [customId, setCustomId] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const session = getSession();

    if (session) {
      if (session.role === "admin") navigate("/admin/dashboard");
      else if (session.role === "manager") navigate("/manager/dashboard");
      else navigate("/employee/dashboard");
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanEmail = email.trim();
    const cleanPassword = password;
    const cleanOfficeCode = officeCode.trim();
    const cleanCustomId = customId.trim();

    if (!cleanEmail && !cleanCustomId) {
      setToast({
        message: role === "Employee" ? "Please enter your Email or Employee ID." : "Please enter your Email Address.",
        type: "error",
      });
      return;
    }

    if (!cleanPassword) {
      setToast({
        message: "Please enter your Password.",
        type: "error",
      });
      return;
    }

    if (role !== "Admin" && !cleanOfficeCode) {
      setToast({
        message: "Office Invitation Code is required.",
        type: "error",
      });
      return;
    }

    setLoading(true);

    try {
      const body = {
        email: cleanEmail || cleanCustomId,
        password: cleanPassword,
        role: role.toLowerCase(),
        ...(role !== "Admin" && { officeCode: cleanOfficeCode }),
      };

      if (role === "Employee") {
        body.identifier = cleanCustomId || cleanEmail;
      }

      const data = await api.post("/auth/login", body);

      saveSession({
        ...data.user,
        token: data.token,
      });

      setToast({
        message: `Welcome back, ${data.user.name}!`,
        type: "success",
      });

      setTimeout(() => {
        if (data.user.role === "admin") navigate("/admin/dashboard");
        else if (data.user.role === "manager") navigate("/manager/dashboard");
        else navigate("/employee/dashboard");
      }, 800);

    } catch (err) {
      setToast({
        message: err.message || "Login failed.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    {
      id: "Employee",
      label: "Employee",
      icon: User,
    },
    {
      id: "Manager",
      label: "Manager",
      icon: Briefcase,
    },
    {
      id: "Admin",
      label: "Admin",
      icon: Shield,
    },
  ];

  return (
    <div className="h-screen w-full bg-slate-50 flex flex-col lg:flex-row overflow-hidden">
      {/* Mobile Top Header */}
      <div className="lg:hidden bg-linear-to-r from-blue-700 via-blue-600 to-indigo-700 text-white p-4 flex items-center justify-between shadow-md shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center font-black text-lg shadow-inner">
            A
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-wide leading-tight">AXCENTRA</h1>
            <p className="text-[10px] text-blue-200 font-medium">Employee Management</p>
          </div>
        </div>
        <span className="text-[10px] bg-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-full font-semibold border border-white/30">
          v1.0
        </span>
      </div>

      <div className="flex w-full h-full overflow-hidden">
        {/* ================= LEFT PANEL (Desktop) ================= */}
        <div className="hidden lg:flex lg:w-1/2 h-screen bg-slate-950 text-white flex-col justify-between p-6 xl:p-10 relative overflow-y-hidden shrink-0">
          {/* Animated Background Mesh & Orbs */}
          <div className="absolute top-0 left-0 w-96 h-96 bg-blue-600/25 rounded-full blur-3xl pointer-events-none -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none translate-x-1/3 translate-y-1/3" />
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#94a3b8_1px,transparent_1px)] bg-size-[24px_24px]" />

          {/* Logo */}
          <div className="relative z-10">
            <div className="inline-flex items-center gap-3 bg-white/5 backdrop-blur-xl border border-white/10 px-4 py-2.5 rounded-2xl shadow-xl">
              <div className="w-10 h-10 rounded-xl bg-linear-to-br from-blue-500 via-indigo-600 to-purple-600 flex items-center justify-center shadow-lg text-white font-black text-xl">
                A
              </div>
              <div>
                <h2 className="text-xl xl:text-2xl font-extrabold tracking-wider bg-linear-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                  AXCENTRA
                </h2>
                <p className="text-[10px] text-blue-400 font-semibold uppercase tracking-widest">
                  Enterprise Workforce Portal
                </p>
              </div>
            </div>
          </div>

          {/* Hero Content & Floating Cards */}
          <div className="relative z-10 py-4 space-y-5 max-w-lg">
            

            <h1 className="text-3xl xl:text-5xl font-black leading-tight tracking-tight text-white">
              Smart Workforce Management <br />
              <span className="bg-linear-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                Simplified & Unified.
              </span>
            </h1>

            <p className="text-xs xl:text-sm leading-relaxed text-slate-300">
              Empower your organisation with real-time attendance tracking, multi-office administration, automated payroll, project boards, and self-service portals.
            </p>

          
          </div>

          {/* Footer */}
          <div className="relative z-10 flex justify-between items-center border-t border-white/10 pt-4 text-slate-400 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> Axcentra Cloud Services Active
            </span>
            <span className="font-mono text-[11px]">v2.5 Enterprise</span>
          </div>
        </div>

        {/* ================= RIGHT PANEL (Form Container) ================= */}
<div className="w-full lg:w-1/2 h-screen flex items-center justify-center p-3 sm:p-6 overflow-hidden">          <div className="w-full max-w-90 sm:max-w-95 bg-white p-5 sm:p-6 rounded-2xl shadow-xl border border-slate-100 my-auto transition-all">
            {/* Heading */}
            <div className="text-center sm:text-left">
              <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
                Access Portal
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Select your role and sign in to continue.
              </p>
            </div>

            {/* Role Tabs */}
            <div className="flex bg-slate-100 rounded-xl p-1 gap-1 mt-3.5">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = role === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setRole(tab.id);
                      setEmail("");
                      setPassword("");
                      setOfficeCode("");
                      setCustomId("");
                    }}
                    className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      active
                        ? "bg-white text-blue-600 shadow-sm"
                        : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-3 mt-3.5">
              {/* Email Input */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Email Address {role === "Employee" && "(or registered email)"}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                </div>
              </div>

              {/* Employee ID (For Employees) */}
              {role === "Employee" && (
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[11px] font-semibold text-slate-700">
                      Employee ID <span className="text-slate-400 font-normal">(Optional if Email provided)</span>
                    </label>
                  </div>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={customId}
                      onChange={(e) => setCustomId(e.target.value)}
                      placeholder="e.g. AX-001"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 uppercase transition-all"
                    />
                  </div>
                </div>
              )}

              {/* Password Input */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-slate-700">
                    Password
                  </label>
                 
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-9 text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                  >
                    {showPassword ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Office Code Input (Manager & Employee) */}
              {role !== "Admin" && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Office Invitation Code
                  </label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={officeCode}
                      onChange={(e) => setOfficeCode(e.target.value)}
                      placeholder="e.g. OFF-AX-1001"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 uppercase transition-all"
                    />
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md shadow-blue-600/25 hover:shadow-blue-600/35 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-1"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    Sign In as {role}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>

            {/* Registration Footer Links */}
            <div className="mt-4 pt-3 border-t border-slate-100 text-center text-[11px] sm:text-xs text-slate-500">
              {role === "Manager" && (
                <p className="flex items-center justify-center gap-1">
                  <span>Want to register an office?</span>
                  <Link
                    to="/register/manager"
                    className="text-blue-600 font-bold hover:underline"
                  >
                    Register Department
                  </Link>
                </p>
              )}

              {role === "Employee" && (
                <p className="flex items-center justify-center gap-1">
                  <span>New employee joining an office?</span>
                  <Link
                    to="/register/employee"
                    className="text-blue-600 font-bold hover:underline"
                  >
                    Join Department 
                  </Link>
                </p>
              )}

              {role === "Admin" && (
                <p className="text-[10px] text-slate-400">
                  Super Administrator Access Restricted to Authorized Personnel.
                </p>
              )}
            </div>
          </div>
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

export default Login;