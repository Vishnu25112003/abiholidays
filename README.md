# ABI Holidays

International travel website for **ABI Holidays**: packages, tours and vehicles, with enquiry-based booking and an admin panel.

- Public site: `abiholidays.in`
- Admin panel: `abiholidays.in/admin`

Stack: **PostgreSQL · Express · React · Node** with TypeScript, Prisma, Material UI and Cloudinary.

Plan: [`docs/PROJECT_PLAN.md`](docs/PROJECT_PLAN.md) · Decision notes: [`PROJECT_NOTES.md`](PROJECT_NOTES.md)

## Project structure

```
client/   React + Vite + TypeScript + MUI (public site and /admin)
server/   Express + TypeScript + Prisma (REST API under /api)
docs/     plan, logo and UI design references
```

## Requirements

- Node.js 20+ (developed on Node 24)
- PostgreSQL 17+ (developed on 19)

## Setup

```bash
# 1. Install dependencies (root, server, client)
npm run install:all

# 2. Server environment
cp server/.env.example server/.env
#    then fill in DATABASE_URL, JWT_SECRET, admin login and Cloudinary keys

# 3. Create the database tables and sample data (Phase 1 onwards)
npm run prisma:migrate --prefix server
npm run db:seed --prefix server

# 4. Start the server and client together
npm run dev
```

- Client: http://localhost:5173 (calls to `/api` are proxied to the server)
- API: http://localhost:5000/api · health check: http://localhost:5000/api/health

## Useful scripts

| Command | What it does |
|---|---|
| `npm run dev` | start the server and client together |
| `npm run build` | build both apps |
| `npm run lint` | lint both apps |
| `npm run prisma:studio --prefix server` | browse the database |
