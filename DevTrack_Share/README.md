# DevTrack — Issue & Task Tracker

**DevTrack** is a full-stack MERN (MongoDB, Express, React, Node.js) issue and task tracking application designed for focused engineering workflows. Users can register and sign in securely with JWT authentication, log issues with priority levels (`Low`, `Medium`, `High`), filter their backlog by status (`Todo`, `In Progress`, `Done`) or search query, and manage task lifecycles through a clean, responsive Tailwind CSS interface.

---

## Features and Functionality

### Authentication & Security
- **User Registration (`POST /api/auth/register`)**: Validates name, email format, and password length (minimum 8 characters), hashes passwords with `bcryptjs` (12 salt rounds), and issues a signed JWT.
- **User Login (`POST /api/auth/login`)**: Verifies credentials against stored password hashes and returns a signed JWT + sanitized user profile.
- **Session Verification (`GET /api/auth/me`)**: Protected endpoint that validates the `Authorization: Bearer <token>` header and returns the authenticated user.
- **Hardened API Middleware**: Helmet security headers, configurable CORS allowlist, JSON body size limit (`100kb`), auth rate limiting, and centralized JSON error responses (`400`, `401`, `404`, `409`, `500`).

### Issue & Task Management (User-Scoped)
- **List & Filter (`GET /api/tasks`)**: Returns tasks owned by the authenticated user sorted newest-first, supports optional `?status=Todo|In Progress|Done` server-side filtering, and always includes accurate summary counts (`total`, `todo`, `inProgress`, `done`).
- **Create Issue (`POST /api/tasks`)**: Creates a task with required `title`, optional `description`, `status` (default `Todo`), and `priority` (default `Medium`).
- **Update Issue (`PATCH /api/tasks/:id`)**: Updates task fields or status while enforcing strict resource ownership (`_id` + `owner`).
- **Delete Issue (`DELETE /api/tasks/:id`)**: Permanently removes an issue only if owned by the authenticated user.

### Frontend UI
- **Login & Registration Pages**: Accessible `<form>` flows with semantic labels, browser autofill attributes, show/hide password toggles, and inline API error banners.
- **Dashboard**: Summary strip showing `Total Issues`, `Todo`, `In Progress`, and `Done` counts, status filter tabs, priority dropdown, keyword search, native `<dialog>` Create/Edit modal, inline status selector, delete confirmation dialog, skeleton loading states, and responsive Tailwind CSS layout.

---

## Technologies Used

| Layer | Technologies |
| --- | --- |
| **Backend** | Node.js (ESM), Express.js, Mongoose, `bcryptjs`, `jsonwebtoken`, `cors`, `helmet`, `express-rate-limit`, `dotenv` |
| **Database** | MongoDB |
| **Frontend** | React 19, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), React Router v7, Axios, `@phosphor-icons/react` |
| **Testing** | Node.js Test Runner (`node --test`), Supertest, Postman Collection v2.1 |

---

## Application Architecture and Folder Structure

DevTrack uses a monorepo layout separating the Express REST API (`/backend`) from the Vite React SPA (`/frontend`).

```text
DevTrack/
├── .gitignore
├── DevTrack.postman_collection.json
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── app.js                     # Express app, middleware, routes, error handlers
│   │   ├── server.js                  # Env validation, MongoDB connection, HTTP server
│   │   ├── config/
│   │   │   ├── db.js                  # Mongoose connection setup
│   │   │   └── env.js                 # Environment variable loader and validator
│   │   ├── controllers/
│   │   │   ├── authController.js      # register, login, getMe handlers
│   │   │   └── taskController.js      # getTasks, createTask, updateTask, deleteTask
│   │   ├── middleware/
│   │   │   ├── auth.js                # Bearer JWT verification & req.user attachment
│   │   │   └── errorHandler.js        # 404 & centralized JSON error formatter
│   │   ├── models/
│   │   │   ├── Task.js                # Task schema with compound (owner, status) index
│   │   │   └── User.js                # User schema with unique email & hidden passwordHash
│   │   ├── routes/
│   │   │   ├── authRoutes.js          # /api/auth/*
│   │   │   └── taskRoutes.js          # /api/tasks/* (protected)
│   │   └── utils/
│   │       ├── AppError.js            # Operational error class with statusCode & code
│   │       ├── asyncHandler.js        # Async Express route error forwarder
│   │       └── validators.js          # Request payload validation helpers
│   └── tests/
│       └── api.test.js                # Supertest API test suite (auth, CRUD, ownership)
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js                 # Vite + React + Tailwind v4 + /api dev proxy
    └── src/
        ├── App.jsx                    # Routes, ProtectedRoute, PublicOnlyRoute
        ├── index.css                  # Tailwind v4 theme tokens & native dialog styles
        ├── main.jsx
        ├── api/
        │   ├── auth.api.js            # Auth API requests
        │   ├── client.js              # Axios instance + Bearer token & 401 interceptors
        │   └── tasks.api.js           # Task CRUD API requests
        ├── components/
        │   ├── AlertBanner.jsx        # Accessible error alert banner
        │   ├── AuthLayout.jsx         # Shared asymmetric auth screen layout
        │   ├── DeleteConfirmModal.jsx # Native <dialog> delete confirmation
        │   ├── Navbar.jsx             # Top bar with user badge & sign-out action
        │   ├── SummaryStrip.jsx       # 4-cell issue metric strip
        │   ├── TaskFormModal.jsx      # Native <dialog> Create/Edit task modal
        │   ├── TaskRow.jsx            # Issue row with inline status select & actions
        │   └── TaskToolbar.jsx        # <search> toolbar, status tabs, priority filter
        ├── context/
        │   └── AuthContext.jsx        # JWT session bootstrap, login, register, logout
        ├── hooks/
        │   └── useTasks.js            # Task fetching, filtering, and CRUD state hook
        └── pages/
            ├── DashboardPage.jsx
            ├── LoginPage.jsx
            └── RegisterPage.jsx
```

---

## Setup and Installation

### Prerequisites
- **Node.js** `>= 20.0.0` and **npm**
- **MongoDB** (local `mongod` instance or a MongoDB Atlas cluster URI)

### 1. Install Backend Dependencies
```powershell
cd backend
npm install
```

### 2. Install Frontend Dependencies
```powershell
cd frontend
npm install
```

---

## Environment Variables

Copy each `.env.example` file to `.env` in its respective folder and supply real values locally. **Never commit `.env` files.**

### Backend (`backend/.env.example`)
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/devtrack
JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

### Frontend (`frontend/.env.example`)
```env
VITE_API_URL=http://localhost:5000/api
```

**Create `.env` files (PowerShell):**
```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

**Create `.env` files (macOS / Linux):**
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

---

## Running the Application

Open two terminal windows from the project root:

### Terminal 1 — Start Backend API
```powershell
cd backend
npm run dev
```
The API server starts on `http://localhost:5000` (health check at `GET http://localhost:5000/api/health`).

### Terminal 2 — Start Frontend Dev Server
```powershell
cd frontend
npm run dev
```
The React app starts on `http://localhost:5173`.

### Running Tests and Production Build
```powershell
# Run backend API integration tests (uses in-memory model stubs; no live DB required)
cd backend
npm test

# Build frontend production bundle
cd ..\frontend
npm run build
```

### Testing with Postman
Import `DevTrack.postman_collection.json` into Postman. The collection defines `baseUrl`, `token`, and `taskId` variables and automatically captures the JWT token upon Register/Login and the created `taskId` upon creating a task.

---

## Screenshots & Demo Video

### Screenshots
- `[Placeholder: Login & Registration Screens — add screenshot here]`
- `[Placeholder: DevTrack Dashboard with Summary Strip & Issue Ledger — add screenshot here]`
- `[Placeholder: Create / Edit Issue Modal — add screenshot here]`

### Demo Video
- `[Placeholder: Walkthrough Demo Video Link — add Loom / YouTube / MP4 link here]`

---

## Known Limitations

1. **Single-User Scoped Tasks**: Tasks belong strictly to a single owner (`owner: ObjectId`). Team workspaces, shared boards, and role-based access control (RBAC) are not included in this version.
2. **Client-Side Token Persistence**: JWTs are stored in `localStorage` for straightforward SPA + Axios Bearer integration rather than `httpOnly` cookies, which assumes strict XSS hygiene.
3. **No Pagination Yet**: `GET /api/tasks` returns all tasks matching the user's filter; cursor or page-based pagination should be added before storing thousands of issues per account.
4. **No Password Reset / Email Verification**: Auth covers registration, login, and `/me` session checks without SMTP-based password recovery or refresh-token rotation.
5. **Automated Tests Use Model Stubs by Default**: `backend/tests/api.test.js` stubs Mongoose model methods in memory so tests run deterministically without a local MongoDB daemon; live MongoDB schema/index behavior should still be verified against a running instance or Postman.

---

## AI Development Experience with Code0

The following notes document how **Code0 (`frigga.code0`)** was used across key phases of building DevTrack (replace bracketed notes with your exact session observations):

1. **Architecture Understanding**:
   - *Task*: Mapped the MERN monorepo boundaries between `/backend` (Express layered controllers, middleware, Mongoose schemas) and `/frontend` (Axios API services, `AuthContext`, custom `useTasks` hook, and presentational components).
   - *Observation*: `[Placeholder — note how Code0 helped structure or clarify the data flow, ownership model, and separation of concerns before coding.]`
2. **API Controller Generation**:
   - *Task*: Generated `authController.js` and `taskController.js` along with `validators.js` and centralized `errorHandler.js` covering `400`, `401`, `404`, `409`, and `500` JSON responses.
   - *Observation*: `[Placeholder — note any manual adjustments made to validation edge cases, status codes, or summary count aggregation.]`
3. **MongoDB Debugging**:
   - *Task*: Designed compound indexing (`{ owner: 1, status: 1, createdAt: -1 }`), `select: false` protection on `passwordHash`, and Mongoose `CastError` / `11000` duplicate-key error translation.
   - *Observation*: `[Placeholder — note how Code0 assisted with ObjectId validation, ownership query predicates, or connection/env troubleshooting.]`
4. **React Component Integration**:
   - *Task*: Built the Vite + Tailwind CSS UI (`LoginPage`, `RegisterPage`, `DashboardPage`, `SummaryStrip`, `TaskToolbar`, `TaskRow`, native `<dialog>` `TaskFormModal`, and `DeleteConfirmModal`) wired to Axios interceptors.
   - *Observation*: `[Placeholder — note how Code0 handled loading/error states, accessibility attributes, and responsive layout refinements.]`
5. **Testing & Refactoring**:
   - *Task*: Created the `node --test` + `supertest` integration suite (`backend/tests/api.test.js`) and `DevTrack.postman_collection.json`, and refactored duplicated form/error handling into shared helpers (`extractApiErrorMessage`, `AlertBanner`, `AuthLayout`).
   - *Observation*: `[Placeholder — note what bugs or edge cases tests caught and how refactoring improved maintainability.]`
