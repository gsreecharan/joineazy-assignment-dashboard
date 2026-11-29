export const INITIAL_USERS = [
  // Professors
  {
    id: "prof-1",
    name: "Prof. Sharma",
    email: "sharma@joineazy.edu",
    password: "password123",
    role: "professor",
  },
  {
    id: "prof-2",
    name: "Prof. Rao",
    email: "rao@joineazy.edu",
    password: "password123",
    role: "professor",
  },

  // Students
  {
    id: "student-1",
    name: "Charan",
    email: "charan@joineazy.edu",
    password: "password123",
    role: "student",
  },
  {
    id: "student-2",
    name: "Rahul Verma",
    email: "rahul@joineazy.edu",
    password: "password123",
    role: "student",
  },
  {
    id: "student-3",
    name: "Sneha Patel",
    email: "sneha@joineazy.edu",
    password: "password123",
    role: "student",
  },
  {
    id: "student-4",
    name: "Priya Nair",
    email: "priya@joineazy.edu",
    password: "password123",
    role: "student",
  },
  {
    id: "student-5",
    name: "Amit Kumar",
    email: "amit@joineazy.edu",
    password: "password123",
    role: "student",
  },
];

export const INITIAL_COURSES = [
  {
    id: "course-cs301",
    code: "CS301",
    title: "Full-Stack Web Engineering",
    semester: "Fall 2026",
    description:
      "Modern React architectures, RESTful API design, state optimization, and responsive frontend engineering.",
    professorId: "prof-1",
    studentIds: ["student-1", "student-2", "student-3", "student-4", "student-5"],
  },
  {
    id: "course-cs302",
    code: "CS302",
    title: "Database Systems & Indexing",
    semester: "Fall 2026",
    description:
      "Schema modeling, MongoDB aggregation pipelines, compound indexing, and query latency profiling.",
    professorId: "prof-1",
    studentIds: ["student-1", "student-2", "student-3", "student-5"],
  },
  {
    id: "course-cs303",
    code: "CS303",
    title: "Cloud & DevOps Fundamentals",
    semester: "Fall 2026",
    description:
      "CI/CD workflows, static edge deployments, environment configuration, and observability.",
    professorId: "prof-2",
    studentIds: ["student-1", "student-2", "student-4"],
  },
];

export const INITIAL_GROUPS = [
  {
    id: "grp-1",
    courseId: "course-cs301",
    name: "Team Alpha",
    leaderId: "student-1", // Charan is Leader
    memberIds: ["student-1", "student-2"], // Charan + Rahul
  },
  {
    id: "grp-2",
    courseId: "course-cs301",
    name: "Team Beta",
    leaderId: "student-3", // Sneha is Leader
    memberIds: ["student-3", "student-5"], // Sneha + Amit
  },
  {
    id: "grp-3",
    courseId: "course-cs302",
    name: "Query Ninjas",
    leaderId: "student-3", // Sneha is Leader (Charan can join or create his own in CS302)
    memberIds: ["student-3", "student-5"],
  },
  {
    id: "grp-4",
    courseId: "course-cs303",
    name: "Cloud Builders",
    leaderId: "student-4", // Priya is Leader
    memberIds: ["student-4", "student-1"], // Priya + Charan (Charan is non-leader member)
  },
];

export const INITIAL_ASSIGNMENTS = [
  {
    id: "asg-101",
    courseId: "course-cs301",
    title: "MERN Stack REST API Design",
    description:
      "Design RESTful CRUD routes with Express, Node.js, and Mongoose validation. Upload the Postman collection and source zip to OneDrive.",
    deadline: "2026-12-05T23:59",
    oneDriveLink: "https://onedrive.live.com/?id=cs301-rest-api",
    submissionType: "Individual",
    createdBy: "prof-1",
  },
  {
    id: "asg-102",
    courseId: "course-cs301",
    title: "Collaborative React Dashboard Sprint",
    description:
      "Work with your course group to modularize a role-based dashboard with React Router, memoized lookups, and responsive Tailwind layouts.",
    deadline: "2026-12-08T18:00",
    oneDriveLink: "https://onedrive.live.com/?id=cs301-react-sprint",
    submissionType: "Group",
    createdBy: "prof-1",
  },
  {
    id: "asg-103",
    courseId: "course-cs301",
    title: "Accessible Form & Modal Audit",
    description:
      "Audit keyboard focus traps, form validation messages, and ARIA landmarks across all modal dialogs.",
    deadline: "2026-11-26T23:59", // Intentionally overdue for demo visibility
    oneDriveLink: "https://onedrive.live.com/?id=cs301-a11y-audit",
    submissionType: "Individual",
    createdBy: "prof-1",
  },
  {
    id: "asg-201",
    courseId: "course-cs302",
    title: "Compound Index Benchmark Lab",
    description:
      "Compare collection scans vs. compound indexes on 100k records using MongoDB explain() plans and submit your group report.",
    deadline: "2026-12-10T23:59",
    oneDriveLink: "https://onedrive.live.com/?id=cs302-indexing-lab",
    submissionType: "Group",
    createdBy: "prof-1",
  },
  {
    id: "asg-202",
    courseId: "course-cs302",
    title: "Relational Normalization Worksheet",
    description:
      "Normalize the provided e-commerce schema up to 3NF and include ER diagrams in PDF format.",
    deadline: "2026-12-03T17:00",
    oneDriveLink: "https://onedrive.live.com/?id=cs302-normalization",
    submissionType: "Individual",
    createdBy: "prof-1",
  },
  {
    id: "asg-301",
    courseId: "course-cs303",
    title: "Zero-Downtime Deployment Pipeline",
    description:
      "Configure preview builds, SPA rewrite rules, and automated environment variable checks for a team web service.",
    deadline: "2026-12-12T20:00",
    oneDriveLink: "https://onedrive.live.com/?id=cs303-deployment",
    submissionType: "Group",
    createdBy: "prof-2",
  },
];

export const INITIAL_ACKNOWLEDGEMENTS = [
  // Individual acknowledgements for asg-101
  {
    id: "ack-1",
    assignmentId: "asg-101",
    type: "Individual",
    studentId: "student-1",
    groupId: null,
    acknowledgedBy: "student-1",
    acknowledgedAt: "2026-11-28T10:15:00.000Z",
  },
  {
    id: "ack-2",
    assignmentId: "asg-101",
    type: "Individual",
    studentId: "student-3",
    groupId: null,
    acknowledgedBy: "student-3",
    acknowledgedAt: "2026-11-28T14:40:00.000Z",
  },
  {
    id: "ack-3",
    assignmentId: "asg-101",
    type: "Individual",
    studentId: "student-5",
    groupId: null,
    acknowledgedBy: "student-5",
    acknowledgedAt: "2026-11-28T16:05:00.000Z",
  },

  // Group acknowledgement for asg-102 (Team Beta submitted; Team Alpha still pending for live demo)
  {
    id: "ack-4",
    assignmentId: "asg-102",
    type: "Group",
    studentId: null,
    groupId: "grp-2",
    acknowledgedBy: "student-3",
    acknowledgedAt: "2026-11-29T05:30:00.000Z",
  },

  // Individual acknowledgement for overdue asg-103 (Sneha submitted; Charan still overdue)
  {
    id: "ack-5",
    assignmentId: "asg-103",
    type: "Individual",
    studentId: "student-3",
    groupId: null,
    acknowledgedBy: "student-3",
    acknowledgedAt: "2026-11-26T16:20:00.000Z",
  },

  // Group acknowledgement for asg-301 (Priya acknowledged for Cloud Builders -> Charan sees leader message)
  {
    id: "ack-6",
    assignmentId: "asg-301",
    type: "Group",
    studentId: null,
    groupId: "grp-4",
    acknowledgedBy: "student-4",
    acknowledgedAt: "2026-11-28T12:10:00.000Z",
  },
];