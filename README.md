# Event Planner: Event Scheduling and Priority Management System

A full-stack React application. Events are stored in **MongoDB** (through Mongoose) and always shown in priority order:
**High, then Medium, then Low**, and inside each priority by the **nearest date and start time**.

| Layer | Tech |
|---|---|
| Frontend | React 18, React Router DOM 6, Axios, Vite, CSS Modules |
| Backend | Node.js, Express, REST API |
| Database | MongoDB + Mongoose (local or Atlas) |
| Authentication | JWT, bcryptjs |

No JSON files and no `localStorage` hold event data. `localStorage` is used only for the theme and default-sort preference.

## Folder structure

```
event-planner/
├── backend/
│   ├── src/
│   │   ├── index.js                     starts server after DB connects
│   │   ├── app.js                       Express app, CORS, routes
│   │   ├── db/connectMongo.js
│   │   ├── models/Occasion.model.js     Mongoose schema + validation
│   │   ├── controllers/occasion.controller.js
│   │   ├── routes/occasion.routes.js
│   │   ├── middleware/                  errorHandler.js, validateOccasion.js
│   │   └── utils/                       sortOccasions.js, response.js
│   ├── scripts/importLegacyJson.js      one-time JSON -> MongoDB migration
│   ├── test/                            node:test unit tests
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── main.jsx                     BrowserRouter + providers
│   │   ├── App.jsx                      route table
│   │   ├── layouts/ShellLayout.jsx      sidebar + top bar + {children}
│   │   ├── pages/                       10 route pages
│   │   ├── components/{ui,layout,occasions,calendar}/
│   │   ├── context/OccasionProvider.jsx shared state (lifted up)
│   │   ├── hooks/                       useOccasions, useOccasionFilters
│   │   ├── services/occasionApi.js      Axios
│   │   ├── utils/                       sorting, dates, priority colours
│   │   └── styles/                      tokens.css, global.css, *.module.css
│   ├── .env.example
│   ├── netlify.toml
│   └── package.json
├── docs/SYLLABUS_GUIDE.md               concept mapping + faculty demo script
├── render.yaml
└── README.md
```

## Run it locally

**Requirements:** Node.js 18+, and either MongoDB Community running locally or a free MongoDB Atlas cluster.

**1. Backend**
```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
# edit .env if your MongoDB is not on 127.0.0.1:27017
npm run dev                 # API on http://localhost:8080
```
Check it: open http://localhost:8080/api/health

**2. Frontend** (second terminal)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev                 # app on http://localhost:5173
```

**3. Tests and production build**
```bash
cd backend  && npm test
cd frontend && npm run build
```

## REST API

All responses use `{ success, message, data }`. Errors use `{ success: false, message, errors? }`.

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account and return `{ user, token }` |
| POST | `/api/auth/login` | Validate credentials and return `{ user, token }` |
| GET | `/api/auth/me` | Return the current authenticated user |
| POST | `/api/auth/logout` | Stateless logout confirmation; the frontend clears the token |

Send a protected request with `Authorization: Bearer <token>`.

Example registration:
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Demo User","email":"demo@example.com","password":"DemoPass123"}'
```

Example response:
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": { "id": "<mongodb-user-id>", "name": "Demo User", "email": "demo@example.com" },
    "token": "<jwt>"
  }
}
```

JWT generation and verification:
- Registration/login signs a short-lived JWT with the user's MongoDB ID in `sub`.
- `/api/auth/me` and every `/api/events` route verify the bearer token before querying MongoDB.
- Missing, malformed, invalid, and expired tokens return `401`.
- Logout is client-side for this stateless implementation: no JWT is revoked server-side, and clearing localStorage removes it from future requests.

User isolation:
- Creating an occasion stores `req.user.id` in `Occasion.user`; clients cannot provide a different owner.
- Listing, retrieving, updating, and deleting always combines the occasion ID with `req.user.id`.
- Other users' occasions and non-existent IDs return `404`.

| Method | Endpoint | Success | Errors |
|---|---|---|---|
| POST | `/api/events` | 201 | 400 validation |
| GET | `/api/events` | 200, sorted by priority then date/time | |
| GET | `/api/events/:id` | 200 | 400 bad id, 404 |
| PUT | `/api/events/:id` | 200 | 400, 404 |
| DELETE | `/api/events/:id` | 200 | 400, 404 |

Try it:
```bash
curl -X POST http://localhost:8080/api/events \
  -H "Authorization: Bearer <jwt>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Viva rehearsal","date":"2026-12-10","startTime":"10:00","endTime":"11:00","priority":"High"}'
curl http://localhost:8080/api/events -H "Authorization: Bearer <jwt>"
```

## Verify persistence and sorting yourself

1. Add three events: one Low (soonest date), one High (latest date), one Medium. The list shows High, Medium, Low.
2. Add a second High event with an earlier date. It appears above the first High.
3. On **Priorities**, move the Low event to High. It jumps up immediately.
4. Refresh the browser, stop and restart the backend, close and reopen the app. Everything is still there.
5. Open MongoDB Compass, connect to your `MONGO_URI`, and look in `event_planner` > `occasions`. Your records are there.

## Migrating old JSON data

If your earlier project kept events in a JSON file:
```bash
cd backend
npm run import:legacy -- ../path/to/events.json --user-id <existing-user-id> --dry-run
npm run import:legacy -- ../path/to/events.json --user-id <existing-user-id>
```
It accepts a plain array or `{ "events": [...] }`, tolerates common field names (`name`, `venue`, `start_time`, `"9:30 AM"` times), skips records already imported, and reports invalid ones. The `--user-id` argument is mandatory, because legacy records must not be assigned to an arbitrary account. Records already stored without `user` remain inaccessible by every user and should be handled individually: assign the owner explicitly only after confirming the original owner, otherwise back up and remove them. It does not delete the JSON file.

## Deployment

### 1. Database: MongoDB Atlas
1. Create a free cluster. Under **Database Access** add a user with a password.
2. Under **Network Access** allow `0.0.0.0/0` (Render's IPs change on the free plan).
3. **Connect > Drivers**, copy the `mongodb+srv://...` string, replace `<password>`, and add `/event_planner` before the `?`.

### 2. Backend: Render
1. Push the project to GitHub.
2. Render > **New > Web Service**, pick the repo, set **Root Directory** `backend`, **Build** `npm install`, **Start** `npm start`.
3. Environment variables: `MONGO_URI` (Atlas string), `CLIENT_ORIGIN` (add after step 3), `NODE_ENV=production`. Render sets `PORT` itself.
4. Deploy and open `https://<service>.onrender.com/api/health`. (Free instances sleep, so the first request can take about 30 seconds.)

### 3. Frontend: Vercel
1. Vercel > **Add New > Project** and import the repository. Set **Root Directory** `frontend`, **Framework Preset** Vite, **Build** `npm run build`, **Output** `dist`.
2. **Site settings > Environment variables**: `VITE_API_URL=https://<service>.onrender.com` (no trailing slash, no `/api`).
3. Deploy, then copy the Vercel URL into Render's `CLIENT_ORIGIN` and redeploy the backend so CORS allows it.
4. `vercel.json` rewrites every path to `index.html`, so refreshing `/events/123` works.

`VITE_` variables are baked into the bundle at build time, so change one and you must redeploy. Never put `MONGO_URI` in the frontend.

## Troubleshooting

| Symptom | Fix |
|---|---|
| "Cannot reach the server" banner | Backend not running, or wrong `VITE_API_URL`. Restart `npm run dev` after editing `.env`. |
| Backend exits with "MONGO_URI is not set" | Create `backend/.env` from `.env.example`. |
| `ECONNREFUSED 127.0.0.1:27017` | Start MongoDB locally, or switch to an Atlas string. |
| CORS error in browser console | `CLIENT_ORIGIN` must exactly match the frontend URL, with no trailing slash. |
| 404 on refresh in production | Make sure `netlify.toml` is in `frontend/`. |
