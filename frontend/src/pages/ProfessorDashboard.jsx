import { useApp } from "../context/AppContext";

export default function ProfessorDashboard() {
  const { currentUser } = useApp();
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
      <h1 className="text-2xl font-bold text-white">
        Professor Dashboard — {currentUser?.name}
      </h1>
      <p className="text-slate-400 text-sm mt-1">
        Course cards will be wired in Step 5.
      </p>
    </div>
  );
}