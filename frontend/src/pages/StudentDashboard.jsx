import { useApp } from "../context/AppContext";

export default function StudentDashboard() {
  const { currentUser } = useApp();
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
      <h1 className="text-2xl font-bold text-white">
        Student Dashboard — {currentUser?.name}
      </h1>
      <p className="text-slate-400 text-sm mt-1">
        Enrolled courses will be wired in Step 6.
      </p>
    </div>
  );
}