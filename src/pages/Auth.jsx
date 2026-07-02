import { Mail, Lock, Eye, EyeOff, User } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";

function Auth() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (mode === "register") {
      if (
        !form.fullName ||
        !form.email ||
        !form.password ||
        !form.confirmPassword
      ) {
        alert("Please fill all fields");
        return;
      }

      if (form.password !== form.confirmPassword) {
        alert("Passwords do not match");
        return;
      }

      alert("Account created successfully!");

      setMode("login");

      setForm({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
      });

      return;
    }

    if (!form.email || !form.password) {
      alert("Please enter email and password");
      return;
    }

    alert("Login successful!");
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-blue-100 px-4 py-6">
      <div className="w-full max-w-md min-h-70% bg-white rounded-2xl shadow-xl p-8">
        {/* Tabs */}
        <div className="flex border-b mb-6">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`flex-1 pb-3 font-semibold transition ${
              mode === "login"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-500"
            }`}
          >
            Login
          </button>

          <button
            type="button"
            onClick={() => setMode("register")}
            className={`flex-1 pb-3 font-semibold transition ${
              mode === "register"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-500"
            }`}
          >
            Register
          </button>
        </div>

        {/* Logo */}
        <div className="flex justify-center mb-6">
          <img src={logo} alt="Logo" className="w-20" />
        </div>

        <h2 className="text-2xl font-bold text-center text-gray-800">
          {mode === "login" ? "Welcome Back!" : "Create Account"}
        </h2>

        <p className="text-center text-gray-500 text-sm mt-2 mb-6">
          {mode === "login"
            ? "Sign in to continue"
            : "Create your account to get started"}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          {mode === "register" && (
            <div>
              <label
                htmlFor="fullName"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Full Name
              </label>

              <div className="flex items-center border rounded-lg p-3 bg-gray-50">
                <User size={18} className="text-gray-500" />

                <input
                  id="fullName"
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={form.fullName}
                  onChange={handleChange}
                  className="ml-3 flex-1 bg-transparent outline-none"
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Email Address
            </label>

            <div className="flex items-center border rounded-lg p-3 bg-gray-50">
              <Mail size={18} className="text-gray-500" />

              <input
                id="email"
                type="email"
                name="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                className="ml-3 flex-1 bg-transparent outline-none"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Password
            </label>

            <div className="flex items-center border rounded-lg p-3 bg-gray-50">
              <Lock size={18} className="text-gray-500" />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                className="ml-3 flex-1 bg-transparent outline-none"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          {/* Confirm Password */}
          {mode === "register" && (
            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Confirm Password
              </label>

              <div className="flex items-center border rounded-lg p-3 bg-gray-50">
                <Lock size={18} className="text-gray-500" />

                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  className="ml-3 flex-1 bg-transparent outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Remember Me & Forgot Password */}
          {mode === "login" && (
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-gray-600">
                <input type="checkbox" className="rounded border-gray-300" />
                Remember Me
              </label>

              <button
                type="button"
                className="text-blue-600 hover:text-blue-700"
              >
                Forgot Password?
              </button>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition"
          >
            {mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>

        {/* Bottom Text */}
        <div className="mt-6 text-center text-sm text-gray-500">
          {mode === "login"
            ? "Don't have an account?"
            : "Already have an account?"}

          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "register" : "login")}
            className="ml-2 text-blue-600 font-semibold hover:underline"
          >
            {mode === "login" ? "Register" : "Login"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Auth;
