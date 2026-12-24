# CareerPilot

CareerPilot is a job application management platform built with MongoDB Atlas, Express, React, and Node.js. It brings opportunities, interviews, and progress analytics into one responsive workspace.

## Problem statement and objectives

Job searches often scatter information across spreadsheets, email, calendars, and browser tabs. CareerPilot aims to provide a private, organized pipeline where a user can record every opportunity, prepare for interviews, and see progress through live analytics.

Objectives: secure personal accounts; complete application and interview management; clear next steps; useful dashboard analytics; accessible, responsive SaaS style UI; maintainable code and documented API.

## Main features

- Registration, login, logout, Argon2id password hashes, short-lived JWT access tokens, rotating refresh sessions.
- Application CRUD, eight statuses, search, filter, sort, pagination, descriptions, notes, salary and dates.
- Interview CRUD linked to owned applications; outcomes, meeting links, upcoming schedule.
- Dashboard totals, status chart, monthly trend, upcoming interviews, recent activity; analytics page.
- Responsive landing, dashboard, pipeline, detail, form, interview, calendar, analytics, settings and 404 pages.
- Form validation, loading states, empty states, notifications and delete confirmation.

## Technology stack and architecture

The frontend uses React, Vite, JavaScript, Tailwind CSS, React Router, TanStack Query, React Hook Form, Zod, Recharts, Lucide React, and Axios. The backend uses Node.js, Express, Mongoose, MongoDB Atlas, JWT, Argon2, Helmet, CORS, and rate limiting. Tests are written with Vitest, React Testing Library, and Supertest.

```text
Browser (React) → Axios → Express /api/v1 → Mongoose → MongoDB Atlas
        access JWT       validation, ownership          users
        in memory         and analytics                  applications
        refresh cookie                                   interviews / refresh sessions
```

The client never connects directly to Atlas. API responses use a consistent success/error envelope. Every application and interview query includes the authenticated user ID. Login is rate limited. Refresh and logout use a same-origin check and an `HttpOnly` cookie.

## Folder structure

```text
client/                    React app, styles, reusable components, feature pages, UI tests
server/src/config/         Validated server configuration
server/src/db/             MongoDB Atlas connection
server/src/models/         Mongoose schemas and indexes
server/src/modules/        Auth, applications, interviews, analytics
server/src/middleware/     JWT auth, validation, error handling
server/tests/              Atlas API integration test suite
API.md                     Endpoint reference
TESTING.md                 Test plan and observed results
CODE0_ACTIVITY_REPORT.md   Template for genuine Code0 activities
```

## Database models and relationships

- **User:** name, unique email, Argon2id password hash, timestamps.
- **Application:** user reference, company, role, description, location, type, salary range, status, applied/follow-up dates, URL, source, notes, timestamps. Indexed by user/status/date.
- **Interview:** user and application references, company, position, scheduled time, round, type, meeting link, notes, outcome, timestamps. Indexed by user/date.
- **RefreshSession:** user reference, unique token ID, SHA-256 token hash, expiry and TTL index.

A user has many applications and refresh sessions. An application has many interviews. Deleting an application removes its linked interviews. Atlas is the only database used.

## API endpoints

See [API.md](API.md) for request shapes, query parameters, statuses and error codes. Main routes: `/auth/*`, `/applications`, `/interviews`, `/analytics/overview`, `/health` under `/api/v1`.

## Installation

Use an existing Node.js and npm installation. From the project root, install the locked dependencies locally in each app; no global packages or system configuration changes are required.

```powershell
npm ci --prefix client
npm ci --prefix server
```

Both client and server lockfiles are present. If registry access is blocked, resolve that access before retrying installation. Keep dependencies inside their respective project folders.

## MongoDB Atlas setup

1. Create an Atlas account and project, then create a MongoDB cluster.
2. In **Database Access**, create a database user with a strong password and access limited to the CareerPilot database as appropriate.
3. In **Network Access**, allow the IP addresses of your development or deployment environment. Avoid broad access where possible.
4. In **Connect → Drivers**, copy the Node.js SRV connection string. Set its database path to `careerpilot` and URL-encode reserved characters in the database password. A placeholder has this shape:

   ```text
   mongodb+srv://<DB_USER>:<DB_PASSWORD>@<CLUSTER_HOST>/careerpilot?retryWrites=true&w=majority
   ```

5. Copy `server/.env.example` to `server/.env`. Put the real URI and two different, long JWT secrets in that local file. Keep it out of Git and screenshots. Copy `client/.env.example` to `client/.env` only if you need to override the public API URL; never put secrets in client variables.
6. For integration tests, use a **separate Atlas database** named `careerpilot_test` and supply its URI as `TEST_MONGODB_URI` only while running those tests. See [TESTING.md](TESTING.md).

The server connects to Atlas before it starts accepting requests. Its default resolver must be able to resolve Atlas SRV records. If your environment requires a specific DNS resolver, set optional `MONGODB_DNS_SERVERS` in the local server configuration to one or more comma-separated IP addresses, for example `<DNS_IP_1>,<DNS_IP_2>`. Leave it empty to use Node.js defaults. The server validates the addresses and configures DNS before importing its MongoDB connection code; this setting does not replace Atlas network access rules.

## Environment configuration

| Server variable | Purpose |
|---|---|
| `PORT` | API port, normally `5000` |
| `NODE_ENV` | `development`, `test`, or `production` |
| `MONGODB_URI` | Atlas `mongodb+srv://` URI |
| `MONGODB_DNS_SERVERS` | Optional comma-separated DNS server IPs; empty uses Node.js defaults |
| `JWT_ACCESS_SECRET` | Long secret for 15-minute access JWTs |
| `JWT_REFRESH_SECRET` | Different long secret for refresh JWTs |
| `CLIENT_URL` | Exact frontend origin, normally `http://localhost:5173` |

The optional client variable `VITE_API_URL` is the public API base URL, for example `http://localhost:5000/api/v1`. It must contain no secret.

## Run locally

Open two terminals at the project root after configuring Atlas. In terminal 1, start the backend:

```powershell
npm run dev:server
```

In terminal 2, start the frontend:

```powershell
npm run dev:client
```

Visit `http://localhost:5173`. Check API health at `http://localhost:5000/api/v1/health`. The server validates environment variables and connects to Atlas before it starts listening.

## Testing and actual results

See [TESTING.md](TESTING.md). Intended commands: `npm test --prefix client`, `npm test --prefix server`, and `npm run build --prefix client`.

The execution record in [TESTING.md](TESTING.md) separates checks that passed, failed, and were not run. It records the earlier Vitest `spawn EPERM` failure and does **not** claim a successful Atlas integration test or a production build.

## Screenshots and demo

![Dashboard](./screenshots/dashobard.jpeg)

![Analytics](./screenshots/analytics.jpeg)

**Demo preparation (pending verification):** start both services, register a test account, create and update an application, schedule an interview, and confirm the dashboard and analytics reflect those records. Show the application filters, upcoming calendar, and mobile layout. Capture screenshots only from the running application and fill in the table above. No demo link or screenshot is currently claimed.

## Deployment

Build the client with `npm run build --prefix client` and host `client/dist` on a static host with SPA route fallback. Host `server` on a Node.js service using `npm start --prefix server`. Set production `CLIENT_URL`, `VITE_API_URL`, MongoDB Atlas URI, JWT secrets and `NODE_ENV=production`. Use HTTPS for both origins; refresh cookies are `Secure` in production. Allow the server's network access in Atlas. Run tests and smoke checks before deployment. This project has not been deployed or published.

## Known limitations

- The full frontend and backend test suites, production build, and normal startup after the optional DNS change have not been verified in the recorded environment; see [TESTING.md](TESTING.md).
- Atlas integration tests have not been shown to pass. An earlier connection attempt failed during SRV DNS resolution before authentication; the DNS configuration was added afterward but has not been retested in the recorded results.
- Application deletion and related interview deletion are sequential operations; a database failure between them may require cleanup of an orphaned interview.
- Authentication does not include email verification or password reset. These require a trusted email delivery service and additional flows.

## Future improvements

Email verification and password recovery, calendar export, reminders, saved views, attachment storage, and richer activity history can be added after the core assessment is verified.

## Assessment documentation

The [Code0 activity report](CODE0_ACTIVITY_REPORT.md) is a blank template for 3–5 genuine activities. No Code0 usage, screenshot, or development log is claimed here.
