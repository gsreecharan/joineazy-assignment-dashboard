# Joineazy — Student, Group & Assignment Management Portal

A responsive, role-based academic assignment management platform built with **React 19**, **React Router**, and **Tailwind CSS v4** for the Joineazy Frontend Round 2 challenge. It provides isolated **Professor** and **Student** workspaces, course-level navigation, group management, leader-only group acknowledgements, and persistent state via a simulated JWT session and `localStorage`.

## Live Demo
- **Deployed Platform (Vercel):** https://joineazy-assignment-dashboard-nu.vercel.app/
- **Repository:** https://github.com/gsreecharan/joineazy-assignment-dashboard

---

## Tech Stack
- **Frontend:** React 19, Vite 8, React Router v7
- **Styling & Icons:** Tailwind CSS v4, Lucide React
- **State & Persistence:** React Context API + custom `useLocalStorage` hook (versioned `joineazy_v2_*` keys) + simulated JWT token (`HS256`-style base64url payload with expiry)
- **Deployment:** Vercel (Root Directory configured to `/frontend` with SPA fallback rewrites in `frontend/vercel.json`)

---

## Design Choices & Technical Highlights

1. **Course-First Multi-Page Architecture:** Replaced monolithic dashboards with clean client-side routing (`/login`, `/register`, `/professor`, `/professor/courses/:courseId`, `/student`, `/student/courses/:courseId`) guarded by `ProtectedRoute` for strict role isolation.
2. **O(1) Indexed State Lookups & Stable Memoization:** Instead of running nested `.find()` loops inside `.filter()` and `.map()` renders, `AppContext` pre-indexes `users`, `courses`, `groups`, `assignments`, and individual/group `acknowledgements` into memoized JavaScript `Map` structures (`${assignmentId}:${studentId}` and `${assignmentId}:${groupId}`), keeping lookups O(1) and avoiding unstable dependency arrays in `useMemo`.
3. **Timezone-Safe Local Deadline Handling:** `dateUtils.js` parses `YYYY-MM-DDTHH:mm` and date-only strings directly into local browser `Date` objects (`new Date(year, month - 1, day, hours, minutes)`), preventing UTC-midnight parsing bugs (e.g., premature overdue flags at 5:30 AM IST).
4. **Two-Step Acknowledgement & Leader-Only Group Enforcement:** Individual submissions require an explicit two-step modal confirmation and record an ISO timestamp. Group assignments enforce leader-only submission; once acknowledged, every member in that group immediately sees `"Acknowledged by [Leader] on [date and time]"`. Ungrouped students see an actionable prompt to create or join a group in-place.
5. **Responsive Mobile-First Polish:** Adaptive mobile navigation drawer, full title + description search with status/type/deadline filters, overdue visual highlights, empty states, and non-blocking toast confirmations across mobile (`375px`), tablet, and desktop viewports.

---

## Component Structure Diagram

```text
frontend/
├── vercel.json                         # SPA rewrite rules for Vercel client-side routes
└── src/
    ├── main.jsx                        # BrowserRouter + AppProvider root mount
    ├── App.jsx                         # Route definitions & role-based root redirects
    ├── context/
    │   └── AppContext.jsx              # Global state, simulated JWT auth, O(1) Maps, Toasts
    ├── hooks/
    │   └── useLocalStorage.js          # Lazy-initialized persistent localStorage hook
    ├── data/
    │   └── seedData.js                 # Seeded professors, students, courses, groups & tasks
    ├── utils/
    │   ├── authUtils.js                # Simulated JWT encode/decode & token storage
    │   └── dateUtils.js                # Local deadline parsing, overdue checks & formatting
    ├── pages/
    │   ├── LoginPage.jsx               # Validated login + 1-click Demo Access panel
    │   ├── RegisterPage.jsx            # Validated signup with Student/Professor role picker
    │   ├── ProfessorDashboard.jsx      # Professor course cards, metrics & New Course modal
    │   ├── ProfessorCoursePage.jsx     # Assignment CRUD, search/filter & drill-down tracking
    │   ├── StudentDashboard.jsx        # Enrolled semester course cards & progress summary
    │   └── StudentCoursePage.jsx       # Course assignments, group banner & acknowledgements
    └── components/
        ├── Navbar.jsx                  # Responsive topbar + mobile drawer, Reset Demo, Logout
        ├── ProtectedRoute.jsx          # JWT & role route guard
        ├── ToastContainer.jsx          # Dismissible toast notifications
        ├── Modal.jsx                   # Accessible dialog (Escape & backdrop dismiss)
        ├── CourseCard.jsx              # Reusable course summary card
        ├── ProgressBar.jsx             # Completion progress bar with counts
        ├── StatusBadge.jsx             # Status & submission-type badges
        ├── SearchFilterBar.jsx         # Title/description search + status/type/sort filters
        ├── EmptyState.jsx              # Reusable zero-state panel
        ├── AssignmentFormModal.jsx     # Validated Create/Edit assignment modal
        ├── ProfessorAssignmentCard.jsx # Assignment tracking card + submitted/pending roster
        ├── CourseGroupBanner.jsx       # Group members & leader display / Create-Join CTA
        ├── StudentAssignmentCard.jsx   # Individual, Group Leader, Member & No-Group card states
        ├── TwoStepAcknowledgeModal.jsx # Two-step confirmation flow with timestamp recording
        └── GroupModal.jsx              # Create new group (as Leader) or Join existing group
```

---

## Demo Login Details

All seeded accounts share the password **`password123`** (also available via 1-click sign-in buttons on the Login screen):

| Role | Name | Email | Password | Seeded Test Scenario |
| :--- | :--- | :--- | :--- | :--- |
| **Professor** | Prof. Sharma | `sharma@joineazy.edu` | `password123` | Teaches **CS301** & **CS302** with Individual & Group tasks |
| **Professor** | Prof. Rao | `rao@joineazy.edu` | `password123` | Teaches **CS303** (isolated from Prof. Sharma's courses) |
| **Student** | Charan | `charan@joineazy.edu` | `password123` | **Leader** of *Team Alpha* in CS301; **No Group** in CS302; **Member** in CS303 |
| **Student** | Rahul Verma | `rahul@joineazy.edu` | `password123` | Non-leader member of *Team Alpha* in CS301 (verifies leader-only acknowledgement sync) |
| **Student** | Sneha Patel | `sneha@joineazy.edu` | `password123` | Leader of *Team Beta* (CS301) and *Query Ninjas* (CS302) |

> **Tip:** Click **Reset Demo** in the top navigation bar at any time to restore all seeded courses, groups, assignments, and acknowledgements.

---

## Local Setup Steps

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/gsreecharan/joineazy-assignment-dashboard.git](https://github.com/gsreecharan/joineazy-assignment-dashboard.git)
   cd joineazy-assignment-dashboard/frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

---

## Screenshots

### Login & Quick Demo Access
![Login Screen](docs/screenshots/01-login.png)

### Professor Courses Dashboard
![Professor Dashboard](docs/screenshots/02-professor-dashboard.png)

### Professor Assignment Tracking & Drill-Down Roster
![Professor Roster](docs/screenshots/03-professor-roster.png)

### Student Course Page & Group Leader Flow
![Student Group Flow](docs/screenshots/04-student-group-flow.png)

### Student No-Group Prompt & Group Creation/Join
![Student No Group State](docs/screenshots/05-student-no-group.png)