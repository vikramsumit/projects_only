# DevForge AI

AI-Powered Developer Collaboration & Project Engineering Platform.

DevForge AI is a MERN dashboard platform for engineering teams. Milestone 1 delivers a production-minded foundation with authentication, RBAC, theme persistence, command palette, responsive dashboard layout, validation, Swagger docs, security middleware, and seed users.

## Architecture

```text
devforge-ai/
├── backend/               # Express MVC API
│   └── src/
│       ├── config/        # Env, database, Swagger
│       ├── controllers/   # HTTP controllers
│       ├── middleware/    # Auth, validation, errors
│       ├── models/        # Mongoose schemas
│       ├── routes/        # API route definitions
│       ├── services/      # Business logic
│       ├── sockets/       # Socket.IO gateway
│       └── validators/    # express-validator rules
├── frontend/              # React Vite app
│   └── src/
│       ├── app/           # Route views
│       ├── components/    # Reusable UI/layout
│       ├── context/       # Auth/theme/toast state
│       ├── features/      # Feature-based modules
│       ├── lib/           # API client/constants
│       └── routes/        # Route guards
└── docs/                  # SRS, diagrams, guides, test plan
```

## Milestone 1: Authentication & RBAC

Goal: provide secure identity, role-aware access, and the dashboard foundation that all later modules will reuse.

Design decisions:

- JWT auth with bcrypt-hashed passwords.
- User roles: `owner`, `admin`, `manager`, `developer`, `viewer`.
- Public registration is limited to non-admin roles.
- Backend MVC plus service layer for clean separation.
- React Context for auth/theme/toasts, TanStack Query for async server state.
- Accessible dashboard-first UI with dark/light theme persistence and `Ctrl+K` command palette.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create environment file:

```bash
cp .env.example .env
```

3. Start MongoDB locally, then seed demo users:

```bash
npm run seed
```

4. Run the app:

```bash
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:5000`  
Swagger: `http://localhost:5000/api/docs`

## Demo Accounts

All demo users use password `Password123`.

| Role      | Email                   |
| --------- | ----------------------- |
| Owner     | `owner@devforge.ai`     |
| Manager   | `manager@devforge.ai`   |
| Developer | `developer@devforge.ai` |

## Scripts

| Command          | Description                       |
| ---------------- | --------------------------------- |
| `npm run dev`    | Run frontend and backend together |
| `npm run build`  | Build frontend                    |
| `npm run start`  | Start backend                     |
| `npm run seed`   | Seed demo users                   |
| `npm run lint`   | Run ESLint in both workspaces     |
| `npm run format` | Format code and docs              |

## API Summary

| Method  | Path                        | Purpose                    |
| ------- | --------------------------- | -------------------------- |
| `GET`   | `/api/health`               | Health check               |
| `POST`  | `/api/auth/register`        | Register user              |
| `POST`  | `/api/auth/login`           | Login user                 |
| `GET`   | `/api/auth/me`              | Current user               |
| `PATCH` | `/api/auth/profile`         | Update profile/preferences |
| `PATCH` | `/api/auth/change-password` | Change password            |

## Current Status

Implemented:

- Authentication & RBAC foundation
- Protected frontend routes
- Responsive dashboard shell
- Light/dark mode persistence
- Command palette
- Skeleton loading, toasts, empty state, error boundary
- Swagger setup
- Seed script

Next milestone: Workspace Management.
