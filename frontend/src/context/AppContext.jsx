import { createContext, useContext, useState, useMemo, useCallback } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import {
  INITIAL_USERS,
  INITIAL_COURSES,
  INITIAL_GROUPS,
  INITIAL_ASSIGNMENTS,
  INITIAL_ACKNOWLEDGEMENTS,
} from "../data/seedData";
import {
  createMockJwt,
  decodeMockJwt,
  getStoredToken,
  saveStoredToken,
  clearStoredToken,
} from "../utils/authUtils";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [users, setUsers] = useLocalStorage("joineazy_v2_users", INITIAL_USERS);
  const [courses, setCourses] = useLocalStorage("joineazy_v2_courses", INITIAL_COURSES);
  const [groups, setGroups] = useLocalStorage("joineazy_v2_groups", INITIAL_GROUPS);
  const [assignments, setAssignments] = useLocalStorage(
    "joineazy_v2_assignments",
    INITIAL_ASSIGNMENTS
  );
  const [acknowledgements, setAcknowledgements] = useLocalStorage(
    "joineazy_v2_acknowledgements",
    INITIAL_ACKNOWLEDGEMENTS
  );

  const [authToken, setAuthToken] = useState(() => {
    const stored = getStoredToken();
    return decodeMockJwt(stored) ? stored : null;
  });

  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message, type = "success") => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  // --- O(1) Memoized Lookup Maps (eliminates nested .find() loops) ---

  const usersById = useMemo(() => {
    const map = new Map();
    for (const user of users) {
      map.set(user.id, user);
    }
    return map;
  }, [users]);

  const coursesById = useMemo(() => {
    const map = new Map();
    for (const course of courses) {
      map.set(course.id, course);
    }
    return map;
  }, [courses]);

  const groupsById = useMemo(() => {
    const map = new Map();
    for (const group of groups) {
      map.set(group.id, group);
    }
    return map;
  }, [groups]);

  const groupsByCourseMap = useMemo(() => {
    const map = new Map();
    for (const group of groups) {
      const list = map.get(group.courseId) || [];
      list.push(group);
      map.set(group.courseId, list);
    }
    return map;
  }, [groups]);

  // Key: `${courseId}:${studentId}` -> Group
  const studentGroupByCourseMap = useMemo(() => {
    const map = new Map();
    for (const group of groups) {
      for (const memberId of group.memberIds) {
        map.set(`${group.courseId}:${memberId}`, group);
      }
    }
    return map;
  }, [groups]);

  const assignmentsByCourseMap = useMemo(() => {
    const map = new Map();
    for (const assignment of assignments) {
      const list = map.get(assignment.courseId) || [];
      list.push(assignment);
      map.set(assignment.courseId, list);
    }
    return map;
  }, [assignments]);

  // Key: `${assignmentId}:${studentId}` -> Acknowledgement
  const individualAckMap = useMemo(() => {
    const map = new Map();
    for (const ack of acknowledgements) {
      if (ack.type === "Individual" && ack.studentId) {
        map.set(`${ack.assignmentId}:${ack.studentId}`, ack);
      }
    }
    return map;
  }, [acknowledgements]);

  // Key: `${assignmentId}:${groupId}` -> Acknowledgement
  const groupAckMap = useMemo(() => {
    const map = new Map();
    for (const ack of acknowledgements) {
      if (ack.type === "Group" && ack.groupId) {
        map.set(`${ack.assignmentId}:${ack.groupId}`, ack);
      }
    }
    return map;
  }, [acknowledgements]);

  const currentUser = useMemo(() => {
    const payload = decodeMockJwt(authToken);
    if (!payload) return null;
    return usersById.get(payload.sub) || null;
  }, [authToken, usersById]);

  // --- Auth Actions ---

  const login = useCallback(
    ({ email, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      const matched = users.find(
        (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
      );

      if (!matched) {
        return { ok: false, error: "Invalid email or password. Please check your credentials." };
      }

      const token = createMockJwt(matched);
      saveStoredToken(token);
      setAuthToken(token);
      addToast(`Signed in as ${matched.name}`);
      return { ok: true, user: matched };
    },
    [users, addToast]
  );

  const register = useCallback(
    ({ name, email, password, role }) => {
      const normalizedEmail = email.trim().toLowerCase();
      const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);
      if (exists) {
        return { ok: false, error: "An account with this email already exists." };
      }

      const newUser = {
        id: `${role}-${Date.now()}`,
        name: name.trim(),
        email: normalizedEmail,
        password,
        role,
      };

      setUsers((prev) => [...prev, newUser]);

      // Automatically enroll new students into active semester courses so their dashboard is immediately usable
      if (role === "student") {
        setCourses((prev) =>
          prev.map((course) => ({
            ...course,
            studentIds: course.studentIds.includes(newUser.id)
              ? course.studentIds
              : [...course.studentIds, newUser.id],
          }))
        );
      }

      const token = createMockJwt(newUser);
      saveStoredToken(token);
      setAuthToken(token);
      addToast(`Account created! Welcome, ${newUser.name}`);
      return { ok: true, user: newUser };
    },
    [users, setUsers, setCourses, addToast]
  );

  const logout = useCallback(() => {
    clearStoredToken();
    setAuthToken(null);
    addToast("You have been logged out.", "info");
  }, [addToast]);

  // --- Professor Course & Assignment Actions ---

  const createCourse = useCallback(
    ({ code, title, semester, description }) => {
      if (!currentUser || currentUser.role !== "professor") return null;

      const allStudentIds = users.filter((u) => u.role === "student").map((u) => u.id);
      const newCourse = {
        id: `course-${Date.now()}`,
        code: code.trim().toUpperCase(),
        title: title.trim(),
        semester: semester.trim() || "Fall 2026",
        description: description.trim(),
        professorId: currentUser.id,
        studentIds: allStudentIds,
      };

      setCourses((prev) => [...prev, newCourse]);
      addToast(`Course ${newCourse.code} created`);
      return newCourse;
    },
    [currentUser, users, setCourses, addToast]
  );

  const saveAssignment = useCallback(
    (assignmentData) => {
      if (!currentUser || currentUser.role !== "professor") return;

      if (assignmentData.id) {
        setAssignments((prev) =>
          prev.map((asg) =>
            asg.id === assignmentData.id ? { ...asg, ...assignmentData } : asg
          )
        );
        addToast(`Updated "${assignmentData.title}"`);
      } else {
        const newAssignment = {
          ...assignmentData,
          id: `asg-${Date.now()}`,
          createdBy: currentUser.id,
        };
        setAssignments((prev) => [newAssignment, ...prev]);
        addToast(`Published "${newAssignment.title}"`);
      }
    },
    [currentUser, setAssignments, addToast]
  );

  const deleteAssignment = useCallback(
    (assignmentId) => {
      setAssignments((prev) => prev.filter((asg) => asg.id !== assignmentId));
      setAcknowledgements((prev) =>
        prev.filter((ack) => ack.assignmentId !== assignmentId)
      );
      addToast("Assignment deleted", "info");
    },
    [setAssignments, setAcknowledgements, addToast]
  );

  // --- Student Group Actions ---

  const createGroup = useCallback(
    ({ courseId, name }) => {
      if (!currentUser || currentUser.role !== "student") {
        return { ok: false, error: "Only students can create groups." };
      }

      const trimmedName = name.trim();
      if (!trimmedName) {
        return { ok: false, error: "Please enter a group name." };
      }

      const existingGroup = studentGroupByCourseMap.get(`${courseId}:${currentUser.id}`);
      if (existingGroup) {
        return { ok: false, error: `You are already a member of "${existingGroup.name}".` };
      }

      const courseGroups = groupsByCourseMap.get(courseId) || [];
      const duplicateName = courseGroups.some(
        (g) => g.name.toLowerCase() === trimmedName.toLowerCase()
      );
      if (duplicateName) {
        return { ok: false, error: "A group with that name already exists in this course." };
      }

      const newGroup = {
        id: `grp-${Date.now()}`,
        courseId,
        name: trimmedName,
        leaderId: currentUser.id,
        memberIds: [currentUser.id],
      };

      setGroups((prev) => [...prev, newGroup]);
      addToast(`Created group "${newGroup.name}" as Group Leader`);
      return { ok: true, group: newGroup };
    },
    [currentUser, studentGroupByCourseMap, groupsByCourseMap, setGroups, addToast]
  );

  const joinGroup = useCallback(
    ({ courseId, groupId }) => {
      if (!currentUser || currentUser.role !== "student") {
        return { ok: false, error: "Only students can join groups." };
      }

      const existingGroup = studentGroupByCourseMap.get(`${courseId}:${currentUser.id}`);
      if (existingGroup) {
        return { ok: false, error: `You are already in "${existingGroup.name}".` };
      }

      const targetGroup = groupsById.get(groupId);
      if (!targetGroup || targetGroup.courseId !== courseId) {
        return { ok: false, error: "Selected group was not found." };
      }

      setGroups((prev) =>
        prev.map((g) =>
          g.id === groupId && !g.memberIds.includes(currentUser.id)
            ? { ...g, memberIds: [...g.memberIds, currentUser.id] }
            : g
        )
      );
      addToast(`Joined group "${targetGroup.name}"`);
      return { ok: true, group: targetGroup };
    },
    [currentUser, studentGroupByCourseMap, groupsById, setGroups, addToast]
  );

  // --- Acknowledgement Actions ---

  const acknowledgeIndividual = useCallback(
    (assignmentId) => {
      if (!currentUser || currentUser.role !== "student") return;
      const key = `${assignmentId}:${currentUser.id}`;
      if (individualAckMap.has(key)) return;

      const record = {
        id: `ack-${Date.now()}`,
        assignmentId,
        type: "Individual",
        studentId: currentUser.id,
        groupId: null,
        acknowledgedBy: currentUser.id,
        acknowledgedAt: new Date().toISOString(),
      };

      setAcknowledgements((prev) => [...prev, record]);
      addToast("Submission acknowledged!");
    },
    [currentUser, individualAckMap, setAcknowledgements, addToast]
  );

  const acknowledgeGroup = useCallback(
    (assignmentId, groupId) => {
      if (!currentUser || currentUser.role !== "student") return;
      const group = groupsById.get(groupId);
      if (!group || group.leaderId !== currentUser.id) {
        addToast("Only the group leader can acknowledge a group assignment.", "error");
        return;
      }

      const key = `${assignmentId}:${groupId}`;
      if (groupAckMap.has(key)) return;

      const record = {
        id: `ack-${Date.now()}`,
        assignmentId,
        type: "Group",
        studentId: null,
        groupId,
        acknowledgedBy: currentUser.id,
        acknowledgedAt: new Date().toISOString(),
      };

      setAcknowledgements((prev) => [...prev, record]);
      addToast(`Group "${group.name}" submission acknowledged!`);
    },
    [currentUser, groupsById, groupAckMap, setAcknowledgements, addToast]
  );

  const resetDemoData = useCallback(() => {
    setUsers(INITIAL_USERS);
    setCourses(INITIAL_COURSES);
    setGroups(INITIAL_GROUPS);
    setAssignments(INITIAL_ASSIGNMENTS);
    setAcknowledgements(INITIAL_ACKNOWLEDGEMENTS);

    // If current user was a newly registered account, sign out cleanly
    if (currentUser && !INITIAL_USERS.some((u) => u.id === currentUser.id)) {
      clearStoredToken();
      setAuthToken(null);
    }

    addToast("Demo data restored to defaults", "info");
  }, [
    currentUser,
    setUsers,
    setCourses,
    setGroups,
    setAssignments,
    setAcknowledgements,
    addToast,
  ]);

  const value = useMemo(
    () => ({
      users,
      courses,
      groups,
      assignments,
      acknowledgements,
      currentUser,
      isAuthenticated: Boolean(currentUser),
      toasts,
      usersById,
      coursesById,
      groupsById,
      groupsByCourseMap,
      studentGroupByCourseMap,
      assignmentsByCourseMap,
      individualAckMap,
      groupAckMap,
      login,
      register,
      logout,
      createCourse,
      saveAssignment,
      deleteAssignment,
      createGroup,
      joinGroup,
      acknowledgeIndividual,
      acknowledgeGroup,
      resetDemoData,
      addToast,
      dismissToast,
    }),
    [
      users,
      courses,
      groups,
      assignments,
      acknowledgements,
      currentUser,
      toasts,
      usersById,
      coursesById,
      groupsById,
      groupsByCourseMap,
      studentGroupByCourseMap,
      assignmentsByCourseMap,
      individualAckMap,
      groupAckMap,
      login,
      register,
      logout,
      createCourse,
      saveAssignment,
      deleteAssignment,
      createGroup,
      joinGroup,
      acknowledgeIndividual,
      acknowledgeGroup,
      resetDemoData,
      addToast,
      dismissToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside an AppProvider");
  }
  return ctx;
}