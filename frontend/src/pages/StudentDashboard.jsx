import { useMemo } from "react";
import { BookOpen, CheckCircle2, AlertTriangle } from "lucide-react";
import { useApp } from "../context/AppContext";
import CourseCard from "../components/CourseCard";
import EmptyState from "../components/EmptyState";
import { isDeadlineOverdue } from "../utils/dateUtils";

export default function StudentDashboard() {
  const {
    currentUser,
    courses,
    usersById,
    assignmentsByCourseMap,
    studentGroupByCourseMap,
    individualAckMap,
    groupAckMap,
  } = useApp();

  // Courses this student is enrolled in
  const enrolledCourses = useMemo(
    () => courses.filter((c) => c.studentIds.includes(currentUser.id)),
    [courses, currentUser.id]
  );

  // Per-course assignment progress & group badge via O(1) Map lookups
  const courseCardsData = useMemo(() => {
    return enrolledCourses.map((course) => {
      const courseAssignments = assignmentsByCourseMap.get(course.id) || [];
      const myGroup =
        studentGroupByCourseMap.get(`${course.id}:${currentUser.id}`) || null;
      const professor = usersById.get(course.professorId);

      let completedCount = 0;
      let overdueCount = 0;

      for (const asg of courseAssignments) {
        const isAcked =
          asg.submissionType === "Group"
            ? Boolean(myGroup && groupAckMap.has(`${asg.id}:${myGroup.id}`))
            : individualAckMap.has(`${asg.id}:${currentUser.id}`);

        if (isAcked) {
          completedCount++;
        } else if (isDeadlineOverdue(asg.deadline, false)) {
          overdueCount++;
        }
      }

      const groupBadge = myGroup
        ? `${myGroup.name}${myGroup.leaderId === currentUser.id ? " (Leader)" : ""}`
        : "No Group Yet";

      return {
        course,
        professorName: professor?.name || "Professor",
        assignmentCount: courseAssignments.length,
        completedCount,
        overdueCount,
        groupBadge,
      };
    });
  }, [
    enrolledCourses,
    assignmentsByCourseMap,
    studentGroupByCourseMap,
    currentUser.id,
    usersById,
    groupAckMap,
    individualAckMap,
  ]);

  const totals = useMemo(() => {
    let totalAssignments = 0;
    let totalCompleted = 0;
    let totalOverdue = 0;

    for (const item of courseCardsData) {
      totalAssignments += item.assignmentCount;
      totalCompleted += item.completedCount;
      totalOverdue += item.overdueCount;
    }

    return { totalAssignments, totalCompleted, totalOverdue };
  }, [courseCardsData]);

  return (
    <div className="space-y-6">
      {/* Welcome & Overview Stats */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Student Portal
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            Welcome, {currentUser.name}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Open any enrolled course to manage your group, check deadlines, and
            acknowledge submissions.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-5 border-t border-slate-800">
          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="h-10 w-10 rounded-lg bg-indigo-950 text-indigo-400 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Enrolled Courses</p>
              <p className="text-xl font-bold text-white tabular-nums">
                {enrolledCourses.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="h-10 w-10 rounded-lg bg-emerald-950 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Acknowledged</p>
              <p className="text-xl font-bold text-white tabular-nums">
                {totals.totalCompleted} / {totals.totalAssignments}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div
              className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                totals.totalOverdue > 0
                  ? "bg-rose-950 text-rose-400"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Overdue Tasks</p>
              <p
                className={`text-xl font-bold tabular-nums ${
                  totals.totalOverdue > 0 ? "text-rose-300" : "text-white"
                }`}
              >
                {totals.totalOverdue}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Enrolled Courses Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">
            Enrolled Courses (This Semester)
          </h2>
          <span className="text-xs text-slate-400">
            Click a course card to view assignments
          </span>
        </div>

        {courseCardsData.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No courses enrolled"
            description="You are not currently enrolled in any semester courses."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {courseCardsData.map(
              ({
                course,
                professorName,
                assignmentCount,
                completedCount,
                groupBadge,
              }) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  to={`/student/courses/${course.id}`}
                  professorName={professorName}
                  assignmentCount={assignmentCount}
                  groupBadge={groupBadge}
                  progress={{
                    completed: completedCount,
                    total: assignmentCount,
                    label: "Your Progress",
                    unit: "acknowledged",
                  }}
                />
              )
            )}
          </div>
        )}
      </section>
    </div>
  );
}