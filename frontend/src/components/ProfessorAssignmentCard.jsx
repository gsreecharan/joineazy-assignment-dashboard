import { useState } from "react";
import {
  Calendar,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Pencil,
  Trash2,
  Crown,
  Users,
} from "lucide-react";
import ProgressBar from "./ProgressBar";
import { StatusBadge, SubmissionTypeBadge } from "./StatusBadge";
import { formatDeadline, formatTimestamp } from "../utils/dateUtils";

export default function ProfessorAssignmentCard({
  assignment,
  tracking,
  usersById,
  onEdit,
  onDeleteRequest,
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  const isGroup = assignment.submissionType === "Group";
  const { submittedCount, totalCount, status, rows, ungroupedStudents } = tracking;

  const isOverdue = status === "Overdue";

  return (
    <article
      className={`bg-slate-900 border rounded-2xl p-5 shadow-sm transition-all duration-200 ${
        isOverdue
          ? "border-rose-800/70 hover:border-rose-700"
          : "border-slate-800 hover:border-slate-700"
      }`}
    >
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
        {/* Left: Metadata & Description */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-lg font-bold text-white leading-snug">
              {assignment.title}
            </h3>
            <SubmissionTypeBadge type={assignment.submissionType} />
            <StatusBadge status={status} />
          </div>

          <p className="text-sm text-slate-400 mt-2 leading-relaxed max-w-3xl">
            {assignment.description}
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs mt-3.5">
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${
                isOverdue ? "text-rose-300" : "text-slate-300"
              }`}
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              Due: {formatDeadline(assignment.deadline)}
            </span>

            <a
              href={assignment.oneDriveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-medium underline underline-offset-2"
            >
              OneDrive Folder
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Right: Progress Bar & Action Controls */}
        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-4 lg:w-72 shrink-0">
          <div className="w-full sm:w-52 lg:w-full">
            <ProgressBar
              completed={submittedCount}
              total={totalCount}
              label={isGroup ? "Group Submissions" : "Student Submissions"}
              unit={isGroup ? "groups submitted" : "students submitted"}
              size="sm"
            />
          </div>

          <div className="flex items-center flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-expanded={isExpanded}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors cursor-pointer"
            >
              {isExpanded ? (
                <>
                  Hide Roster
                  <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  View Roster
                  <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onEdit(assignment)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit
            </button>

            <button
              type="button"
              onClick={() => onDeleteRequest(assignment)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-950/50 hover:bg-rose-900/70 text-rose-300 border border-rose-800/60 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Drill-Down Submission Roster */}
      {isExpanded && (
        <div className="mt-5 pt-4 border-t border-slate-800 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h4 className="text-xs uppercase font-bold tracking-wider text-slate-400">
              {isGroup
                ? `Group Submission Breakdown (${submittedCount}/${totalCount})`
                : `Student Submission Roster (${submittedCount}/${totalCount})`}
            </h4>
            <span className="text-xs text-slate-500">
              {totalCount - submittedCount} pending
            </span>
          </div>

          {rows.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-950/70 border border-dashed border-slate-800 text-xs text-slate-400 text-center">
              {isGroup
                ? "No student groups have been formed in this course yet."
                : "No students are enrolled in this course yet."}
            </div>
          ) : (
            <div className="divide-y divide-slate-800/70 bg-slate-950/70 rounded-xl border border-slate-800 overflow-hidden">
              {rows.map((row) => (
                <div
                  key={row.id}
                  className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-slate-100">
                        {row.primaryLabel}
                      </span>
                      {row.leaderName && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-950/70 text-amber-300 border border-amber-800/60">
                          <Crown className="w-3 h-3" />
                          Leader: {row.leaderName}
                        </span>
                      )}
                    </div>
                    {row.secondaryLabel && (
                      <p className="text-xs text-slate-400 mt-0.5 truncate">
                        {row.secondaryLabel}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 flex-wrap sm:justify-end shrink-0">
                    {row.isSubmitted && row.ack ? (
                      <span className="text-xs text-emerald-300/90">
                        {isGroup
                          ? `Acknowledged by ${
                              usersById.get(row.ack.acknowledgedBy)?.name || "Leader"
                            } on ${formatTimestamp(row.ack.acknowledgedAt)}`
                          : `Submitted on ${formatTimestamp(row.ack.acknowledgedAt)}`}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-500">
                        Not submitted yet
                      </span>
                    )}
                    <StatusBadge
                      status={
                        row.isSubmitted
                          ? "Submitted"
                          : isOverdue
                          ? "Overdue"
                          : "Pending"
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Note any students not yet in a group for Group assignments */}
          {isGroup && ungroupedStudents && ungroupedStudents.length > 0 && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-950/30 border border-amber-800/50 text-xs text-amber-200/90">
              <Users className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
              <span>
                <strong>Unassigned students (no group yet):</strong>{" "}
                {ungroupedStudents.map((s) => s.name).join(", ")}
              </span>
            </div>
          )}
        </div>
      )}
    </article>
  );
}