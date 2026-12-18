# ApplyTrack – Internship & Job Application Tracker

ApplyTrack is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application that helps students and job seekers organize, manage, and track their internship and job applications through a centralized dashboard.

## Table of Contents

- [Problem Statement](#problem-statement)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Folder Structure](#folder-structure)
- [Prerequisites](#prerequisites)
- [Installation and Setup](#installation-and-setup)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Screenshots](#screenshots)
- [Demo Video](#demo-video)
- [Testing](#testing)
- [Known Limitations](#known-limitations)
- [AI Development Experience – Code0](#ai-development-experience--code0)

---

## Problem Statement

Students applying to multiple internships and entry-level jobs often struggle to keep track of their applications using scattered spreadsheets or notes.

They need to monitor:

- Companies and roles they have applied to.
- Application dates and job posting links.
- Current application status.
- Interview and follow-up dates.
- Recruiter notes and job descriptions.

ApplyTrack addresses this problem by providing a centralized application-tracking dashboard with user authentication, application management, search, filtering, and analytics.

---

## Features

### 1. User Authentication

- User registration and login.
- Logout and profile updates.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected frontend routes and backend API endpoints.
- Application records are scoped to the authenticated user.

### 2. Analytics Dashboard

- Summary cards for application statistics.
- Application status distribution.
- Active application pipeline information.
- Interview and selection statistics.
- Recent applications overview.

### 3. Application Management (CRUD)

Users can:

- Add new job or internship applications.
- View application details.
- Edit existing applications.
- Delete applications with confirmation.

Application information includes company name, job role, job type, location, application date, status, job description, job URL, interview date, follow-up date, and notes.

### 4. Search, Filtering and Sorting

- Search applications by company name or job role.
- Filter by application status.
- Filter by job type.
- Sort applications by newest or oldest application date.
- Paginate application results.

### 5. User Interface

- React-based dashboard.
- Navigation sidebar and top bar.
- Responsive application views.
- Loading indicators.
- Toast notifications.
- Form validation and user feedback.

---

## Technology Stack

### Frontend

- React.js
- Vite
- JavaScript (ES Modules)
- HTML5 and CSS3
- React Router DOM
- Axios
- Lucide React

### Backend

- Node.js
- Express.js
- Mongoose
- bcryptjs
- jsonwebtoken
- express-validator
- cors
- dotenv

### Database

- MongoDB Atlas
- Mongoose for schema modelling and database operations.

### Testing and Development Tools

- Vitest
- Supertest
- mongodb-memory-server
- React Testing Library
- jsdom
- oxlint
- Nodemon

---

## Architecture

ApplyTrack follows a frontend-backend architecture with separate responsibilities.

### Frontend – React

Located in `frontend/`.

- `App.jsx` manages application routes.
- `AuthContext` manages authentication state.
- `ProtectedRoute` protects authenticated pages.
- `services/api.js` configures Axios requests and JWT authorization headers.
- `authService.js` handles authentication-related API calls.
- `applicationService.js` handles application-related API calls.
- Pages and reusable components provide the user interface.

### Backend – Express.js

Located in `backend/`.

- **Routes:** Define API endpoints and request validation.
- **Controllers:** Handle HTTP requests and responses.
- **Services:** Implement application and authentication business logic.
- **Models:** Define MongoDB schemas using Mongoose.
- **Middleware:** Handle authentication, validation, and centralized errors.
- **Utils:** Contain shared utilities such as JWT generation.

### Database – MongoDB

MongoDB stores user and application information.

- The User model stores account information and hashed passwords.
- The Application model stores job and internship application details.
- Application operations are scoped to the authenticated user.
- Mongoose provides schema validation and database interaction.

### Example Application Creation Flow

1. The user submits the application form in React.
2. The frontend sends an authenticated API request through Axios.
3. Express receives the request and checks authentication and validation.
4. The controller passes the request to the application service.
5. The service processes the permitted fields and associates the record with the authenticated user.
6. Mongoose saves the application in MongoDB.
7. The API returns a response to the frontend.
8. The frontend displays the result to the user.

For additional technical explanations, see [docs/INTERVIEW_GUIDE.md](docs/INTERVIEW_GUIDE.md).

---

## Folder Structure

```text
MERN/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── utils/
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── tests/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── docs/
│   ├── ApplyTrack.postman_collection.json
│   ├── DEPLOYMENT.md
│   └── INTERVIEW_GUIDE.md
│
├── screenshots/
├── .env.example
├── .gitignore
└── README.md
```

---

## Prerequisites

- Node.js (version 20 or later recommended).
- npm.
- MongoDB Atlas account or a compatible MongoDB database.
- Git.

---

## Installation and Setup

### 1. Clone the repository

After the public GitHub repository has been created, use its actual URL:

```powershell
git clone <YOUR_PUBLIC_GITHUB_REPOSITORY_URL>
cd MERN
```

### 2. Install backend dependencies

```powershell
cd backend
npm install
```

### 3. Install frontend dependencies

```powershell
cd ..\frontend
npm install
```

---

## Environment Variable Setup

Create local environment files using the provided example templates.

**Never commit actual `.env` files, database passwords, or JWT secrets to GitHub.**

### 1. Backend configuration

From the project root:

```powershell
Copy-Item backend\.env.example backend\.env
```

Configure `backend/.env` with your own values:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### 2. Frontend configuration

```powershell
Copy-Item frontend\.env.example frontend\.env
```

Configure `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

The frontend environment variable contains the API address, not database credentials.

---

## Running the Application

Open two separate terminals in VS Code.

### Terminal 1 – Backend

```powershell
cd D:\MERN\backend
npm run dev
```

The backend runs at:

`http://localhost:5000`

Health endpoint:

`http://localhost:5000/api/health`

### Terminal 2 – Frontend

```powershell
cd D:\MERN\frontend
npm run dev
```

The frontend runs at:

`http://localhost:5173`

Open the frontend URL in your browser.

---

## API Documentation

Base URL:

`http://localhost:5000/api`

Protected endpoints require:

`Authorization: Bearer <jwt_token>`

### Health Check

| Method | Endpoint | Authentication |
|---|---|---|
| GET | `/health` | Public |

### Authentication

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a user |
| POST | `/auth/login` | Public | Authenticate a user |
| GET | `/auth/me` | Bearer | Get current user |
| PUT | `/auth/me` | Bearer | Update profile or password |

### Applications

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/applications/stats` | Bearer | Get dashboard statistics |
| POST | `/applications` | Bearer | Create an application |
| GET | `/applications` | Bearer | List applications |
| GET | `/applications/:id` | Bearer | Get application details |
| PUT | `/applications/:id` | Bearer | Update an application |
| DELETE | `/applications/:id` | Bearer | Delete an application |

Application listing supports search, status filtering, job-type filtering, sorting, and pagination through query parameters.

---

## Screenshots

The following screenshots should be added to the `screenshots/` directory:

| Screenshot | Description |
|---|---|
| `01-login.png` | Login page |
| `02-register.png` | Registration page |
| `03-dashboard.png` | Analytics dashboard |
| `04-applications-list.png` | Application list and filters |
| `05-add-application.png` | Application form |
| `06-application-details.png` | Application details |
| `07-profile-settings.png` | Account settings |

Screenshots should be genuine captures of the running application.

*Screenshots are pending and will be added before final submission.*

---

## Demo Video

A demonstration video will show the main application workflow:

1. User registration and login.
2. Dashboard overview.
3. Creating a job application.
4. Viewing and editing an application.
5. Searching and filtering applications.
6. Deleting an application.
7. Profile and logout functionality.

**Demo video link:** To be added before final submission.

---

## Testing

### Backend Automated Tests

Backend tests use Vitest, Supertest, and mongodb-memory-server.

| Test File | Tests Passed |
|---|---:|
| `errorMiddleware.test.js` | 4 |
| `health.test.js` | 3 |
| `applications.test.js` | 9 |
| `auth.test.js` | 10 |
| `integration.db.test.js` | 4 |
| **Total** | **30** |

The integration tests use an isolated in-memory MongoDB instance to avoid modifying an external database.

Run backend tests:

```powershell
cd D:\MERN\backend
npm test
```

### Frontend Automated Tests

Frontend tests use Vitest, jsdom, and React Testing Library.

- 7 frontend tests passed.
- Tests cover registration, login, protected routes, dashboard rendering, application creation, editing, searching, filtering, and delete confirmation.

Run frontend tests:

```powershell
cd D:\MERN\frontend
npm test
```

### Linting

```powershell
npm run lint
```

Previously verified result: 0 warnings and 0 errors across 32 files.

### Production Build

```powershell
npm run build
```

The frontend production build completed successfully in the verified run.

### Manual Testing

The following workflows were also tested manually in the browser:

- Registration and login.
- Creating an application.
- Viewing and editing an application.
- Searching and filtering.
- Deleting an application.
- Logout and login again.
- Session persistence after refresh.
- Profile details.

A Postman collection is available at [docs/ApplyTrack.postman_collection.json](docs/ApplyTrack.postman_collection.json).

---

## Known Limitations

- Email-based password reset is not included.
- Automated email or push reminders for interviews and follow-ups are not implemented.
- JWT authentication currently uses browser local storage. HttpOnly cookie-based authentication could be considered as a future security improvement.
- Additional production hardening, including login rate limiting and server-side token revocation, could be added in future versions.
- Production deployment requires configuring the appropriate environment variables on the hosting platforms.

---

## AI Development Experience – Code0

The Code0 VS Code extension (`frigga.code0`) was used during development to review the project architecture, security, API quality, and test reliability.

The following activities describe actual Code0 reviews and the verification performed afterwards.

### Activity 1: Project Architecture Analysis

**Task performed:** Reviewed the overall MERN application architecture and the flow between frontend, backend, and database.

**How Code0 helped:**
- Identified the React pages, components, contexts, and API services.
- Traced Express routes, controllers, services, and Mongoose models.
- Explained the authentication flow and application creation workflow.

**Independent verification:**
- Checked the project source files.
- Ran the application and tested registration, login, and application management.
- Verified backend and frontend test results.

**Outcome:** Gained a clearer understanding of the application's architecture and request flow.

### Activity 2: Security Review

**Task performed:** Requested a read-only security review of authentication, authorization, and application data handling.

**How Code0 helped:**
- Identified potential risks involving JWT secret configuration.
- Highlighted the absence of login rate limiting and server-side token revocation.
- Reviewed password handling, authentication middleware, and user ownership checks.
- Suggested improvements to password policy and authentication security.

**Independent verification:**
- Inspected the authentication middleware and JWT generation code.
- Checked password hashing and comparison logic.
- Reviewed protected application routes and user-specific data access.

**Outcome:** Identified security-hardening opportunities and understood the distinction between existing security controls and future improvements. The review did not establish a confirmed high-severity vulnerability.

### Activity 3: API Quality and Error-Handling Review

**Task performed:** Requested a read-only review of API response handling, validation, pagination, and frontend API error handling.

**How Code0 helped:**
- Identified potential issues involving malformed JSON error responses.
- Highlighted search-query validation edge cases.
- Reviewed frontend session restoration and pagination behaviour.
- Suggested improvements to health-check semantics and error handling.

**Independent verification:**
- Inspected the relevant Express routes, middleware, services, and frontend authentication context.
- Reviewed the existing backend tests.
- Confirmed the previously identified environment-loading order issue and corrected the loading order in `backend/server.js`.

**Outcome:** Improved understanding of API reliability and corrected the environment-loading order so environment variables are loaded before the application module is imported.

### Activity 4: Test Coverage and Reliability Review

**Task performed:** Requested a read-only review of backend and frontend test coverage and test database safety.

**How Code0 helped:**
- Identified a high-priority risk in the integration test setup: an external `MONGODB_URI_TEST` could cause test cleanup operations to run against a shared database.
- Highlighted gaps in frontend integration testing.
- Identified missing authentication, validation, pagination, and middleware edge-case tests.

**Independent verification:**
- Inspected `backend/tests/integration.db.test.js`.
- Changed the integration test setup to always use `MongoMemoryServer`, rather than connecting to an externally configured test database.
- Verified that the `MONGODB_URI_TEST` connection path was removed.
- Ran the backend test suite after the change.

**Outcome:** Reduced the risk of integration tests deleting data from an external database. All 30 backend tests passed after the change.

---

## Project Status

The main application workflows, backend and frontend tests, and project documentation have been developed.

Before final submission:

- Add genuine application screenshots.
- Record and add the demo video link.
- Create and publish the public GitHub repository.
- Replace the GitHub clone placeholder with the actual repository URL.
- Verify that no credentials or `.env` files are included in the public repository.