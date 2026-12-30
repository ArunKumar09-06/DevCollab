# DevCollab — Frontend

**Collaborate better. Deliver together.**

DevCollab is a modern, enterprise-ready SaaS frontend for managing organizations, teams, projects, and tasks. It connects directly to the Express.js and MongoDB backend via credential-enabled Axios requests.

## Tech Stack
- **Framework:** React 18 (Vite 6)
- **Routing:** React Router v6
- **HTTP Client:** Axios (`withCredentials: true`, HTTP-only JWT cookie sessions)
- **Icons:** Lucide React
- **Typography:** Inter & JetBrains Mono
- **Design System:** Centralized CSS custom properties and reusable UI primitives

## Architecture Overview

```text
frontend/
├── public/
│   └── favicon.svg                # Original DevCollab brand mark
├── src/
│   ├── api/
│   │   ├── client.js              # Centralized Axios client using VITE_API_URL
│   │   ├── authApi.js             # Auth & profile picture endpoints
│   │   ├── orgApi.js              # Organization, invite code & leave requests
│   │   ├── projectApi.js          # Projects & team attachments
│   │   ├── teamApi.js             # Teams & team member roster
│   │   ├── taskApi.js             # Tasks CRUD, assignment & status updates
│   │   └── index.js               # Barrel export
│   │
│   ├── components/
│   │   ├── Avatar.jsx             # User avatar with initials fallback
│   │   ├── BrandLogo.jsx          # DevCollab logo mark & wordmark
│   │   ├── ConfirmDialog.jsx      # Confirmation modal dialog
│   │   ├── DropdownMenu.jsx       # Keyboard-accessible dropdown menu
│   │   ├── EmptyState.jsx         # Empty state component
│   │   ├── ErrorState.jsx         # Error state with retry action
│   │   ├── Footer.jsx             # Public landing footer
│   │   ├── Layout.jsx             # Collapsible sidebar + contextual top bar
│   │   ├── LoadingSpinner.jsx     # Loading indicator
│   │   ├── Modal.jsx              # Accessible modal dialog
│   │   ├── Navbar.jsx             # Public landing navigation
│   │   ├── ProgressBar.jsx        # Linear progress bar
│   │   ├── Sidebar.jsx            # Collapsible workspace sidebar
│   │   ├── Skeleton.jsx           # Loading skeletons
│   │   └── StatusBadge.jsx        # Status, priority & role badges with icons
│   │
│   ├── context/
│   │   ├── AuthContext.jsx        # Session state, role & org awareness
│   │   └── ToastContext.jsx       # Toast notifications
│   │
│   ├── pages/
│   │   ├── LandingPage.jsx        # Product overview landing page
│   │   ├── LoginPage.jsx          # Split-screen sign in page
│   │   ├── SignupPage.jsx         # Split-screen registration page
│   │   ├── DashboardPage.jsx      # Workspace analytics, deadlines & activity
│   │   ├── ProjectsPage.jsx       # Projects grid/table, filters, create/edit
│   │   ├── ProjectDetailsPage.jsx # Kanban/table task views, team attachments
│   │   ├── TeamsPage.jsx          # Team directory & management
│   │   ├── TeamDetailPage.jsx     # Team member roster management
│   │   ├── MyTasksPage.jsx        # Personal task queue with sort/filter/views
│   │   ├── OrganizationPage.jsx   # Workspace details, invite code & leave flows
│   │   ├── ProfilePage.jsx        # Profile details & avatar upload
│   │   └── NotFoundPage.jsx       # 404 fallback page
│   │
│   ├── utils/
│   │   └── helpers.js             # Shared formatting, URL & status helpers
│   │
│   ├── App.jsx                    # Route declarations & route guards
│   ├── index.css                  # DevCollab design tokens & utility classes
│   └── main.jsx                   # Application entry
│
├── .env.example
├── package.json
├── vercel.json                    # SPA rewrite configuration for Vercel
└── vite.config.js
```

## Environment Variables

Create a `.env` file in `frontend/`:

```env
VITE_API_URL=http://localhost:5000
```

`VITE_API_URL` is optional. Leave it unset on Vercel: production defaults to the
current frontend origin and `vercel.json` proxies `/api`, `/uploads`, and
`/default` to the Render service. Do not set it to the Render URL in production
unless intentionally bypassing the same-origin proxy.

## Scripts

```bash
# Development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

## Deployment
- **Frontend:** Vercel (`vercel.json` proxies backend API and assets, then falls
  back to `index.html` for React Router routes)
- **Backend:** Render (set `FRONTEND_URL` to the Vercel origin and enable
  credentialed CORS)
- **Database:** MongoDB Atlas
