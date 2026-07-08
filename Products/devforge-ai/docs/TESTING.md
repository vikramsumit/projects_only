# Testing Plan

## Automated Tests To Add

- Backend unit tests for auth service.
- Backend integration tests for auth routes.
- Frontend tests for route guards and auth forms.
- E2E tests for register, login, logout, and theme persistence.

## Manual Test Cases

| Case            | Steps                                  | Expected Result                |
| --------------- | -------------------------------------- | ------------------------------ |
| Register        | Open `/register`, submit valid details | User reaches dashboard         |
| Login           | Open `/login`, use seeded credentials  | User reaches dashboard         |
| Invalid login   | Submit wrong password                  | Error toast appears            |
| Protected route | Clear storage, open `/app`             | Redirects to `/login`          |
| Theme           | Toggle theme, refresh                  | Theme remains selected         |
| Command palette | Press `Ctrl+K`                         | Palette opens                  |
| Logout          | Click logout                           | Session clears and login opens |
