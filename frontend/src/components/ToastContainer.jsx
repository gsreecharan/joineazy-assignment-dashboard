import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useApp } from "../context/AppContext";

const STYLES = {
  success: {
    box: "bg-emerald-950/95 border-emerald-700/70 text-emerald-100",
    icon: CheckCircle2,
    iconColor: "text-emerald-400",
  },
  error: {
    box: "bg-rose-950/95 border-rose-700/70 text-rose-100",
    icon: AlertCircle,
    iconColor: "text-rose-400",
  },
  info: {
    box: "bg-slate-900/95 border-indigo-700/70 text-slate-100",
    icon: Info,
    iconColor: "text-indigo-400",
  },
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 left-4 sm:left-auto z-50 flex flex-col gap-2.5 sm:w-80 pointer-events-none"
    >
      {toasts.map((toast) => {
        const config = STYLES[toast.type] || STYLES.info;
        const Icon = config.icon;
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border shadow-xl backdrop-blur-sm transition-all duration-200 ${config.box}`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${config.iconColor}`} />
            <p className="text-sm font-medium flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}