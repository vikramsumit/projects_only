# Administrator Manual

## Seed Accounts

Run `npm run seed` to create owner, manager, and developer demo accounts.

## Roles

- Owner: full platform ownership.
- Admin: platform administration.
- Manager: workspace and delivery management.
- Developer: implementation workflows.
- Viewer: read-only access.

## Security Settings

- Rotate `JWT_SECRET` before deployment.
- Use HTTPS in production.
- Restrict CORS with `CLIENT_URL`.
- Keep `MONGODB_URI` outside source control.
