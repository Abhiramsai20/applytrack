# ApplyTrack — Beginner-Friendly MERN & Interview Study Guide

Use this guide to confidently explain every layer of ApplyTrack during your technical interview.

---

## 1. Core MERN Concepts in Plain English

- **What React does:** React builds the user interface (UI) out of reusable components (like `StatusBadge`, `ApplicationForm`, `ConfirmDialog`). Instead of reloading the whole browser page on every click, React updates only the parts of the screen whose data (`state`) changed.
- **What Node.js does:** Node.js lets JavaScript run outside the browser on a server, so we can build backend APIs, read environment variables, and talk to databases using JavaScript.
- **What Express.js does:** Express is a lightweight framework on top of Node.js that listens for HTTP requests (`GET`, `POST`, `PUT`, `DELETE`), runs middleware (like authentication and validation), and sends back JSON responses.
- **What MongoDB does:** MongoDB is a NoSQL document database that stores data as JSON-like documents (in collections such as `users` and `applications`), making it flexible and natural for JavaScript/JSON applications.
- **What Mongoose does:** Mongoose is an ODM (Object Data Modeling) library that sits between Express and MongoDB. It enforces schemas (required fields, enums, max lengths), runs `pre('save')` hooks (like password hashing), manages indexes, and gives clean query methods (`find`, `findById`, `aggregate`).
- **What REST APIs are:** REST APIs use standard HTTP methods and URLs to represent resources:
  - `POST /api/applications` → Create
  - `GET /api/applications` → Read list
  - `GET /api/applications/:id` → Read one
  - `PUT /api/applications/:id` → Update
  - `DELETE /api/applications/:id` → Delete
- **What CRUD means:** **C**reate, **R**ead, **U**pdate, **D**elete — the four fundamental operations any data-driven app performs.

---

## 2. How Frontend, Backend, Authentication & Data Work Together

1. **How Frontend Communicates with Backend:**
   - The React app uses **Axios** (`frontend/src/services/api.js`) to send HTTP JSON requests to `VITE_API_URL` (`http://localhost:5000/api`).
   - Express enables **CORS** (`backend/app.js`) so the browser allows requests from `http://localhost:5173` to `http://localhost:5000`.
2. **How Passwords Are Hashed:**
   - In `backend/models/User.js`, a `pre('save')` hook uses `bcryptjs` (`bcrypt.genSalt(10)` + `bcrypt.hash`) before saving a user.
   - Plain-text passwords are never stored. Even if someone reads the database, they only see `$2b$10$...` hashes. During login, `user.comparePassword(enteredPassword)` hashes and compares safely.
3. **How Authentication & JWT Work:**
   - On login/register, `backend/utils/generateToken.js` creates a signed **JSON Web Token (JWT)** containing `{ id: user._id }` signed with `process.env.JWT_SECRET`.
   - The frontend stores this token in `localStorage` and attaches `Authorization: Bearer <token>` on every API request via the Axios request interceptor (`api.js`).
   - On protected routes, `backend/middleware/authMiddleware.js` (`protect`) verifies the JWT signature, loads the user (excluding password), and sets `req.user`.
4. **How Data Is Stored, Isolated & Retrieved:**
   - Every `Application` document stores `user: ObjectId` referencing the owner `User`.
   - `applicationService.js` always filters lists and stats with `{ user: userId }` and checks `application.user.toString() === userId.toString()` before returning, updating, or deleting a record (`403 Forbidden` if another user owns it).
5. **How Validation & Error Handling Work:**
   - **Frontend:** `LoginPage`, `RegisterPage`, `ApplicationForm`, and `ProfilePage` validate inputs immediately so users get fast inline feedback.
   - **Backend:** `express-validator` rules in `routes/` + `validateMiddleware.js` + Mongoose schema rules ensure invalid data can never bypass the UI via Postman/curl.
   - **Errors:** `errorMiddleware.js` catches all errors in one place and converts `CastError` (`400`), `ValidationError` (`400`), duplicate key `11000` (`409`), and JWT failures (`401`) into clean JSON without leaking stack traces in production.
6. **How the Application Is Tested:**
   - **Backend:** Vitest + Supertest test HTTP status codes, validation, JWT protection, ownership enforcement, error handling, and real MongoDB persistence (`mongodb-memory-server`), plus Postman for manual verification.
   - **Frontend:** Vitest + React Testing Library (`jsdom`) test form validation, protected route redirects, dashboard rendering, CRUD forms, search/filtering, and delete confirmation dialogs.

---

## 3. File-by-File Quick Reference

### Backend (`backend/`)
- `server.js`: Loads `.env`, calls `connectDB()`, and starts the HTTP server with graceful shutdown.
- `app.js`: Configures CORS, JSON parsing, `/api/health`, `/api/auth`, `/api/applications`, 404, and global error middleware.
- `config/db.js`: Connects Mongoose to MongoDB using `MONGODB_URI`.
- `models/User.js` & `models/Application.js`: Define schemas, validation rules, password hashing hook, and indexes.
- `middleware/authMiddleware.js`: Verifies Bearer JWT and attaches `req.user`.
- `middleware/validateMiddleware.js`: Converts `express-validator` failures into `400` `ApiError`.
- `middleware/errorMiddleware.js`: Centralized error formatter.
- `services/authService.js` & `services/applicationService.js`: Business logic, sanitization, search/filter/sort/pagination, stats aggregation, and ownership enforcement.
- `controllers/authController.js` & `controllers/applicationController.js`: Thin HTTP handlers calling services.
- `routes/authRoutes.js` & `routes/applicationRoutes.js`: Endpoint definitions + validation chains.

### Frontend (`frontend/src/`)
- `main.jsx` & `App.jsx`: Wraps app in `ToastProvider` + `AuthProvider` and configures public/protected routes.
- `services/api.js`, `authService.js`, `applicationService.js`: Axios instance, token injection, and typed API methods.
- `context/AuthContext.jsx` & `ToastContext.jsx`: Global session state and toast notifications.
- `layouts/DashboardLayout.jsx`: Responsive sidebar, top bar, user badge, and logout button.
- `components/ApplicationForm.jsx`, `ConfirmDialog.jsx`, `EmptyState.jsx`, `LoadingSpinner.jsx`, `ProtectedRoute.jsx`, `PublicRoute.jsx`, `StatusBadge.jsx`: Reusable UI building blocks.
- `pages/*`: `LoginPage`, `RegisterPage`, `DashboardPage`, `ApplicationsPage`, `AddApplicationPage`, `EditApplicationPage`, `ApplicationDetailsPage`, `ProfilePage`.
