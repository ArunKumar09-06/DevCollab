# DevCollab

**Collaborate better. Deliver together.**

DevCollab is a full-stack, multi-tenant **Project & Team Management System** built with **React, Vite, Node.js, Express.js, and MongoDB**. It lets organizations isolate their workspaces, assemble teams, attach teams to projects, assign tasks with verified team ownership, and track delivery progress through clean Kanban and table workflows.

---

## Table of Contents

1. [High-Level Project Architecture](#1-high-level-project-architecture)
2. [Tech Stack](#2-tech-stack)
3. [Repository Structure](#3-repository-structure)
4. [Database Architecture & ER Diagram](#4-database-architecture--er-diagram)
5. [Backend Architecture & Request Lifecycle](#5-backend-architecture--request-lifecycle)
6. [Backend API Route Reference](#6-backend-api-route-reference)
7. [Frontend Architecture & Module Guide](#7-frontend-architecture--module-guide)
8. [Authentication, Authorization & Business Rules](#8-authentication-authorization--business-rules)
9. [Local Development Setup](#9-local-development-setup)
10. [Deployment Guide (Vercel + Render + MongoDB Atlas)](#10-deployment-guide-vercel--render--mongodb-atlas)

---

## 1. High-Level Project Architecture

DevCollab follows a decoupled **Client–Server (SPA + REST API)** architecture where all browser requests communicate with the Express API using credentialed HTTP-only JWT cookies.

```mermaid
flowchart LR
    subgraph Client["Frontend — React 18 + Vite (Vercel)"]
        UI["Pages & Reusable UI Components"]
        CTX["AuthContext & ToastContext"]
        API["Axios API Layer\n(withCredentials: true)"]
        UI --> CTX
        UI --> API
    end

    subgraph Server["Backend — Node.js + Express 5 (Render)"]
        MW["CORS · JSON · Cookie Parser · Static Files"]
        AUTH["Auth & RBAC Middlewares\n(authenticateUser, ensureOrganization, authorizeAdmin)"]
        ROUTES["REST Route Modules"]
        CTRL["Controllers & Business Rules"]
        UPLOAD["Multer Disk Storage\n(Profile Pictures, max 5 MB)"]
        MW --> AUTH --> ROUTES --> CTRL
        ROUTES --> UPLOAD
    end

    subgraph Data["Database — MongoDB Atlas"]
        MODELS["Mongoose ODM\n(8 Collections + Indexes)"]
        DB[("MongoDB Cluster")]
        MODELS --> DB
    end

    API <-->|"HTTPS / JSON + HTTP-only JWT Cookie"| MW
    CTRL <--> MODELS
```

### Core Architectural Principles
- **Organization-scoped multi-tenancy:** Every project, team, task, and leave request is tied to an `organizationId`, and every protected controller filters queries by `req.currentUser.organizationId`.
- **Strict team–project–task coupling:** A task can only be assigned to a user who belongs to **a team currently attached to that project**.
- **Stateless cookie-based auth:** Signed JWTs (7-day expiry) are stored in HTTP-only cookies so client-side JavaScript cannot read or tamper with session tokens.
- **Role-based governance:** Admins create/manage organizations, invite codes, leave approvals, projects, teams, team rosters, and team–project attachments. Members view workspace resources, update tasks, and manage their own profile.

---

## 2. Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, React Router v6, Axios, Lucide React, CSS Custom Properties (`Inter` + `JetBrains Mono`) |
| **Backend** | Node.js, Express 5, Mongoose 9, JSON Web Token (`jsonwebtoken`), `bcrypt`, `cookie-parser`, `cors`, `multer`, `dotenv` |
| **Database** | MongoDB Atlas (Mongoose ODM with compound & partial unique indexes) |
| **Hosting** | Frontend: **Vercel** (`vercel.json` SPA rewrites) · Backend: **Render** · Database: **MongoDB Atlas** |

*(Note: `socket.io` is currently listed in `backend/package.json` dependencies but is not wired into active request handling.)*

---

## 3. Repository Structure

```text
.
├── backend/
│   ├── public/
│   │   ├── default/                     # Default profile & company logo assets
│   │   └── uploads/profilePictures/     # Uploaded user profile images (served statically)
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                    # MongoDB connection helper (MONGO_URL)
│   │   ├── controllers/
│   │   │   ├── user.controller.js       # Register, login, logout, /me, profile picture
│   │   │   ├── organization.controller.js # Org CRUD, invite code join, leave request lifecycle
│   │   │   ├── team.controller.js       # Team CRUD
│   │   │   ├── teamMember.controller.js # Add/list/remove members in a team
│   │   │   ├── project.controller.js    # Project CRUD
│   │   │   ├── teamProject.controller.js # Attach/list/detach teams on projects
│   │   │   └── task.controller.js       # Task CRUD, status updates, verified reassignment
│   │   ├── middlewares/
│   │   │   ├── auth.js                  # JWT cookie verification (authenticateUser)
│   │   │   ├── authorize.js             # attachCurrentUser, authorizeAdmin, ensureOrganization
│   │   │   └── multer.js                # Image upload filter, naming, and 5 MB limit
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Organization.js
│   │   │   ├── OrganizationLeaveRequest.js
│   │   │   ├── Team.js
│   │   │   ├── TeamMember.js
│   │   │   ├── Project.js
│   │   │   ├── TeamProject.js
│   │   │   └── Task.js
│   │   ├── routes/
│   │   │   ├── user.route.js
│   │   │   ├── organization.routes.js
│   │   │   ├── team.routes.js
│   │   │   ├── teamMember.routes.js
│   │   │   ├── project.routes.js
│   │   │   ├── teamProject.routes.js
│   │   │   └── task.routes.js
│   │   ├── app.js                       # Express app, CORS, middleware, route mounts, error handler
│   │   └── server.js                    # Env boot, DB connection, HTTP listener (0.0.0.0)
│   ├── .env                             # Local secrets (git-ignored)
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── favicon.svg                  # DevCollab brand mark
│   ├── src/
│   │   ├── api/                         # Centralized Axios client & resource modules
│   │   │   ├── client.js
│   │   │   ├── authApi.js
│   │   │   ├── orgApi.js
│   │   │   ├── teamApi.js
│   │   │   ├── projectApi.js
│   │   │   ├── taskApi.js
│   │   │   └── index.js
│   │   ├── components/                  # Reusable UI components & shell
│   │   │   ├── Avatar.jsx
│   │   │   ├── BrandLogo.jsx
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── DropdownMenu.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── ErrorState.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProgressBar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Skeleton.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx          # Session hydration, role flags, org state
│   │   │   └── ToastContext.jsx         # Global toast notification queue
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── SignupPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── ProjectsPage.jsx
│   │   │   ├── ProjectDetailsPage.jsx
│   │   │   ├── TeamsPage.jsx
│   │   │   ├── TeamDetailPage.jsx
│   │   │   ├── MyTasksPage.jsx
│   │   │   ├── OrganizationPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── utils/
│   │   │   └── helpers.js               # Media URLs, date formatting, overdue checks, sort ranks
│   │   ├── App.jsx                      # Route table, PrivateRoute & PublicRoute guards
│   │   ├── index.css                    # Design tokens, layout & component styles
│   │   └── main.jsx                     # React root mount
│   ├── index.html
│   ├── vercel.json                      # SPA rewrite rule for Vercel
│   ├── vite.config.js                   # Dev server & /api, /uploads proxy
│   ├── .env.example
│   ├── README.md                        # Frontend-specific overview
│   └── package.json
│
└── README.md                            # Complete project documentation (this file)
```

---

## 4. Database Architecture & ER Diagram

MongoDB stores **8 normalized Mongoose collections** connected via `ObjectId` references, with junction collections (`TeamMember`, `TeamProject`) enforcing unique many-to-many relationships.

```mermaid
erDiagram
    ORGANIZATION ||--o{ USER : "has members"
    ORGANIZATION ||--o{ TEAM : "owns"
    ORGANIZATION ||--o{ PROJECT : "owns"
    ORGANIZATION ||--o{ TASK : "scopes"
    ORGANIZATION ||--o{ ORGANIZATION_LEAVE_REQUEST : "tracks"

    USER ||--o{ TEAM_MEMBER : "joins"
    TEAM ||--o{ TEAM_MEMBER : "contains"

    TEAM ||--o{ TEAM_PROJECT : "assigned to"
    PROJECT ||--o{ TEAM_PROJECT : "links"

    PROJECT ||--o{ TASK : "contains"
    USER ||--o{ TASK : "assignedTo / createdBy"
    USER ||--o{ ORGANIZATION_LEAVE_REQUEST : "submits"

    ORGANIZATION {
        ObjectId _id PK
        string orgName "5-30 chars, required"
        string description "required"
        string orgLogo "default company logo"
        ObjectId createdBy FK "ref User"
        string inviteCode "unique sparse uppercase"
        date createdAt
        date updatedAt
    }

    USER {
        ObjectId _id PK
        string name "3-30 chars, required"
        string email "unique lowercase, required"
        string password "bcrypt hash, min 6"
        ObjectId organizationId FK "ref Organization, nullable"
        string profilePicture "default profile png"
        string role "admin | member"
        date createdAt
        date updatedAt
    }

    TEAM {
        ObjectId _id PK
        string teamName "3-30 chars, required"
        string description "max 200 chars"
        ObjectId organizationId FK "ref Organization, indexed"
        ObjectId createdBy FK "ref User"
        date createdAt
        date updatedAt
    }

    TEAM_MEMBER {
        ObjectId _id PK
        ObjectId teamId FK "ref Team"
        ObjectId userId FK "ref User"
        date joinedAt
        date createdAt
        date updatedAt
    }

    PROJECT {
        ObjectId _id PK
        string projectName "5-30 chars, required"
        string description "5-200 chars, required"
        ObjectId organizationId FK "ref Organization, indexed"
        ObjectId createdBy FK "ref User"
        string status "Active | Completed"
        date createdAt
        date updatedAt
    }

    TEAM_PROJECT {
        ObjectId _id PK
        ObjectId teamId FK "ref Team"
        ObjectId projectId FK "ref Project"
        date createdAt
        date updatedAt
    }

    TASK {
        ObjectId _id PK
        string name "5-30 chars, required"
        string description "5-200 chars, required"
        ObjectId projectId FK "ref Project, indexed"
        ObjectId organizationId FK "ref Organization, indexed"
        ObjectId createdBy FK "ref User"
        ObjectId assignedTo FK "ref User, indexed"
        string status "Todo | In-progress | Completed"
        string priority "Low | Medium | High"
        date dueDate "optional"
        date createdAt
        date updatedAt
    }

    ORGANIZATION_LEAVE_REQUEST {
        ObjectId _id PK
        ObjectId organizationId FK "ref Organization"
        ObjectId userId FK "ref User"
        string status "pending | approved | rejected"
        date reviewedAt "nullable"
        date createdAt
        date updatedAt
    }
```

### Collection Details & Indexes

| Collection / Model | Purpose | Key Constraints & Indexes |
| --- | --- | --- |
| **User** (`User.js`) | Registered accounts, credentials, role, and org affiliation | `email` unique + lowercase; `role ∈ ["admin", "member"]` (default `"member"`); `organizationId` defaults to `null` until user creates/joins an org |
| **Organization** (`Organization.js`) | Tenant workspace root | `orgName` 5–30 chars; `inviteCode` unique sparse uppercase (8-char join code shared by admins) |
| **OrganizationLeaveRequest** (`OrganizationLeaveRequest.js`) | Workflow allowing members to request departure from an org | Partial unique index `{ organizationId: 1, userId: 1, status: 1 }` where `status: "pending"` prevents duplicate active requests |
| **Team** (`Team.js`) | Functional squads inside an organization | `teamName` 3–30 chars; `description` max 200 chars; indexed on `{ organizationId: 1 }` |
| **TeamMember** (`TeamMember.js`) | Junction table mapping users ↔ teams | Compound unique index `{ teamId: 1, userId: 1 }` prevents duplicate memberships |
| **Project** (`Project.js`) | Project initiatives owned by an organization | `projectName` 5–30 chars; `description` 5–200 chars; `status ∈ ["Active", "Completed"]`; indexed on `{ organizationId: 1 }` |
| **TeamProject** (`TeamProject.js`) | Junction table mapping teams ↔ projects | Compound unique index `{ teamId: 1, projectId: 1 }` prevents duplicate attachments |
| **Task** (`Task.js`) | Individual work items inside a project | `status ∈ ["Todo", "In-progress", "Completed"]`; `priority ∈ ["Low", "Medium", "High"]`; indexed on `projectId`, `assignedTo`, and `organizationId` |

---

## 5. Backend Architecture & Request Lifecycle

Every incoming API call passes through the following pipeline defined in [app.js](backend/src/app.js):

1. **Global Middleware:**
   - `cors` (configured with `credentials: true` and explicit frontend origins)
   - `express.static("public")` (serves `/default/*` and `/uploads/profilePictures/*`)
   - `express.json()`, `cookie-parser`, `express.urlencoded({ extended: true })`
2. **Route-Level Auth & Guard Chain:**
   - `authenticateUser` ([auth.js](backend/src/middlewares/auth.js)): Reads `req.cookies.token`, verifies signature with `process.env.JWT_SECRET`, and attaches `{ id, email, role }` to `req.user`. Returns `401` if missing/invalid.
   - `ensureOrganization` ([authorize.js](backend/src/middlewares/authorize.js)): Loads full user document into `req.currentUser` and verifies `req.currentUser.organizationId` is non-null (`403` otherwise).
   - `authorizeAdmin` ([authorize.js](backend/src/middlewares/authorize.js)): Verifies `req.currentUser.role === "admin"` (`403` otherwise).
3. **Upload Middleware** ([multer.js](backend/src/middlewares/multer.js)):
   - Disk storage under `backend/public/uploads/profilePictures/`
   - Accepts `JPEG`, `JPG`, `PNG`, `WEBP` up to **5 MB**
   - Generates unique filenames: `<timestamp>-<random>.<ext>`
4. **Controllers:** Validate inputs, enforce tenant isolation (`organizationId`), verify cross-entity rules (e.g. `validateTaskAssignment`), persist via Mongoose, and return uniform JSON envelopes:
   ```json
   { "success": true, "message": "...", "data": { ... } }
   ```
5. **Global Error Handler:** Logs errors and returns `{ success: false, message }` with appropriate HTTP status.

---

## 6. Backend API Route Reference

Base URL: `http://localhost:5000` (health check `GET /` returns `{ success: true, message: "Project Management System API is running" }`).

### Authentication & User (`/api/auth`)

| Method | Endpoint | Auth / Guard | Body / Form Data | Purpose |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | `{ name, email, password, role?, organizationId? }` | Create user account (bcrypt-hashed password) |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | Verify credentials & issue 7-day HTTP-only JWT cookie |
| `POST` | `/api/auth/logout` | Public | — | Clear `token` cookie |
| `GET` | `/api/auth/me` | `authenticateUser` | — | Return current user with populated `organizationId` |
| `PATCH` | `/api/auth/profile-picture` | `authenticateUser` + `upload.single("profilePicture")` | `multipart/form-data` | Upload new avatar image and save path |

### Organizations (`/api/organizations`)

All routes require `authenticateUser`.

| Method | Endpoint | Additional Guard | Body | Purpose |
| --- | --- | --- | --- | --- |
| `POST` | `/api/organizations` | — | `{ orgName, description }` | Create org, assign creator as `admin`, generate invite code |
| `POST` | `/api/organizations/join` | — | `{ inviteCode }` | Join existing org using its 8-char code |
| `GET` | `/api/organizations/me` | `ensureOrganization` | — | Get current user's organization profile |
| `PATCH` | `/api/organizations/me` | `ensureOrganization`, `authorizeAdmin` | `{ orgName?, description? }` | Update organization details |
| `GET` | `/api/organizations/members` | `ensureOrganization` | — | List all users in the organization |
| `POST` | `/api/organizations/leave-requests` | — | — | Member requests to leave current org |
| `GET` | `/api/organizations/leave-requests/me` | — | — | Member checks status of their leave request |
| `GET` | `/api/organizations/leave-requests` | `ensureOrganization`, `authorizeAdmin` | — | Admin lists pending leave requests |
| `PATCH` | `/api/organizations/leave-requests/:requestId` | `ensureOrganization`, `authorizeAdmin` | `{ decision: "approve" \| "reject" }` | Approve (releases member & cleans memberships) or reject request |

### Teams (`/api/teams`) & Team Members (`/api/teammembers`)

All routes require `authenticateUser` + `ensureOrganization`.

| Method | Endpoint | Additional Guard | Body | Purpose |
| --- | --- | --- | --- | --- |
| `POST` | `/api/teams` | `authorizeAdmin` | `{ teamName, description? }` | Create a team |
| `GET` | `/api/teams` | — | — | List all teams in organization |
| `GET` | `/api/teams/:teamId` | — | — | Get team details |
| `PATCH` | `/api/teams/:teamId` | `authorizeAdmin` | `{ teamName?, description? }` | Update team |
| `DELETE` | `/api/teams/:teamId` | `authorizeAdmin` | — | Delete team & associated links |
| `POST` | `/api/teammembers/:teamId/members/:userId` | `authorizeAdmin` | — | Add org member to team |
| `GET` | `/api/teammembers/:teamId/members` | — | — | List populated members in team |
| `DELETE` | `/api/teammembers/:teamId/members/:userId` | `authorizeAdmin` | — | Remove member from team |

### Projects (`/api/projects`) & Team Attachments (`/api/teamprojects`)

All routes require `authenticateUser` + `ensureOrganization`.

| Method | Endpoint | Additional Guard | Body | Purpose |
| --- | --- | --- | --- | --- |
| `POST` | `/api/projects` | `authorizeAdmin` | `{ projectName, description }` | Create project (`status` defaults to `"Active"`) |
| `GET` | `/api/projects` | — | — | List all projects in organization |
| `GET` | `/api/projects/:projectId` | — | — | Get single project details |
| `PATCH` | `/api/projects/:projectId` | `authorizeAdmin` | `{ projectName?, description?, status? }` | Update project info or status |
| `POST` | `/api/teamprojects/:projectId/teams/:teamId` | `authorizeAdmin` | — | Attach team to project |
| `GET` | `/api/teamprojects/:projectId/teams` | — | — | List teams attached to project |
| `DELETE` | `/api/teamprojects/:projectId/teams/:teamId` | `authorizeAdmin` | — | Detach team from project |

### Tasks (`/api`)

All routes require `authenticateUser` + `ensureOrganization`.

| Method | Endpoint | Body | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/projects/:projectId/tasks` | `{ name, description, assignedTo, priority?, dueDate? }` | Create task (validates assignee belongs to a team attached to the project) |
| `GET` | `/api/projects/:projectId/tasks` | — | List all tasks for a project |
| `GET` | `/api/tasks/my` | — | List all tasks assigned to the logged-in user |
| `GET` | `/api/tasks/:taskId` | — | Fetch single task details |
| `PATCH` | `/api/tasks/:taskId` | `{ name?, description?, priority?, dueDate? }` | Update task details |
| `PATCH` | `/api/tasks/:taskId/status` | `{ status: "Todo" \| "In-progress" \| "Completed" }` | Move task across Kanban statuses |
| `PATCH` | `/api/tasks/:taskId/assign` | `{ assignedTo }` | Reassign task (re-runs team attachment validation) |
| `DELETE` | `/api/tasks/:taskId` | — | Delete task |

---

## 7. Frontend Architecture & Module Guide

The frontend is a React 18 SPA bundled with Vite, styled with centralized CSS design tokens (`frontend/src/index.css`) using the **Inter** typeface and an Indigo (`#4F46E5`) + crisp neutral palette (`#F8FAFC` / `#FFFFFF` / `#0F172A` / `#64748B` / `#E2E8F0`).

### A. API Service Layer (`frontend/src/api/`)
- **`client.js`** — Single Axios instance using `VITE_API_URL` (fallback `http://localhost:5000`), `withCredentials: true`, and a response interceptor that unwraps backend error messages cleanly into `Error` instances.
- **`authApi.js`** — Register, login, logout, current user (`/me`), and multipart profile picture upload.
- **`orgApi.js`** — Org creation, invite code join, details fetch/update, members directory, and leave request endpoints.
- **`teamApi.js`** — Team CRUD and team member roster operations.
- **`projectApi.js`** — Project CRUD and team–project attach/detach calls.
- **`taskApi.js`** — Task CRUD, personal task queue (`/tasks/my`), status updates, and task reassignment.
- **`index.js`** — Barrel export for clean imports across pages and contexts.

### B. State & Context Layer (`frontend/src/context/`)
- **`AuthContext.jsx`** — Hydrates the current user via `/api/auth/me` on mount; exposes `user`, `loading`, `isAuthenticated`, `isAdmin`, `hasOrg`, `login`, `register`, `logout`, `refetchUser`, and `updateUser` (safely preserves populated `organizationId` during partial updates).
- **`ToastContext.jsx`** — Global non-blocking notification stack (`success`, `error`, `info`) with auto-dismiss and ARIA live announcements.

### C. Routing & Guards (`frontend/src/App.jsx`)
- **`PublicRoute`** — Redirects authenticated users straight to `/dashboard` (used on `/login` and `/register`).
- **`PrivateRoute`** — Waits for session check, redirects unauthenticated users to `/login` (preserving return location), and wraps authenticated pages inside the `Layout` shell.
- React Router v7 future flags (`v7_startTransition`, `v7_relativeSplatPath`) enabled.

| Route | Guard | Page Module | Key Capabilities |
| --- | --- | --- | --- |
| `/` | Public | `LandingPage.jsx` | Product overview, capabilities, workflow steps, illustrative board preview |
| `/login` | `PublicRoute` | `LoginPage.jsx` | Split-screen sign-in, inline validation, password visibility toggle |
| `/register` | `PublicRoute` | `SignupPage.jsx` | Split-screen registration, validation rules matching backend, auto sign-in |
| `/dashboard` | `PrivateRoute` | `DashboardPage.jsx` | Real-time KPIs, per-project progress bars, SVG task distribution donut chart (Workspace vs. Mine), upcoming/overdue deadlines, recent activity |
| `/projects` | `PrivateRoute` | `ProjectsPage.jsx` | Grid/table toggle, search, status filters, progress bars, team counts, admin create/edit modals |
| `/projects/:projectId` | `PrivateRoute` | `ProjectDetailsPage.jsx` | Project summary & completion bar, Kanban Board / List view toggle, search & priority filter, overdue highlighting, create/edit/reassign/delete tasks, attach/detach teams |
| `/teams` | `PrivateRoute` | `TeamsPage.jsx` | Team cards with member counts & avatar preview stacks, search, admin create/edit/delete |
| `/teams/:teamId` | `PrivateRoute` | `TeamDetailPage.jsx` | Team roster table, search, role badges, admin add/remove members |
| `/tasks` | `PrivateRoute` | `MyTasksPage.jsx` | Personal task queue KPIs, status/priority filters, search, sorting, List/Table toggle, overdue indicators, inline status updates |
| `/organization` | `PrivateRoute` | `OrganizationPage.jsx` | Create/Join onboarding (if no org), profile & one-click copy invite code (admin), member directory, leave request approval (admin) / request-to-leave (member) |
| `/profile` | `PrivateRoute` | `ProfilePage.jsx` | Avatar upload with preview, account/role/organization details, active session sign-out |
| `*` | Public | `NotFoundPage.jsx` | Branded 404 fallback |

### D. Reusable UI Components (`frontend/src/components/`)
- **`Layout.jsx` & `Sidebar.jsx`** — Collapsible desktop sidebar (`localStorage` key: `devcollab_sidebar_collapsed`), mobile slide-over drawer, sticky top bar with dynamic breadcrumbs, contextual quick action, and profile dropdown.
- **`BrandLogo.jsx`** — Minimalist interlocking-nodes DevCollab SVG logo mark & wordmark (`dark` / `light` tones).
- **`StatusBadge.jsx`** — Accessible `TaskStatusBadge`, `ProjectStatusBadge`, `PriorityBadge`, and `RoleBadge` using icons + text (never relying solely on color).
- **`ProgressBar.jsx`** — Linear progress indicator with `role="progressbar"` semantics.
- **`Avatar.jsx`** — Resolves relative backend media paths, renders initials with deterministic palette fallback.
- **`Modal.jsx` & `ConfirmDialog.jsx`** — Accessible dialogs (`role="dialog"`, `aria-modal`, `aria-labelledby`, Escape key & backdrop click dismissal).
- **`DropdownMenu.jsx`** — Accessible menu with keyboard Escape & outside-click close.
- **`Skeleton.jsx`** — Loading placeholders (`SkeletonBlock`, `CardGridSkeleton`, `DashboardSkeleton`, `TableSkeleton`).
- **`EmptyState.jsx`, `ErrorState.jsx`, `LoadingSpinner.jsx`** — Consistent feedback states across all routes.
- **`Navbar.jsx` & `Footer.jsx`** — Public landing navigation and footer.

### E. Utilities (`frontend/src/utils/helpers.js`)
- `getApiBaseUrl()` / `resolveMediaUrl()` — Safe backend origin resolution from `VITE_API_URL`
- `isTaskOverdue()` / `isTaskDueSoon()` — End-of-day date comparisons excluding completed tasks
- `formatShortDate()` / `formatFullDate()` / `formatRelativeTime()` — Human-readable dates
- `PRIORITY_RANK` / `STATUS_RANK` — Deterministic client-side sorting weights

---

## 8. Authentication, Authorization & Business Rules

1. **Password Hashing:** All user passwords are hashed with `bcrypt` (10 salt rounds).
2. **JWT Cookie Sessions:** Signed with `process.env.JWT_SECRET` (7-day expiry) and set with `httpOnly: true`.
3. **Tenant Isolation:** Every project, team, task, member, and leave-request query scopes by `req.currentUser.organizationId`.
4. **Validated Task Assignments:** `validateTaskAssignment` in [task.controller.js](backend/src/controllers/task.controller.js) guarantees:
   - Assignee exists and belongs to the same organization.
   - At least one team is attached to the target project.
   - Assignee is an active member of at least one attached team.
5. **Single Pending Leave Request:** Enforced at the MongoDB index level via a partial unique index.
6. **Input Validation Parity:** Both frontend forms and backend controllers enforce field lengths (`name` 3–30, `orgName` 5–30, `teamName` 3–30, `projectName` 5–30, `task.name` 5–30, `description` 5–200, `password` min 6).

---

## 9. Local Development Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas cluster (or local MongoDB instance)

### 1. Backend Environment (`backend/.env`)
```env
PORT=5000
MONGO_URL=mongodb+srv://<username>:<url-encoded-password>@<cluster>.mongodb.net/<dbname>?retryWrites=true&w=majority
JWT_SECRET=your_strong_secret_key
FRONTEND_URL=http://localhost:5173
```

> **Important:** Remove the `<` and `>` placeholder brackets. If your MongoDB password contains special characters (`@`, `#`, `%`, `:`, `/`, `?`, `&`), URL-encode them first (for example `@` → `%40`). Note that `nodemon` does not watch `.env` files, so restart the server after editing `.env`.

### 2. Frontend Environment (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000
```

### 3. Run Both Servers
```bash
# Terminal 1 — Backend (http://localhost:5000)
cd backend
npm install
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm install
npm run dev
```

### 4. Production Build Check
```bash
cd frontend
npm run build
```

---

## 10. Deployment Guide (Vercel + Render + MongoDB Atlas)

| Service | Configuration |
| --- | --- |
| **MongoDB Atlas** | Create database user with read/write permissions, whitelist Render outbound IPs (or `0.0.0.0/0` for dynamic IPs), copy connection string with URL-encoded password. |
| **Render (Backend)** | Root directory: `backend` · Build: `npm install` · Start: `npm start` · Required env vars: `MONGO_URL`, `JWT_SECRET`, and `FRONTEND_URL=https://asset-sense-nine.vercel.app`. Render supplies `PORT`; the server also defaults to `5000` for local use. |
| **Vercel (Frontend)** | Root directory: `frontend` · Build: `npm run build` · Output: `dist` · No environment variable is required. Leave `VITE_API_URL` unset to use the same-origin proxy to Render; only use it locally to point at `http://localhost:5000`. |

`backend/.env.example` and `frontend/.env.example` contain safe local placeholders.
Secrets belong only in Render's environment settings, never in `VITE_*` variables.
The Vercel rewrites forward `/api`, `/uploads`, and `/default`, with remaining
routes served by the React SPA fallback.

### Production limitations and security notes

- Public registration currently accepts `role: "admin"` from the request body.
  Anyone can self-register as an admin. Restrict admin creation before opening
  registration publicly; this behavior is intentionally unchanged here.
- Uploaded profile pictures are stored on Render's local filesystem. Render
  instances may restart or redeploy with an empty/replaced filesystem, so uploads
  are not durable and may disappear. Use persistent object storage for production
  uploads.
- Render's free web services may sleep while idle, making the first request slow.
