# Event Planner

A full-stack event planning app for scheduling and organizing personal events. Create an account to manage your events, browse them by priority or date, view them on a calendar, and track completed items.

## Features

- Register and sign in with email and password.
- Create, edit, view, complete, and delete events.
- Set a date, start and end times, priority, status, category, description, and location.
- Search events and filter by priority or status.
- View upcoming events, priority summaries, and completed events.
- Choose a light or dark theme and a default sort order.
- Keep each account's events private; event data is stored in MongoDB.

Events are sorted by priority (High, Medium, Low), then by date and start time by default. On the All Events page, you can instead sort by date.

## Tech stack

| Area | Technologies |
|---|---|
| Frontend | React 18, React Router 7, Vite, Axios, CSS Modules |
| Backend | Node.js, Express 4 |
| Database | MongoDB with Mongoose |
| Authentication | JWT and bcryptjs |
| Tests | Node.js built-in test runner |

## Project layout

```text
backend/
  src/
    controllers/       Authentication and event handlers
    db/                MongoDB connection
    middleware/        Authentication, validation, and rate limits
    models/            User and event schemas
    routes/            REST API routes
    utils/             JWT, response, and sorting helpers
  scripts/             Legacy JSON import utility
  test/                Backend tests
frontend/
  src/
    components/        UI, layout, event, and calendar components
    context/           Authentication and event state
    pages/             App pages
    services/          API client
    styles/            Global styles and CSS modules
docs/
  SYLLABUS_GUIDE.md
render.yaml            Optional Render service blueprint
```

## Run locally

### Requirements

- Node.js 20.19+ (or 22.12+) and npm.
- MongoDB Community running locally, or a MongoDB Atlas database.

### 1. Configure and run the backend

In a terminal from the project root:

```bash
cd backend
npm install
```

Before starting the backend, copy `backend/.env.example` to `backend/.env` from the project root (on Windows, run `copy backend\.env.example backend\.env`). Set `MONGO_URI` to your MongoDB connection string. The example is configured for a local MongoDB instance:

```env
MONGO_URI=mongodb://127.0.0.1:27017/event_planner
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1h
CLIENT_ORIGIN=http://localhost:5173
```

Use a unique, long random value for `JWT_SECRET`. Do not commit `.env` files.

Start the API:

```bash
npm run dev
```

The API runs at `http://localhost:8080`. Check that it is available at [http://localhost:8080/api/health](http://localhost:8080/api/health).

### 2. Configure and run the frontend

In a second terminal from the project root:

```bash
cd frontend
npm install
```

Before starting the frontend, copy `frontend/.env.example` to `frontend/.env` from the project root (on Windows, run `copy frontend\.env.example frontend\.env`). The default API URL is for local development:

```env
VITE_API_URL=http://localhost:8080
```

Run the app:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173), then register an account.

### Tests and production build

Run backend tests:

```bash
cd backend
npm test
```

Build the frontend:

```bash
cd frontend
npm run build
```

## API

The API is rooted at `/api`. Successful responses use `{ "success": true, "message": "...", "data": ... }`. Protected endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Register and receive a user and JWT |
| POST | `/api/auth/login` | Sign in and receive a user and JWT |
| GET | `/api/auth/me` | Get the authenticated user |
| POST | `/api/auth/logout` | Logout confirmation; the client clears its token |
| GET | `/api/events` | List the signed-in user's events |
| POST | `/api/events` | Create an event |
| GET | `/api/events/:id` | Get one of the signed-in user's events |
| PUT | `/api/events/:id` | Update one of the signed-in user's events |
| DELETE | `/api/events/:id` | Delete one of the signed-in user's events |

Registration requires a name, valid email, and a password of at least eight characters with uppercase, lowercase, and numeric characters. Event data is scoped to the authenticated user. Logout is stateless: the server does not revoke JWTs, so the client removes the stored token.

## Deployment

### MongoDB

Create a MongoDB Atlas database and copy its connection string. Ensure the deployment host can connect to the cluster, and use a database user with a strong password.

### Backend on Render

The repository includes a Render Blueprint in `render.yaml`. Create a Blueprint instance from the repository, or create a Web Service manually with:

- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/api/health`

Set these environment variables in Render:

| Variable | Value |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string |
| `CLIENT_ORIGIN` | Deployed frontend origin, without a trailing slash |
| `JWT_SECRET` | A strong, unique secret (the Blueprint generates one) |
| `JWT_EXPIRES_IN` | Optional; defaults to `1h` |
| `NODE_ENV` | `production` |

Render provides `PORT` automatically. After deployment, verify `https://<your-service>.onrender.com/api/health`.

### Frontend on Netlify

Create a Netlify site from the repository and configure:

- Base directory: `frontend`
- Build command: `npm run build`
- Publish directory: `dist`
- Environment variable: `VITE_API_URL=https://<your-service>.onrender.com`

The API URL must not end in a slash or include `/api`. The included `frontend/netlify.toml` configures the build and SPA route fallback. After deploying the frontend, set `CLIENT_ORIGIN` in Render to its exact origin and redeploy the backend.

`VITE_API_URL` is included in the frontend bundle at build time, so redeploy after changing it. Never put database credentials or other secrets in frontend environment variables.

## Import legacy JSON events

The backend includes a one-time migration script for importing an old JSON event file. It requires the MongoDB URI and an existing account's MongoDB user ID. Preview validation first with `--dry-run`:

```bash
cd backend
npm run import:legacy -- ../path/to/events.json --user-id <existing-user-id> --dry-run
npm run import:legacy -- ../path/to/events.json --user-id <existing-user-id>
```

The importer accepts a JSON array or an object containing an `events` or `data` array. It does not delete the source file. Review the import and confirm the assigned account before removing any old data.

## Troubleshooting

| Issue | Check |
|---|---|
| Backend cannot connect to MongoDB | Confirm MongoDB is running and `MONGO_URI` is correct. |
| Backend reports missing `JWT_SECRET` | Set `JWT_SECRET` in `backend/.env` or the hosting environment. |
| Frontend cannot reach the API | Check the backend is running and `VITE_API_URL` is the API origin without `/api`. |
| Browser reports a CORS error | Set `CLIENT_ORIGIN` to the exact frontend origin, without a trailing slash. |
| A deployed frontend route returns 404 on refresh | Confirm Netlify is using `frontend/netlify.toml` and the `frontend` base directory. |
