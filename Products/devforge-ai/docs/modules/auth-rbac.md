# Module 1: Authentication & RBAC

## User Stories

- As a new user, I can register so I can access DevForge AI.
- As a returning user, I can log in securely.
- As an authenticated user, I can stay signed in after refresh.
- As an authenticated user, I can update my profile preferences.
- As a platform owner/admin, I can rely on roles for future access control.

## Acceptance Criteria

- Registration requires valid name, email, and strong password.
- Login rejects incorrect credentials.
- Passwords are never returned by the API.
- Protected API routes require a valid bearer token.
- Suspended or inactive accounts cannot authenticate.
- Frontend protected routes redirect unauthenticated users.

## Database Schema

### User

| Field                            | Type    | Rules                                              |
| -------------------------------- | ------- | -------------------------------------------------- |
| `name`                           | String  | required, 2-80 chars                               |
| `email`                          | String  | required, unique, lowercase                        |
| `password`                       | String  | required, hashed, select false                     |
| `role`                           | String  | `owner`, `admin`, `manager`, `developer`, `viewer` |
| `status`                         | String  | `active`, `invited`, `suspended`                   |
| `avatarUrl`                      | String  | optional                                           |
| `preferences.theme`              | String  | `light`, `dark`, `system`                          |
| `preferences.emailNotifications` | Boolean | default true                                       |
| `lastLoginAt`                    | Date    | optional                                           |

## API Design

| Method  | Path                        | Auth   | Description                 |
| ------- | --------------------------- | ------ | --------------------------- |
| `POST`  | `/api/auth/register`        | Public | Create user and return JWT  |
| `POST`  | `/api/auth/login`           | Public | Authenticate and return JWT |
| `GET`   | `/api/auth/me`              | User   | Return current user         |
| `PATCH` | `/api/auth/profile`         | User   | Update profile preferences  |
| `PATCH` | `/api/auth/change-password` | User   | Change password             |

## Validation Rules

- Email must be valid.
- Password must be at least 8 characters and include uppercase, lowercase, and number.
- Public registration allows `manager`, `developer`, or `viewer`.
- Owner/admin accounts must be seeded or created by future admin user management.
- Theme must be `light`, `dark`, or `system`.
- Email notification preference must be boolean.

## Error Handling

- `400`: validation failure.
- `401`: missing/invalid token or invalid credentials.
- `403`: inactive account or insufficient permission.
- `404`: unknown route.
- `409`: duplicate email.
- `500`: unexpected server failure.

## Frontend Components

- `AuthProvider`: session persistence and identity state.
- `ThemeProvider`: light/dark/system theme persistence.
- `ToastProvider`: global notification surface.
- `ProtectedRoute`: route guard.
- `LoginPage` and `RegisterPage`: React Hook Form auth flows.
- `DashboardLayout`: sidebar, topbar, theme toggle, command entry.
- `CommandPalette`: keyboard command interface.
- `ErrorBoundary`, `Skeleton`, `EmptyState`, `Button`, `Input`.

## Responsive Layout

- Auth screen uses a two-column editorial layout on desktop and a single card on mobile.
- Dashboard sidebar is desktop-first with mobile header controls reserved for the mobile nav.
- Cards use compact spacing and stable grid tracks for tablet and desktop.

## Testing Plan

- Unit: auth service register/login duplicate and invalid password paths.
- Integration: auth routes with an isolated Mongo test database.
- UI: form validation, redirect behavior, toast rendering.
- Manual: register, login, refresh, logout, theme toggle, command palette.

## Improvements Before Next Module

- Add refresh token rotation if long-lived sessions become a requirement.
- Add email verification before opening public registration.
- Add admin-only user management after Team Management is introduced.
