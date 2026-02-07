# SwarmStaff — AI Middleware (prototype)

Minimal scaffold for SwarmStaff: Next.js (App Router), TypeScript, and Effect-TS.

Quick start

```bash
npm install
npm run dev
```

API

- POST /api/allocate — Accepts employee and task payloads, returns allocations (see `app/api/allocate/route.ts`).

Next steps

- Add persistence, auth, calendar provider sync (Google/Microsoft), and robust tests.
