# Installation Guide

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- MongoDB local server or MongoDB Atlas connection string

## Steps

1. From `web_dev/devforge-ai`, run `npm install`.
2. Copy `.env.example` to `.env`.
3. Update `MONGODB_URI` and `JWT_SECRET`.
4. Run `npm run seed` to create demo users.
5. Run `npm run dev`.

## Troubleshooting

- If backend startup fails, confirm MongoDB is running.
- If login fails after seeding, use password `Password123`.
- If frontend cannot reach the API, check `VITE_API_BASE_URL` and backend `PORT`.
