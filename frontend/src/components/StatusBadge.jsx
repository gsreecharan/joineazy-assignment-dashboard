import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  User,
  Users,
} from "lucide-react";

const STATUS_STYLES = {
  Submitted: {
    classes: "bg-emerald-950/80 text-emerald-300 border-emerald-700/60",
    icon: CheckCircle2,
  },
  Acknowledged: {
    classes: "bg-emerald-950/80 text-emerald-300 border-emerald-700/60",
    icon: CheckCircle2,
  },
  Pending: {
    classes: "bg-amber-950/80 text-amber-300 border-amber-700/60",
    icon: Clock,
  },
  Overdue: {
    classes: "bg-rose-950/90 text-rose-300 border-rose-700/70",
    icon: AlertTriangle,
  },
};

export function StatusBadge({ status }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.Pending;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-full border shrink-0 ${config.classes}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {status}
    </span>
  );
}

export function SubmissionTypeBadge({ type }) {
  const isGroup = type === "Group";
  const Icon = isGroup ? Users : User;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-full border shrink-0 ${
        isGroup
          ? "bg-sky-950/80 text-sky-300 border-sky-700/60"
          : "bg-slate-800 text-slate-300 border-slate-700"
      }`}
    >
      <Icon className="w-3.5 h-3.5" />
      {type}
    </span>
  );
}