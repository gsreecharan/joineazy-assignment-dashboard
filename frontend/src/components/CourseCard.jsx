import { Link } from "react-router-dom";
import { BookOpen, Users, ClipboardList, ArrowRight } from "lucide-react";
import ProgressBar from "./ProgressBar";

export default function CourseCard({
  course,
  to,
  professorName,
  assignmentCount,
  studentCount,
  groupBadge,
  progress,
}) {
  return (
    <Link
      to={to}
      className="group bg-slate-900 border border-slate-800 hover:border-indigo-500/70 rounded-2xl p-5 sm:p-6 flex flex-col justify-between shadow-sm hover:shadow-lg hover:shadow-indigo-950/30 transition-all duration-200"
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold tracking-wide rounded-lg bg-indigo-950/80 text-indigo-300 border border-indigo-800/70">
            <BookOpen className="w-3.5 h-3.5" />
            {course.code}
          </span>
          <span className="text-xs font-medium text-slate-400 bg-slate-800/80 px-2.5 py-0.5 rounded-full border border-slate-700/60">
            {course.semester}
          </span>
        </div>

        <h3 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors leading-snug">
          {course.title}
        </h3>

        {professorName && (
          <p className="text-xs text-slate-400 mt-1">Instructor: {professorName}</p>
        )}

        <p className="text-sm text-slate-400 mt-2.5 line-clamp-2 leading-relaxed">
          {course.description}
        </p>

        <div className="flex flex-wrap items-center gap-3 mt-4 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1.5 bg-slate-950/70 px-2.5 py-1 rounded-lg border border-slate-800">
            <ClipboardList className="w-3.5 h-3.5 text-indigo-400" />
            {assignmentCount} Assignment{assignmentCount === 1 ? "" : "s"}
          </span>

          {typeof studentCount === "number" && (
            <span className="inline-flex items-center gap-1.5 bg-slate-950/70 px-2.5 py-1 rounded-lg border border-slate-800">
              <Users className="w-3.5 h-3.5 text-emerald-400" />
              {studentCount} Student{studentCount === 1 ? "" : "s"}
            </span>
          )}

          {groupBadge && (
            <span className="inline-flex items-center gap-1.5 bg-slate-950/70 px-2.5 py-1 rounded-lg border border-slate-800 text-sky-300">
              <Users className="w-3.5 h-3.5" />
              {groupBadge}
            </span>
          )}
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-800 space-y-3">
        {progress && (
          <ProgressBar
            completed={progress.completed}
            total={progress.total}
            label={progress.label}
            unit={progress.unit}
            size="sm"
          />
        )}

        <div className="flex items-center justify-between text-xs font-semibold text-indigo-400 group-hover:text-indigo-300">
          <span>Open Assignments</span>
          <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Link>
  );
}