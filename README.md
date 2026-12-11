# Task Manager Web App

A full-stack task management application built with **React (Vite)**, **Node.js**, **Express**, and **MongoDB**.

## Features

- **User Authentication**: Register and log in with `bcryptjs` password hashing and JSON Web Tokens (JWT).
- **Private Tasks**: Every task belongs to a specific user (`user` ObjectId reference). Users can only view, create, update, and delete their own tasks.
- **Task Management (CRUD)**: Create, view, update, filter by status, and delete tasks with `title`, `description`, `status` (`todo`, `in-progress`, `done`), and `dueDate`.
- **Responsive Design**: Clean layout that adapts to desktop and mobile screens.

## Project Structure

```text
task-manager/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── api/            # Fetch helper with JWT header
│   │   ├── components/     # AuthForm, Navbar, TaskForm, TaskCard, Dashboard
│   │   ├── context/        # AuthContext for login/register/logout state
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── vite.config.js      # Proxies /api requests to Express server
├── server/                 # Node + Express + MongoDB backend
│   ├── src/
│   │   ├── config/         # MongoDB connection
│   │   ├── middleware/     # JWT auth middleware
│   │   ├── models/         # Mongoose User and Task schemas
│   │   ├── routes/         # /api/auth and /api/tasks endpoints
│   │   ├── app.js          # Express app setup
│   │   └── server.js       # Server entry point
│   └── tests/              # Automated API integration tests
├── .env.example            # Sample environment variables
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- MongoDB (local MongoDB Community Server or a MongoDB Atlas connection string)

### 1. Configure Environment Variables

Copy `.env.example` into `server/.env`:

```bash
cp .env.example server/.env
```

Update `MONGO_URI` and `JWT_SECRET` inside `server/.env` if needed.

### 2. Install Dependencies

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 3. Run the App in Development

Start the backend (port `5000`) in one terminal:

```bash
cd server
npm run dev
```

Start the frontend (port `5173`) in another terminal:

```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests to `http://localhost:5000`.

> **Note:** If you do not have MongoDB installed locally and just want to try the app out, you can run `npm run dev:memory` inside `/server` to start the backend with an in-memory MongoDB instance.

### 4. Run Automated Backend Tests

```bash
cd server
npm test
```

## API Endpoints

| Method | Endpoint | Auth Required | Description |
| ------ | -------- | ------------- | ----------- |
| `POST` | `/api/auth/register` | No | Create a new account and receive a JWT |
| `POST` | `/api/auth/login` | No | Verify credentials and receive a JWT |
| `GET` | `/api/auth/me` | Yes | Get the currently logged-in user's profile |
| `GET` | `/api/tasks` | Yes | List all tasks owned by the logged-in user |
| `POST` | `/api/tasks` | Yes | Create a new task for the logged-in user |
| `GET` | `/api/tasks/:id` | Yes | Get a single task (must belong to user) |
| `PUT` | `/api/tasks/:id` | Yes | Update a task (must belong to user) |
| `DELETE` | `/api/tasks/:id` | Yes | Delete a task (must belong to user) |
