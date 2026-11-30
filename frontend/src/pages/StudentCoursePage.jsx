import { useState, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, ClipboardList } from "lucide-react";
import { useApp } from "../context/AppContext";
import ProgressBar from "../components/ProgressBar";
import SearchFilterBar from "../components/SearchFilterBar";
import CourseGroupBanner from "../components/CourseGroupBanner";
import StudentAssignmentCard from "../components/StudentAssignmentCard";
import TwoStepAcknowledgeModal from "../components/TwoStepAcknowledgeModal";
import GroupModal from "../components/GroupModal";
import EmptyState from "../components/EmptyState";
import { isDeadlineOverdue, parseLocalDeadline } from "../utils/dateUtils";

export default function StudentCoursePage() {
  const { courseId } = useParams();
  const {
    currentUser,
    coursesById,
    usersById,
    groupsByCourseMap,
    studentGroupByCourseMap,
    assignmentsByCourseMap,
    individualAckMap,
    groupAckMap,
    acknowledgeIndividual,
    acknowledgeGroup,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("asc");

  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [groupModalOpen, setGroupModalOpen] = useState(false);

  const course = coursesById.get(courseId);
  const isEnrolled = Boolean(
    course && course.studentIds.includes(currentUser.id)
  );
  const professor = course ? usersById.get(course.professorId) : null;

  const courseAssignments = useMemo(
    () => assignmentsByCourseMap.get(courseId) || [],
    [assignmentsByCourseMap, courseId]
  );

  const courseGroups = useMemo(
    () => groupsByCourseMap.get(courseId) || [],
    [groupsByCourseMap, courseId]
  );

  const myGroup = useMemo(
    () => studentGroupByCourseMap.get(`${courseId}:${currentUser.id}`) || null,
    [studentGroupByCourseMap, courseId, currentUser.id]
  );

  const isGroupLeader = Boolean(myGroup && myGroup.leaderId === currentUser.id);
  const leaderName = myGroup
    ? usersById.get(myGroup.leaderId)?.name || "Group Leader"
    : null;

  // Enrich each assignment with O(1) Map acknowledgement lookup & local overdue status
  const enrichedAssignments = useMemo(() => {
    return courseAssignments.map((asg) => {
      const ack =
        asg.submissionType === "Group"
          ? myGroup
            ? groupAckMap.get(`${asg.id}:${myGroup.id}`) || null
            : null
          : individualAckMap.get(`${asg.id}:${currentUser.id}`) || null;

      const isSubmitted = Boolean(ack);
      const isOverdue = isDeadlineOverdue(asg.deadline, isSubmitted);
      const status = isSubmitted
        ? "Submitted"
        : isOverdue
        ? "Overdue"
        : "Pending";

      const acknowledgedByName = ack
        ? usersById.get(ack.acknowledgedBy)?.name || "Leader"
        : null;

      return {
        assignment: asg,
        ack,
        status,
        acknowledgedByName,
      };
    });
  }, [
    courseAssignments,
    myGroup,
    groupAckMap,
    individualAckMap,
    currentUser.id,
    usersById,
  ]);

  const submittedCount = useMemo(
    () =>
      enrichedAssignments.filter((item) => item.status === "Submitted").length,
    [enrichedAssignments]
  );

  // Filter across title + description, status, type, and sort by local deadline
  const filteredAssignments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return enrichedAssignments
      .filter(({ assignment, status }) => {
        const matchesSearch =
          !query ||
          assignment.title.toLowerCase().includes(query) ||
          assignment.description.toLowerCase().includes(query);

        const matchesStatus =
          statusFilter === "All" || status === statusFilter;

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

  if (!course || !isEnrolled) {
    return (
      <div className="space-y-4">
        <Link
          to="/student"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-400 hover:text-indigo-300"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Enrolled Courses
        </Link>
        <EmptyState
          icon={BookOpen}
          title="Course not found"
          description="This course does not exist or you are not enrolled in it."
        />
      </div>
    );
  }

  const handleConfirmAcknowledge = (assignment) => {
    if (assignment.submissionType === "Group") {
      if (!myGroup) return;
      acknowledgeGroup(assignment.id, myGroup.id);
    } else {
      acknowledgeIndividual(assignment.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb Back Navigation */}
      <Link
        to="/student"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-indigo-300 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Enrolled Courses
      </Link>

      {/* Course Header + Progress */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-indigo-950/90 text-indigo-300 border border-indigo-800/70">
              {course.code}
            </span>
            <span className="text-xs text-slate-400">{course.semester}</span>
            {professor && (
              <span className="text-xs text-slate-400">
                • Instructor: <strong className="text-slate-200">{professor.name}</strong>
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-2">
            {course.title}
          </h1>
          <p className="text-sm text-slate-400 mt-1.5 max-w-2xl">
            {course.description}
          </p>
        </div>

        <div className="w-full lg:w-72 shrink-0 bg-slate-950/70 border border-slate-800 rounded-xl p-4">
          <ProgressBar
            completed={submittedCount}
            total={courseAssignments.length}
            label="Course Progress"
            unit="acknowledged"
          />
        </div>
      </section>

      {/* Course Group Status Panel */}
      <CourseGroupBanner
        group={myGroup}
        currentUserId={currentUser.id}
        usersById={usersById}
        availableGroupCount={courseGroups.length}
        onOpenGroupModal={() => setGroupModalOpen(true)}
      />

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

      {/* Assignments Grid */}
      {filteredAssignments.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={
            courseAssignments.length === 0
              ? "No assignments posted yet"
              : "No matching assignments"
          }
          description={
            courseAssignments.length === 0
              ? "Your professor has not published any assignments for this course yet."
              : "Try clearing or adjusting your search and filter criteria."
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredAssignments.map(
            ({ assignment, ack, status, acknowledgedByName }) => (
              <StudentAssignmentCard
                key={assignment.id}
                assignment={assignment}
                status={status}
                ack={ack}
                acknowledgedByName={acknowledgedByName}
                group={myGroup}
                leaderName={leaderName}
                isGroupLeader={isGroupLeader}
                onAcknowledgeClick={setSelectedAssignment}
                onOpenGroupModal={() => setGroupModalOpen(true)}
              />
            )
          )}
        </div>
      )}

      {/* Two-Step Acknowledgement Modal */}
      <TwoStepAcknowledgeModal
        isOpen={Boolean(selectedAssignment)}
        assignment={selectedAssignment}
        group={myGroup}
        onClose={() => setSelectedAssignment(null)}
        onConfirm={handleConfirmAcknowledge}
      />

      {/* Create / Join Group Modal */}
      <GroupModal
        isOpen={groupModalOpen}
        onClose={() => setGroupModalOpen(false)}
        course={course}
      />
    </div>
  );
}