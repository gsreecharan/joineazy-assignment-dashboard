import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { GraduationCap, Mail, Lock, ArrowRight, AlertCircle, ShieldCheck } from "lucide-react";
import { useApp } from "../context/AppContext";

const DEMO_ACCOUNTS = [
  {
    label: "Prof. Sharma",
    badge: "Professor",
    email: "sharma@joineazy.edu",
    password: "password123",
    note: "Manages CS301 & CS302",
  },
  {
    label: "Charan",
    badge: "Student",
    email: "charan@joineazy.edu",
    password: "password123",
    note: "Leader in CS301, No Group in CS302",
  },
  {
    label: "Rahul Verma",
    badge: "Student",
    email: "rahul@joineazy.edu",
    password: "password123",
    note: "Member of Team Alpha in CS301",
  },
];

export default function LoginPage() {
  const { login, isAuthenticated, currentUser } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState("");

  if (isAuthenticated && currentUser) {
    return (
      <Navigate
        to={currentUser.role === "professor" ? "/professor" : "/student"}
        replace
      />
    );
  }

  const validate = () => {
    const errors = {};
    if (!email.trim()) {
      errors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    if (!password) {
      errors.password = "Password is required.";
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setAuthError("");
    if (!validate()) return;

    const result = login({ email, password });
    if (!result.ok) {
      setAuthError(result.error);
      return;
    }

    navigate(result.user.role === "professor" ? "/professor" : "/student", {
      replace: true,
    });
  };

  const handleDemoLogin = (demo) => {
    setEmail(demo.email);
    setPassword(demo.password);
    setFieldErrors({});
    setAuthError("");

    const result = login({ email: demo.email, password: demo.password });
    if (result.ok) {
      navigate(result.user.role === "professor" ? "/professor" : "/student", {
        replace: true,
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
        {/* Login Form Card */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Joineazy Portal</h1>
              <p className="text-xs text-slate-400">
                Sign in to manage courses, groups & assignments
              </p>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-950/60 border border-rose-800/70 text-rose-200 text-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: "" }));
                  }}
                  placeholder="you@joineazy.edu"
                  className={`w-full bg-slate-950 border rounded-lg pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    fieldErrors.email ? "border-rose-500" : "border-slate-700"
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p className="text-xs text-rose-400 mt-1">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password)
                      setFieldErrors((p) => ({ ...p, password: "" }));
                  }}
                  placeholder="Enter your password"
                  className={`w-full bg-slate-950 border rounded-lg pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    fieldErrors.password ? "border-rose-500" : "border-slate-700"
                  }`}
                />
              </div>
              {fieldErrors.password && (
                <p className="text-xs text-rose-400 mt-1">{fieldErrors.password}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-lg transition-colors shadow-sm cursor-pointer"
            >
              Sign In
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            New to Joineazy?{" "}
            <Link
              to="/register"
              className="text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              Create an account
            </Link>
          </p>
        </div>

        {/* Quick Demo Access Panel */}
        <div className="lg:col-span-2 bg-slate-900/70 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Quick Demo Access
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Click any seeded account to sign in immediately with a simulated JWT
              session stored in <code className="text-slate-300">localStorage</code>.
            </p>

            <div className="space-y-2.5">
              {DEMO_ACCOUNTS.map((demo) => (
                <button
                  key={demo.email}
                  type="button"
                  onClick={() => handleDemoLogin(demo)}
                  className="w-full text-left p-3 rounded-xl bg-slate-950/80 hover:bg-slate-800/80 border border-slate-800 hover:border-indigo-500/60 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">
                      {demo.label}
                    </span>
                    <span
                      className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                        demo.badge === "Professor"
                          ? "bg-purple-950 text-purple-300 border-purple-800"
                          : "bg-emerald-950 text-emerald-300 border-emerald-800"
                      }`}
                    >
                      {demo.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{demo.email}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{demo.note}</p>
                </button>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-slate-500 mt-4 pt-3 border-t border-slate-800">
            Demo password for all accounts: <code className="text-slate-300">password123</code>
          </p>
        </div>
      </div>
    </div>
  );
}