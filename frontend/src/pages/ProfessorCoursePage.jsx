import { useState, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Users,
  ClipboardList,
  BookOpen,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import SearchFilterBar from "../components/SearchFilterBar";
import ProfessorAssignmentCard from "../components/ProfessorAssignmentCard";
import AssignmentFormModal from "../components/AssignmentFormModal";
import Modal from "../components/Modal";
import EmptyState from "../components/EmptyState";
import { isDeadlineOverdue, parseLocalDeadline } from "../utils/dateUtils";

export default function ProfessorCoursePage() {
  const { courseId } = useParams();
  const {
    currentUser,
    coursesById,
    usersById,
    groupsByCourseMap,
    assignmentsByCourseMap,
    individualAckMap,
    groupAckMap,
    saveAssignment,
    deleteAssignment,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("asc");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [deletingAssignment, setDeletingAssignment] = useState(null);

  const course = coursesById.get(courseId);
  const isOwner = course && course.professorId === currentUser.id;

  const courseAssignments = useMemo(
    () => assignmentsByCourseMap.get(courseId) || [],
    [assignmentsByCourseMap, courseId]
  );

  const courseGroups = useMemo(
    () => groupsByCourseMap.get(courseId) || [],
    [groupsByCourseMap, courseId]
  );

  const enrolledStudents = useMemo(() => {
    if (!course) return [];
    return course.studentIds
      .map((id) => usersById.get(id))
      .filter(Boolean);
  }, [course, usersById]);

  // Precompute tracking & rosters for every assignment in this course using O(1) Map lookups
  const enrichedAssignments = useMemo(() => {
    const groupedStudentIds = new Set();
    for (const grp of courseGroups) {
      for (const memberId of grp.memberIds) {
        groupedStudentIds.add(memberId);
      }
    }
    const ungroupedStudents = enrolledStudents.filter(
      (s) => !groupedStudentIds.has(s.id)
    );

    return courseAssignments.map((asg) => {
      if (asg.submissionType === "Group") {
        let submittedCount = 0;
        const rows = courseGroups.map((grp) => {
          const ack = groupAckMap.get(`${asg.id}:${grp.id}`) || null;
          const isSubmitted = Boolean(ack);
          if (isSubmitted) submittedCount++;

          const leader = usersById.get(grp.leaderId);
          const memberNames = grp.memberIds
            .map((id) => usersById.get(id)?.name)
            .filter(Boolean);

          return {
            id: grp.id,
            primaryLabel: grp.name,
            leaderName: leader?.name || "Unknown",
            secondaryLabel: `Members (${memberNames.length}): ${memberNames.join(", ")}`,
            isSubmitted,
            ack,
          };
        });

        const totalCount = courseGroups.length;
        const allSubmitted = totalCount > 0 && submittedCount === totalCount;
        const overdue = isDeadlineOverdue(asg.deadline, allSubmitted);
        const status = allSubmitted
          ? "Submitted"
          : overdue
          ? "Overdue"
          : "Pending";

        return {
          assignment: asg,
          tracking: {
            submittedCount,
            totalCount,
            status,
            rows,
            ungroupedStudents,
          },
        };
      }

      // Individual assignment tracking
      let submittedCount = 0;
      const rows = enrolledStudents.map((student) => {
        const ack = individualAckMap.get(`${asg.id}:${student.id}`) || null;
        const isSubmitted = Boolean(ack);
        if (isSubmitted) submittedCount++;

        return {
          id: student.id,
          primaryLabel: student.name,
          leaderName: null,
          secondaryLabel: student.email,
          isSubmitted,
          ack,
        };
      });

      const totalCount = enrolledStudents.length;
      const allSubmitted = totalCount > 0 && submittedCount === totalCount;
      const overdue = isDeadlineOverdue(asg.deadline, allSubmitted);
      const status = allSubmitted
        ? "Submitted"
        : overdue
        ? "Overdue"
        : "Pending";

      return {
        assignment: asg,
        tracking: {
          submittedCount,
          totalCount,
          status,
          rows,
          ungroupedStudents: [],
        },
      };
    });
  }, [
    courseAssignments,
    courseGroups,
    enrolledStudents,
    groupAckMap,
    individualAckMap,
    usersById,
  ]);

  // Filter by search (title + description), status, submission type, and sort by deadline
  const filteredAssignments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return enrichedAssignments
      .filter(({ assignment, tracking }) => {
        const matchesSearch =
          !query ||
          assignment.title.toLowerCase().includes(query) ||
          assignment.description.toLowerCase().includes(query);

        const matchesStatus =
          statusFilter === "All" || tracking.status === statusFilter;

        const matchesType =
          typeFilter === "All" || assignment.submissionType === typeFilter;

        return matchesSearch && matchesStatus && matchesType;
      })
      .sort((a, b) => {
        const timeA = parseLocalDeadline(a.assignment.deadline)?.getTime() || 0;
        const timeB = parseLocalDeadline(b.assignment.deadline)?.getTime() || 0;
        return sortOrder === "asc" ? timeA - timeB : timeB - timeA;
      });
  }, [enrichedAssignments, searchQuery, statusFilter, typeFilter, sortOrder]);

  if (!course || !isOwner) {
    return (
      <div className="space-y-4">
        <Link
          to="/professor"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-400 hover:text-indigo-300"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Courses
        </Link>
        <EmptyState
          icon={BookOpen}
          title="Course not found"
          description="This course does not exist or belongs to another professor."
        />
      </div>
    );
  }

  const openCreateModal = () => {
    setEditingAssignment(null);
    setIsFormOpen(true);
  };

  const openEditModal = (assignment) => {
    setEditingAssignment(assignment);
    setIsFormOpen(true);
  };

  const confirmDelete = () => {
    if (!deletingAssignment) return;
    deleteAssignment(deletingAssignment.id);
    setDeletingAssignment(null);
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb Back Navigation */}
      <Link
        to="/professor"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-indigo-300 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to My Courses
      </Link>

      {/* Course Header Banner */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-indigo-950/90 text-indigo-300 border border-indigo-800/70">
                {course.code}
              </span>
              <span className="text-xs text-slate-400">{course.semester}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-2">
              {course.title}
            </h1>
            <p className="text-sm text-slate-400 mt-1.5 max-w-2xl">
              {course.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <ClipboardList className="w-4 h-4 text-indigo-400" />
                {courseAssignments.length} Assignment
                {courseAssignments.length === 1 ? "" : "s"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-400" />
                {enrolledStudents.length} Student
                {enrolledStudents.length === 1 ? "" : "s"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-4 h-4 text-sky-400" />
                {courseGroups.length} Group{courseGroups.length === 1 ? "" : "s"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            Create Assignment
          </button>
        </div>
      </section>

      {/* Search & Filters */}
      <SearchFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        statusOptions={["All", "Pending", "Submitted", "Overdue"]}
        typeFilter={typeFilter}
        onTypeChange={setTypeFilter}
        sortOrder={sortOrder}
        onSortChange={setSortOrder}
        placeholder="Search assignments by title or description..."
      />

      {/* Assignments List */}
      {filteredAssignments.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={
            courseAssignments.length === 0
              ? "No assignments published yet"
              : "No matching assignments"
          }
          description={
            courseAssignments.length === 0
              ? 'Click "Create Assignment" above to publish the first task for this course.'
              : "Try adjusting your search query, status, or submission type filters."
          }
          actionLabel={
            courseAssignments.length === 0 ? "Create Assignment" : undefined
          }
          onAction={courseAssignments.length === 0 ? openCreateModal : undefined}
        />
      ) : (
        <div className="space-y-4">
          {filteredAssignments.map(({ assignment, tracking }) => (
            <ProfessorAssignmentCard
              key={assignment.id}
              assignment={assignment}
              tracking={tracking}
              usersById={usersById}
              onEdit={openEditModal}
              onDeleteRequest={setDeletingAssignment}
            />
          ))}
        </div>
      )}

      {/* Create / Edit Assignment Modal */}
      <AssignmentFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={saveAssignment}
        courseId={course.id}
        initialAssignment={editingAssignment}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingAssignment)}
        onClose={() => setDeletingAssignment(null)}
        title="Delete Assignment?"
        maxWidth="max-w-sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-300 leading-relaxed">
            Are you sure you want to delete{" "}
            <strong className="text-white">
              &ldquo;{deletingAssignment?.title}&rdquo;
            </strong>
            ? All associated student and group acknowledgements will also be removed.
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setDeletingAssignment(null)}
              className="px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              className="px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-lg cursor-pointer"
            >
              Confirm Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}