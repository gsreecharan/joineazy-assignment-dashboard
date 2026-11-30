import {
  Calendar,
  ExternalLink,
  CheckCircle2,
  Crown,
  Users,
  AlertCircle,
  UserPlus,
} from "lucide-react";
import { StatusBadge, SubmissionTypeBadge } from "./StatusBadge";
import { formatDeadline, formatTimestamp } from "../utils/dateUtils";

export default function StudentAssignmentCard({
  assignment,
  status,
  ack,
  acknowledgedByName,
  group,
  leaderName,
  isGroupLeader,
  onAcknowledgeClick,
  onOpenGroupModal,
}) {
  const isGroup = assignment.submissionType === "Group";
  const isSubmitted = status === "Submitted";
  const isOverdue = status === "Overdue";

  return (
    <article
      className={`bg-slate-900 border rounded-2xl p-5 flex flex-col justify-between shadow-sm transition-all duration-200 ${
        isOverdue
          ? "border-rose-800/80 hover:border-rose-700"
          : isSubmitted
          ? "border-emerald-900/70 hover:border-emerald-800"
          : "border-slate-800 hover:border-slate-700"
      }`}
    >
      {/* Top Info */}
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <SubmissionTypeBadge type={assignment.submissionType} />
            <StatusBadge status={status} />
          </div>
        </div>

        <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
          {assignment.title}
        </h3>

        <p className="text-sm text-slate-400 mt-2 leading-relaxed">
          {assignment.description}
        </p>

        <div className="mt-4 pt-3.5 border-t border-slate-800/80 space-y-2 text-xs sm:text-sm">
          <div
            className={`flex items-center gap-2 font-medium ${
              isOverdue ? "text-rose-300" : "text-slate-300"
            }`}
          >
            <Calendar className="w-4 h-4 shrink-0" />
            <span>Due: {formatDeadline(assignment.deadline)}</span>
          </div>

          <div className="flex items-center gap-2">
            <ExternalLink className="w-4 h-4 text-indigo-400 shrink-0" />
            <a
              href={assignment.oneDriveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-400 hover:text-indigo-300 font-medium underline underline-offset-2 truncate"
            >
              Open OneDrive Submission Link
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Acknowledgement State / Action */}
      <div className="mt-5 pt-4 border-t border-slate-800">
        {/* Case 1: Individual Assignment */}
        {!isGroup &&
          (isSubmitted && ack ? (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-xs text-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                Acknowledged on{" "}
                <strong className="text-emerald-100">
                  {formatTimestamp(ack.acknowledgedAt)}
                </strong>
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onAcknowledgeClick(assignment)}
              className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold text-white transition-colors cursor-pointer ${
                isOverdue
                  ? "bg-rose-600 hover:bg-rose-500"
                  : "bg-indigo-600 hover:bg-indigo-500"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              Yes, I have submitted
            </button>
          ))}

        {/* Case 2: Group Assignment — Student has NO group in this course */}
        {isGroup && !group && (
          <div className="space-y-3">
            <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-950/40 border border-amber-800/60 text-xs text-amber-200 leading-relaxed">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                You are not part of any group. Create or join one to submit this
                assignment.
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenGroupModal}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              Create or Join Group
            </button>
          </div>
        )}

        {/* Case 3: Group Assignment — Already acknowledged by Group Leader */}
        {isGroup && group && isSubmitted && ack && (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-xs text-emerald-200 leading-relaxed">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Acknowledged by{" "}
              <strong className="text-emerald-100">
                {acknowledgedByName || leaderName || "Leader"}
              </strong>{" "}
              on{" "}
              <strong className="text-emerald-100">
                {formatTimestamp(ack.acknowledgedAt)}
              </strong>
            </span>
          </div>
        )}

        {/* Case 4: Group Assignment — Pending, logged-in student IS Leader */}
        {isGroup && group && !isSubmitted && isGroupLeader && (
          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-300">
              <Crown className="w-3.5 h-3.5" />
              Submitting as Leader of {group.name}
            </p>
            <button
              type="button"
              onClick={() => onAcknowledgeClick(assignment)}
              className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold text-white transition-colors cursor-pointer ${
                isOverdue
                  ? "bg-rose-600 hover:bg-rose-500"
                  : "bg-indigo-600 hover:bg-indigo-500"
              }`}
            >
              <Users className="w-4 h-4" />
              Acknowledge for {group.name}
            </button>
          </div>
        )}

        {/* Case 5: Group Assignment — Pending, logged-in student is NOT Leader */}
        {isGroup && group && !isSubmitted && !isGroupLeader && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 leading-relaxed">
            <Crown className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              Waiting for group leader{" "}
              <strong className="text-white">{leaderName}</strong> ({group.name}
              ) to acknowledge this submission.
            </span>
          </div>
        )}
      </div>
    </article>
  );
}