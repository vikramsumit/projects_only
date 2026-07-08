# Deployment Guide

## Frontend

1. Set `VITE_API_BASE_URL` to the production API URL.
2. Run `npm run build --workspace frontend`.
3. Deploy `frontend/dist` to Vercel, Netlify, S3, or another static host.

## Backend

1. Set production environment variables.
2. Use a strong `JWT_SECRET`.
3. Point `MONGODB_URI` to MongoDB Atlas or a managed MongoDB service.
4. Run `npm run start --workspace backend` behind a process manager.

## Production Checklist

- Use HTTPS.
- Restrict CORS to the production frontend URL.
- Enable centralized logging.
- Configure SMTP credentials.
- Add database backups.
- Add CI for lint, tests, and build.
