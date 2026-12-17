# DevTrack — MERN Issue & Task Tracker Plan

## Overview
Build **DevTrack**, a production-ready MERN monorepo (`/backend` + `/frontend`) for personal issue and task tracking with JWT authentication, scoped task CRUD, status filtering, automated API tests, a Postman collection, and comprehensive documentation.

## Project Type
WEB (MERN Full-Stack Monorepo: Node.js + Express + MongoDB/Mongoose + React/Vite + Tailwind CSS)

## Tech Stack
- **Backend:** Node.js (ESM), Express.js, Mongoose, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`, `express-async-errors` / async wrapper, custom validation & centralized error middleware.
- **Database:** MongoDB + Mongoose (`User`, `Task` schemas with indexes on `email` and `(owner, status)`).
- **Frontend:** React 19 (Vite), Tailwind CSS v4 (`@tailwindcss/vite`), React Router v7, Axios (Bearer token interceptor), `@phosphor-icons/react` for crisp UI icons.
- **Testing:** Node built-in test runner (`node --test`) + `supertest` (with `mongodb-memory-server` or clean unit/integration runner) + `DevTrack.postman_collection.json`.

## File Structure
- `.gitignore`
- `README.md`
- `DevTrack.postman_collection.json`
- `backend/` (`src/config`, `src/models`, `src/middleware`, `src/controllers`, `src/routes`, `src/utils`, `tests/`, `.env.example`, `package.json`)
- `frontend/` (`src/api`, `src/context`, `src/components`, `src/pages`, `src/types`, `.env.example`, `package.json`, `vite.config.js`, `index.html`)

## Task Breakdown
- [x] Task 1: Create root `.gitignore` and project plan (`devtrack-mern.md`) -> Verify: Files exist in root.
- [x] Task 2: Build `/backend` Express app, Mongoose models (`User`, `Task`), auth/task controllers, JWT & error middleware, `.env.example` -> Verify: `node --check` passed on all backend JS files.
- [x] Task 3: Build `/frontend` Vite + React + Tailwind v4 UI (Login, Register, Protected Dashboard, Summary cards, Status filter + search/priority filter, Create/Edit native `<dialog>` modal, Inline status dropdown, Delete confirm) -> Verify: `vite build` running.
- [x] Task 4: Add automated Supertest API tests in `/backend/tests` and `DevTrack.postman_collection.json` -> Verify: `npm test` passed 3/3 test suites.
- [x] Task 5: Author complete `README.md` including architecture, setup, env vars, screenshots/demo placeholders, Known Limitations, and "AI Development Experience with Code0" (5 items) -> Verify: All required sections present.
- [ ] Task 6: Create `DevTrack_Share.zip` and verify frontend production build -> Verify: Build succeeds and zip excludes ignored files/folders.
