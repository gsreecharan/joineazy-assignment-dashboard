import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap, LogOut, RotateCcw, Menu, X } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function Navbar() {
  const { currentUser, logout, resetDemoData } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  if (!currentUser) return null;

  const homePath = currentUser.role === "professor" ? "/professor" : "/student";

  const handleLogout = () => {
    setMobileMenuOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  const handleReset = () => {
    if (
      window.confirm(
        "Reset all courses, groups, assignments, and acknowledgements back to default demo data?"
      )
    ) {
      setMobileMenuOpen(false);
      resetDemoData();
    }
  };

  return (
    <header className="bg-slate-900/95 backdrop-blur-sm border-b border-slate-800 text-white sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <Link
          to={homePath}
          className="flex items-center gap-3 min-w-0 hover:opacity-90 transition-opacity"
        >
          <div className="h-9 w-9 shrink-0 rounded-lg bg-indigo-600 flex items-center justify-center shadow-sm">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <span className="block font-bold text-base sm:text-lg tracking-tight leading-tight truncate">
              Joineazy
            </span>
            <span className="hidden sm:block text-xs text-slate-400 truncate">
              Academic Assignment Portal
            </span>
          </div>
        </Link>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            title="Restore initial demo data"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo
          </button>

          <div className="h-6 w-px bg-slate-800" />

          <div className="text-right">
            <p className="text-sm font-medium text-slate-100 leading-tight">
              {currentUser.name}
            </p>
            <span
              className={`inline-block mt-0.5 text-[11px] uppercase tracking-wide font-semibold px-2 py-0.5 rounded-full border ${
                currentUser.role === "professor"
                  ? "bg-purple-950/80 text-purple-300 border-purple-700/60"
                  : "bg-emerald-950/80 text-emerald-300 border-emerald-700/60"
              }`}
            >
              {currentUser.role}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-200 hover:text-white bg-rose-950/50 hover:bg-rose-600 rounded-lg border border-rose-800/60 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>

        {/* Mobile Menu Button */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <span
            className={`text-[11px] uppercase font-semibold px-2 py-0.5 rounded-full border ${
              currentUser.role === "professor"
                ? "bg-purple-950/80 text-purple-300 border-purple-700/60"
                : "bg-emerald-950/80 text-emerald-300 border-emerald-700/60"
            }`}
          >
            {currentUser.role}
          </span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 hover:text-white cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-900 px-4 py-4 space-y-3">
          <div className="pb-3 border-b border-slate-800">
            <p className="text-sm font-semibold text-white">{currentUser.name}</p>
            <p className="text-xs text-slate-400 break-all">{currentUser.email}</p>
          </div>
          <div className="flex flex-col gap-2">
            <Link
              to={homePath}
              onClick={() => setMobileMenuOpen(false)}
              className="w-full px-3 py-2 text-sm font-medium text-slate-200 bg-slate-800/70 hover:bg-slate-800 rounded-lg"
            >
              My Courses Dashboard
            </Link>
            <button
              type="button"
              onClick={handleReset}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Demo Data
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold text-rose-200 bg-rose-950/60 hover:bg-rose-600 rounded-lg border border-rose-800/60"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
}