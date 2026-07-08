# Software Requirements Specification

## 1. Purpose

DevForge AI is a collaboration platform for software teams to manage workspaces, teams, kanban boards, sprints, bugs, documentation, chat, notifications, calendars, files, analytics, GitHub integration, AI assistance, and settings.

## 2. Scope

Milestone 1 implements Authentication & RBAC and the shared dashboard foundation. Later modules will plug into the same identity, layout, API, validation, and error-handling patterns.

## 3. Users

- Owner: controls the organization and full platform configuration.
- Admin: manages users, platform settings, and operational access.
- Manager: manages workspaces, teams, sprints, and reports.
- Developer: works on tasks, bugs, docs, chat, and files.
- Viewer: read-only stakeholder access.

## 4. Functional Requirements

### Authentication & RBAC

- Users can register with name, email, password, and role.
- Users can log in with email and password.
- Passwords must be hashed with bcrypt.
- API must return JWT tokens after successful authentication.
- Protected routes must require `Authorization: Bearer <token>`.
- Inactive or suspended users must be denied access.
- Users can fetch their own profile.
- Users can update profile preferences.
- Users can change their password after confirming the current password.

### Planned Modules

- Workspace Management: create and manage engineering workspaces.
- Team Management: invite users, assign roles, manage membership.
- Kanban Board: boards, columns, tasks, drag-and-drop updates.
- Sprint Planning: sprint goals, backlog planning, capacity.
- Bug Tracking: severity, priority, assignment, lifecycle.
- Documentation Generator: structured docs with AI-ready adapters.
- Team Chat: Socket.IO rooms and message persistence.
- Notifications: in-app and email notifications.
- Calendar & Meetings: meeting scheduling and agenda tracking.
- File Manager: uploads via Multer and secure file metadata.
- Analytics Dashboard: charts and project metrics.
- GitHub Integration: API-ready integration boundary.
- AI Assistant: pluggable provider architecture.
- Settings & Preferences: user and workspace settings.

## 5. Non-Functional Requirements

- Responsive UI for mobile, tablet, laptop, and desktop.
- WCAG-friendly contrast, focus states, and keyboard navigation.
- Secure defaults: Helmet, CORS, rate limiting, JWT, validation.
- Feature-based frontend architecture.
- MVC backend with service layer and reusable middleware.
- Environment-based configuration.
- Swagger API documentation.

## 6. Acceptance Criteria: Milestone 1

- A user can register and is redirected to the dashboard.
- A user can log in and persist session through page refresh.
- A protected dashboard redirects anonymous users to login.
- JWT-authenticated `/auth/me` returns the active user.
- Invalid form input returns field-level validation errors from the API.
- The UI supports light and dark mode with persistence.
- `Ctrl+K` opens a command palette.
- Swagger docs are available at `/api/docs`.

## 7. Test Suggestions

- Unit test auth service duplicate email handling.
- Unit test password comparison and JWT signing.
- Integration test register/login/me/profile/password routes.
- Frontend component test protected route redirect.
- E2E test register, logout, login, theme toggle, and command palette.
