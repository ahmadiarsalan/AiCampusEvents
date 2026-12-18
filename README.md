# Campus Events

A full-stack university event management platform built with Express, SQLite, Redis-backed sessions, React and Bootstrap.

## Setup

### Backend

```powershell
cd backend
npm install
Copy-Item .env.example .env
npm run dev
```

The API runs at `http://localhost:5000`. Redis is optional locally; set `REDIS_URL` to use Redis-backed sessions. The demo administrator is `admin@campus.edu` with password `Admin123!`.

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

## Verification

```powershell
cd backend
npm test
npm run db:check
cd ../frontend
npm run build
```