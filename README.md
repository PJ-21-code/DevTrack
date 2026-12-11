# DevTrack

DevTrack is a lightweight issue tracker for developers to report, prioritize, assign, and track bugs and development tasks from a simple Kanban-style dashboard.

## Problem statement

Bug reports and small development tasks are often scattered across notes and chat messages. DevTrack gives an individual developer a simple, private place to create issues, prioritize them, and see work progress without requiring a heavyweight project-management platform.

## Features

- Register and sign in with an email, password, and display name.
- Create, view, update, and delete issues; assign a developer using a text field.
- Prioritize issues as Low, Medium, or High.
- Track issues as To Do, In Progress, or Done.
- Search by title, description, or assignee and filter by status and priority.
- See total, To Do, In Progress, and Done issue counts.
- Keep each user's issues private with backend ownership checks.

## Technology and architecture

- **Client:** React, Vite, JavaScript, plain CSS, and the Fetch API.
- **Server:** Node.js, Express, Mongoose, MongoDB, bcryptjs, and JWT.
- **Data:** Users and Issues are separate MongoDB collections; each issue references its owner.
- **Layout:** `client/` contains the Vite single-page application. `server/` contains Express routes, middleware, models, database setup, and API tests. Vite proxies `/api` requests to Express during development; Express serves the built client in production.

```text
client/
  src/
    components/      AuthForm, Dashboard, stats, filters, board, cards, issue form
    App.jsx          Session restoration and authenticated view
    api.js           Fetch helper and API error type
    styles.css       Responsive application styles
  vite.config.js     Development /api proxy
server/
  src/
    config/          MongoDB and JWT configuration helpers
    middleware/      Authentication, async route, and error handling
    models/          User and Issue Mongoose schemas
    routes/          Authentication and issue REST endpoints
    app.js           Express routes and built-client serving
    server.js        Environment loading, DB connection, and listener
  test/              Node test runner and Supertest API tests
docs/
  testing.md
  code0-experience.md
  screenshots/       Genuine screenshots, when captured
```

## Requirements

- Node.js 20.19 or later and npm.
- MongoDB Atlas or a local MongoDB instance.

## Setup and run

1. Install each app's dependencies:

   ```sh
   npm install --prefix server
   npm install --prefix client
   ```

2. Create `server/.env` from the example only if one does not already exist. Never overwrite an existing environment file. In PowerShell:

   ```powershell
   if (!(Test-Path server\.env)) { Copy-Item server\.env.example server\.env }
   ```

   Replace the placeholders with your Atlas cluster username, URL-encoded password, and cluster host. Configure `MONGODB_URI` to use the `devtrack` database and `MONGODB_TEST_URI` to use the separate `devtrack_test` database. In Atlas, create a database user and allow the development machine's IP in Network Access. Set `JWT_SECRET` to a private random value of at least 32 characters; the API refuses the example placeholder. Keep `.env` private; it is ignored by Git.

   `server/.env.example` contains placeholders only:

   ```dotenv
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/devtrack?retryWrites=true&w=majority
   MONGODB_TEST_URI=mongodb+srv://<username>:<password>@<cluster-host>/devtrack_test?retryWrites=true&w=majority
   JWT_SECRET=replace-this-with-a-long-random-secret
   JWT_EXPIRES_IN=1d
   ```

3. Ensure MongoDB is available at the configured URI, then start the backend in one terminal:

   ```sh
   npm --prefix server run dev
   ```

4. Start the frontend in another terminal:

   ```sh
   npm --prefix client run dev
   ```

   Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The Express API listens on port 5000 by default. Check it at `http://localhost:5000/api/health`; it should return `{"status":"ok"}`.

## Production startup

With MongoDB configured and the environment variables set, build the client and start Express:

```sh
npm --prefix client run build
npm --prefix server start
```

Express serves the generated client from `client/dist` and handles the API on the same origin. Set `PORT` if the default port 5000 is unavailable.

## API documentation

With the backend running, open Swagger UI at [`http://localhost:5000/api-docs`](http://localhost:5000/api-docs). The machine-readable OpenAPI document is available at [`http://localhost:5000/api-docs.json`](http://localhost:5000/api-docs.json).

To try protected endpoints, select **Authorize**, paste only the JWT token into the bearer authorization field, and close the dialog. Swagger UI adds the `Bearer` scheme automatically. Obtain a token from `POST /api/auth/register` or `POST /api/auth/login`.

## REST API

All endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/auth/register` | No | Register with `name`, `email`, and `password`; returns a token and safe user data |
| POST | `/auth/login` | No | Sign in with `email` and `password` |
| GET | `/auth/me` | Yes | Get the current user's safe profile |
| GET | `/issues` | Yes | List the signed-in user's issues |
| POST | `/issues` | Yes | Create an issue |
| GET | `/issues/:id` | Yes | Read an owned issue |
| PUT | `/issues/:id` | Yes | Update one or more issue fields |
| DELETE | `/issues/:id` | Yes | Delete an owned issue |
| GET | `/health` | No | Check API availability |

Issue fields are `title`, `description`, `assignee`, `priority`, and `status`. Priority is `Low`, `Medium`, or `High`; status is `To Do`, `In Progress`, or `Done`. The server validates values and scopes every issue read, update, and delete to the authenticated user. Invalid input returns 400, unauthenticated requests 401, missing or non-owned issues 404, duplicate registration 409, and unexpected server errors a generic 500 response.

Create request example:

```json
{
  "title": "Fix login timeout",
  "description": "Session expires before sign-in completes.",
  "assignee": "Alex",
  "priority": "High",
  "status": "To Do"
}
```

Update requests accept any subset of the issue fields, for example `{"status":"Done","priority":"Medium"}`. The owner is always derived from the verified token and cannot be changed through the API.

## Tests and documentation

Run the backend API tests and build the frontend:

```sh
npm --prefix server test
npm --prefix client run build
```

The backend tests use `MONGODB_TEST_URI` only, and verify that it targets exactly `devtrack_test` before clearing test data. Never point test runs at `MONGODB_URI`. The final run passed all 18 backend tests; the client production build transformed 30 modules successfully. Browser workflows have not been independently verified; see [the detailed results and manual checklist](docs/testing.md).

Development activities performed with CodeZero, independent checks, and outcomes are recorded in [the CodeZero experience log](docs/code0-experience.md). The `docs/screenshots/` directory is reserved for a genuine application screenshot; none is included until one has been captured.

## Screenshot and demo

- **Dashboard screenshot:** `[Placeholder: add a genuine screenshot at docs/screenshots/dashboard.png after browser verification]`
- **Demo:** `[Placeholder: add a demo URL if the application is deployed]`

## Security and known limitations

- Passwords are hashed with bcryptjs. JWTs are bearer access tokens with a one-day default expiry; the server does not keep a token revocation list.
- The server checks that each token's user still exists, requires a non-placeholder JWT secret of at least 32 characters, and performs a dummy password hash comparison for unknown login emails.
- Passwords must contain at least 8 characters and are limited to bcrypt's 72-byte UTF-8 input limit to avoid silent truncation.
- The client stores the token in `localStorage` for this small application. JavaScript running through a successful cross-site scripting (XSS) attack could read it. The app avoids injecting untrusted HTML, but production should use HTTPS and strong XSS prevention. An HttpOnly secure cookie would reduce JavaScript access but requires a different cookie/CSRF design.
- Authentication routes do not currently have rate limiting. Add production-appropriate shared throttling before exposing the service publicly; a per-process in-memory limiter would not protect a multi-instance deployment.
- There is no password recovery, refresh token, role system, Google OAuth, or drag-and-drop.
- Search and filtering are performed in the browser over the authenticated user's retrieved issues. There is no pagination or multi-user collaboration.
- Database-backed end-to-end workflows require a working MongoDB connection. Test and browser workflow outcomes are reported in `docs/testing.md`; do not treat skipped tests as passed.

## Future improvements

- Complete and record the manual browser checklist and capture a genuine screenshot.
- Add pagination for larger personal issue lists and decide whether to adopt a safer HttpOnly-cookie session design.
- Consider Google OAuth only after the core experience and security review are complete.
