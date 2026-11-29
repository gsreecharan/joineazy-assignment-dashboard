import { useState, useMemo } from "react";
import { BookOpen, ClipboardList, Users, Plus, AlertCircle } from "lucide-react";
import { useApp } from "../context/AppContext";
import CourseCard from "../components/CourseCard";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";

export default function ProfessorDashboard() {
  const {
    currentUser,
    courses,
    assignmentsByCourseMap,
    groupsByCourseMap,
    individualAckMap,
    groupAckMap,
    createCourse,
  } = useApp();

  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [courseForm, setCourseForm] = useState({
    code: "",
    title: "",
    semester: "Fall 2026",
    description: "",
  });
  const [formError, setFormError] = useState("");

  // Courses taught by this professor
  const myCourses = useMemo(
    () => courses.filter((c) => c.professorId === currentUser.id),
    [courses, currentUser.id]
  );

  // Per-course metrics computed via O(1) Map lookups
  const courseCardsData = useMemo(() => {
    return myCourses.map((course) => {
      const courseAssignments = assignmentsByCourseMap.get(course.id) || [];
      const courseGroups = groupsByCourseMap.get(course.id) || [];

      let completedAssignments = 0;
      for (const asg of courseAssignments) {
        if (asg.submissionType === "Group") {
          const totalGroups = courseGroups.length;
          let ackedGroups = 0;
          for (const grp of courseGroups) {
            if (groupAckMap.has(`${asg.id}:${grp.id}`)) ackedGroups++;
          }
          if (totalGroups > 0 && ackedGroups === totalGroups) {
            completedAssignments++;
          }
        } else {
          const totalStudents = course.studentIds.length;
          let ackedStudents = 0;
          for (const studentId of course.studentIds) {
            if (individualAckMap.has(`${asg.id}:${studentId}`)) ackedStudents++;
          }
          if (totalStudents > 0 && ackedStudents === totalStudents) {
            completedAssignments++;
          }
        }
      }

      return {
        course,
        assignmentCount: courseAssignments.length,
        studentCount: course.studentIds.length,
        groupCount: courseGroups.length,
        completedAssignments,
      };
    });
  }, [myCourses, assignmentsByCourseMap, groupsByCourseMap, individualAckMap, groupAckMap]);

  const summary = useMemo(() => {
    const totalAssignments = courseCardsData.reduce(
      (sum, item) => sum + item.assignmentCount,
      0
    );
    const uniqueStudents = new Set();
    for (const c of myCourses) {
      for (const sid of c.studentIds) uniqueStudents.add(sid);
    }
    return {
      courseCount: myCourses.length,
      totalAssignments,
      totalStudents: uniqueStudents.size,
    };
  }, [courseCardsData, myCourses]);

  const handleCreateCourse = (e) => {
    e.preventDefault();
    setFormError("");
    if (!courseForm.code.trim() || !courseForm.title.trim()) {
      setFormError("Course code and title are required.");
      return;
    }

    createCourse(courseForm);
    setCourseForm({
      code: "",
      title: "",
      semester: "Fall 2026",
      description: "",
    });
    setCourseModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Welcome & Stats Header */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-purple-400">
              Professor Workspace
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Welcome, {currentUser.name}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Select a course below to create assignments, edit deadlines, and track
              individual or group submissions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCourseModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            New Course
          </button>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-5 border-t border-slate-800">
          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="h-10 w-10 rounded-lg bg-indigo-950 text-indigo-400 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Courses Teaching</p>
              <p className="text-xl font-bold text-white tabular-nums">
                {summary.courseCount}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="h-10 w-10 rounded-lg bg-purple-950 text-purple-400 flex items-center justify-center">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Active Assignments</p>
              <p className="text-xl font-bold text-white tabular-nums">
                {summary.totalAssignments}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="h-10 w-10 rounded-lg bg-emerald-950 text-emerald-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Enrolled Students</p>
              <p className="text-xl font-bold text-white tabular-nums">
                {summary.totalStudents}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Course Cards Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Your Courses</h2>
          <span className="text-xs text-slate-400">
            Click a course card to manage assignments
          </span>
        </div>

        {courseCardsData.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No courses assigned yet"
            description="Create your first course to start publishing assignments and tracking student submissions."
            actionLabel="Create Your First Course"
            onAction={() => setCourseModalOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {courseCardsData.map(
              ({
                course,
                assignmentCount,
                studentCount,
                groupCount,
                completedAssignments,
              }) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  to={`/professor/courses/${course.id}`}
                  assignmentCount={assignmentCount}
                  studentCount={studentCount}
                  groupBadge={`${groupCount} Group${groupCount === 1 ? "" : "s"}`}
                  progress={{
                    completed: completedAssignments,
                    total: assignmentCount,
                    label: "Fully Submitted Tasks",
                    unit: "assignments complete",
                  }}
                />
              )
            )}
          </div>
        )}
      </section>

      {/* Create Course Modal */}
      <Modal
        isOpen={courseModalOpen}
        onClose={() => setCourseModalOpen(false)}
        title="Create New Course"
        subtitle="New courses automatically enroll active semester students."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreateCourse} className="space-y-4">
          {formError && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-950/60 border border-rose-800/70 text-rose-200 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Course Code
              </label>
              <input
                type="text"
                value={courseForm.code}
                onChange={(e) =>
                  setCourseForm((p) => ({ ...p, code: e.target.value }))
                }
                placeholder="e.g. CS401"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Semester
              </label>
              <input
                type="text"
                value={courseForm.semester}
                onChange={(e) =>
                  setCourseForm((p) => ({ ...p, semester: e.target.value }))
                }
                placeholder="Fall 2026"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Course Title
            </label>
            <input
              type="text"
              value={courseForm.title}
              onChange={(e) =>
                setCourseForm((p) => ({ ...p, title: e.target.value }))
              }
              placeholder="e.g. Distributed Systems"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={courseForm.description}
              onChange={(e) =>
                setCourseForm((p) => ({ ...p, description: e.target.value }))
              }
              placeholder="Brief overview of topics covered..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setCourseModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg cursor-pointer"
            >
              Create Course
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}