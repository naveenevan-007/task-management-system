# TaskFlow — Full Stack Task Management System

A complete, production-ready task management system built with React, Node.js, Express, and MongoDB.

---

## Table of Contents
1. [Tech Stack](#tech-stack)
2. [Features](#features)
3. [Project Structure](#project-structure)
4. [Quick Start (Local)](#quick-start-local)
5. [Environment Variables](#environment-variables)
6. [API Documentation](#api-documentation)
7. [Sample Data](#sample-data)
8. [Deployment](#deployment)

---

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | React 18, React Router v6, Tailwind CSS, Chart.js |
| HTTP Client | Axios                               |
| Backend     | Node.js, Express.js                 |
| Database    | MongoDB Atlas, Mongoose ODM         |
| Auth        | JWT (jsonwebtoken), bcryptjs        |
| Validation  | express-validator                   |
| Security    | helmet, express-rate-limit, CORS    |
| Toasts      | react-hot-toast                     |
| Dates       | date-fns                            |

---

## Features

### Frontend
- ✅ JWT Authentication (login / register / logout)
- ✅ Dashboard with doughnut + bar charts (Chart.js)
- ✅ CRUD tasks with form validation
- ✅ Search tasks (debounced)
- ✅ Filter by status & priority
- ✅ Sort by date, priority, title
- ✅ Pagination
- ✅ Quick status change from task list
- ✅ Activity log per task
- ✅ Tags support
- ✅ Dark mode (persisted + respects OS preference)
- ✅ Loading spinners & toast notifications
- ✅ Responsive (mobile + desktop)
- ✅ Protected routes

### Backend
- ✅ JWT auth with bcrypt password hashing
- ✅ Full CRUD for tasks
- ✅ Dashboard statistics endpoint
- ✅ Search & filter via query params
- ✅ Pagination
- ✅ Role-based middleware (user / admin)
- ✅ Input validation & error handling
- ✅ Rate limiting (100 req / 15 min)
- ✅ MongoDB text indexes for search
- ✅ Activity log per task update

---

## Project Structure

```
task-management-system/
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.js          # Navbar + page wrapper
│   │   │   ├── TaskCard.js        # Task list item with actions
│   │   │   ├── TaskForm.js        # Shared create/edit form
│   │   │   ├── ProtectedRoute.js  # Auth guard
│   │   │   └── UI.js              # Spinner, Badge, Modal, StatCard...
│   │   ├── context/
│   │   │   ├── AuthContext.js     # User auth state
│   │   │   └── ThemeContext.js    # Dark mode state
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Tasks.js
│   │   │   ├── CreateTask.js
│   │   │   ├── EditTask.js
│   │   │   ├── TaskDetails.js
│   │   │   └── Profile.js
│   │   ├── services/
│   │   │   └── api.js             # Axios instance + API helpers
│   │   └── utils/
│   │       └── helpers.js         # formatDate, priorityConfig...
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
│
└── backend/
    ├── controllers/
    │   ├── authController.js
    │   └── taskController.js
    ├── middleware/
    │   ├── auth.js               # protect + authorize
    │   └── errorHandler.js
    ├── models/
    │   ├── User.js
    │   └── Task.js
    ├── routes/
    │   ├── auth.js
    │   └── tasks.js
    ├── utils/
    │   └── seeder.js             # Sample data seeder
    ├── server.js
    └── package.json
```

---

## Quick Start (Local)

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas URI)
- npm or yarn

### 1. Clone & install backend

```bash
cd task-management-system/backend
npm install
cp .env.example .env
# Edit .env — add your MONGODB_URI and a random JWT_SECRET
```

### 2. Seed sample data (optional)

```bash
npm run seed
# Creates alice@example.com / password123 and 8 sample tasks
```

### 3. Start backend

```bash
npm run dev       # development (nodemon)
# or
npm start         # production
```

Backend runs at `http://localhost:5000`

### 4. Install & start frontend

```bash
cd task-management-system/frontend
npm install
cp .env.example .env
# Default REACT_APP_API_URL=/api (uses CRA proxy → localhost:5000)
npm start
```

Frontend runs at `http://localhost:3000`

---

## Environment Variables

### Backend (`backend/.env`)

| Variable          | Required | Description                                 |
|-------------------|----------|---------------------------------------------|
| `NODE_ENV`        | No       | `development` or `production` (default: development) |
| `PORT`            | No       | Server port (default: 5000)                 |
| `MONGODB_URI`     | **Yes**  | MongoDB connection string                   |
| `JWT_SECRET`      | **Yes**  | Random secret ≥32 chars                     |
| `JWT_EXPIRE`      | No       | Token TTL (default: `7d`)                   |
| `FRONTEND_URL`    | No       | CORS origin (default: `http://localhost:3000`) |
| `SMTP_HOST`       | No       | Email host (for notifications)              |
| `SMTP_PORT`       | No       | Email port                                  |
| `SMTP_USER`       | No       | Email user                                  |
| `SMTP_PASS`       | No       | Email app password                          |

### Frontend (`frontend/.env`)

| Variable               | Description                             |
|------------------------|-----------------------------------------|
| `REACT_APP_API_URL`    | Backend API base URL                    |
| `REACT_APP_APP_NAME`   | App name (default: TaskFlow)            |

---

## API Documentation

**Base URL:** `http://localhost:5000/api`

All protected routes require: `Authorization: Bearer <jwt_token>`

---

### Authentication

#### POST `/auth/register`
Register a new user.

**Request body:**
```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "mypassword"
}
```
**Response `201`:**
```json
{
  "message": "Registration successful",
  "token": "eyJhbGci...",
  "user": { "_id": "...", "name": "Jane Smith", "email": "jane@example.com", "role": "user" }
}
```

---

#### POST `/auth/login`
**Request body:**
```json
{ "email": "jane@example.com", "password": "mypassword" }
```
**Response `200`:** Same shape as register response.

---

#### GET `/auth/profile` 🔒
Returns the current user.

**Response `200`:**
```json
{ "user": { "_id": "...", "name": "Jane Smith", "email": "...", "role": "user", "lastLogin": "..." } }
```

---

#### PUT `/auth/profile` 🔒
Update name or email.

**Request body:** `{ "name": "New Name" }`

---

#### PUT `/auth/change-password` 🔒
**Request body:** `{ "currentPassword": "old", "newPassword": "new123" }`

---

### Tasks

#### GET `/tasks` 🔒
Returns paginated tasks for the logged-in user.

**Query params:**

| Param       | Values                                     | Default     |
|-------------|--------------------------------------------|-------------|
| `status`    | `all`, `pending`, `in-progress`, `completed` | `all`     |
| `priority`  | `all`, `low`, `medium`, `high`             | `all`       |
| `search`    | string                                     | —           |
| `sortBy`    | `createdAt`, `dueDate`, `priority`, `title` | `createdAt` |
| `sortOrder` | `asc`, `desc`                              | `desc`      |
| `page`      | integer                                    | `1`         |
| `limit`     | integer (max 50)                           | `10`        |

**Response `200`:**
```json
{
  "tasks": [...],
  "pagination": { "current": 1, "pages": 3, "total": 25, "limit": 10 }
}
```

---

#### GET `/tasks/stats` 🔒
Dashboard statistics.

**Response `200`:**
```json
{
  "stats": {
    "total": 8,
    "byStatus": { "pending": 4, "in-progress": 2, "completed": 2 },
    "byPriority": { "low": 1, "medium": 4, "high": 3 },
    "overdue": 1,
    "recentTasks": [...]
  }
}
```

---

#### GET `/tasks/:id` 🔒
Single task detail.

---

#### POST `/tasks` 🔒
Create a task.

**Request body:**
```json
{
  "title": "Build the UI",
  "description": "Create all React components",
  "status": "pending",
  "priority": "high",
  "dueDate": "2025-02-01",
  "tags": ["frontend", "react"]
}
```
**Response `201`:** `{ "message": "Task created successfully", "task": { ... } }`

---

#### PUT `/tasks/:id` 🔒
Update a task. Same fields as POST, all optional.

---

#### DELETE `/tasks/:id` 🔒
**Response `200`:** `{ "message": "Task deleted successfully" }`

---

### Error Responses

All errors follow:
```json
{ "error": "Human-readable error message" }
```

| Code | Meaning                          |
|------|----------------------------------|
| 400  | Validation error / bad request   |
| 401  | Not authenticated                |
| 403  | Forbidden (role mismatch)        |
| 404  | Resource not found               |
| 429  | Rate limit exceeded              |
| 500  | Internal server error            |

---

## Sample Data

Run `npm run seed` inside `/backend` to populate:

**Users:**
| Email                  | Password     | Role  |
|------------------------|--------------|-------|
| alice@example.com      | password123  | admin |
| bob@example.com        | password123  | user  |

**Tasks (8):** mix of pending, in-progress, and completed with varying priorities and due dates.

---

## Deployment

### Database — MongoDB Atlas
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a database user under **Security → Database Access**
3. Whitelist `0.0.0.0/0` (or your server IP) under **Network Access**
4. Copy the connection string from **Connect → Drivers**:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/taskmanager?retryWrites=true&w=majority
   ```

---

### Backend — Render.com
1. Push code to GitHub
2. New → **Web Service** → connect your repo
3. **Root directory:** `backend`
4. **Build command:** `npm install`
5. **Start command:** `npm start`
6. Add environment variables under **Environment**:
   - `MONGODB_URI` — your Atlas URI
   - `JWT_SECRET` — generate with `openssl rand -hex 32`
   - `NODE_ENV` = `production`
   - `FRONTEND_URL` — your Vercel URL (add after step below)
7. Copy the Render service URL (e.g. `https://taskflow-api.onrender.com`)

---

### Frontend — Vercel
1. Push `frontend/` to GitHub (can be same repo)
2. New project at [vercel.com](https://vercel.com) → import repo
3. **Root directory:** `frontend`
4. **Framework Preset:** Create React App
5. Add environment variable:
   - `REACT_APP_API_URL` = `https://your-render-url.onrender.com/api`
6. Deploy → copy Vercel URL back into Render's `FRONTEND_URL`

---

### Production Checklist
- [ ] `JWT_SECRET` is a random 32+ char string (not the example)
- [ ] MongoDB Atlas whitelist includes Render IP (or use `0.0.0.0/0`)
- [ ] `NODE_ENV=production` set on Render
- [ ] `FRONTEND_URL` matches your Vercel domain exactly (no trailing slash)
- [ ] HTTPS enforced (automatic on both Vercel + Render)
- [ ] Remove demo credentials from Login page before launch

---

## License
MIT
