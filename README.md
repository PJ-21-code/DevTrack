# DevTrack

DevTrack is a lightweight issue tracker for developers to report, prioritize, assign, and track bugs and development tasks from a simple Kanban-style dashboard.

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

## Requirements

- Node.js 20.19 or later and npm.
- MongoDB running locally or a MongoDB connection string.

## Setup and run

1. Install each app's dependencies:

   ```sh
   npm install --prefix server
   npm install --prefix client
   ```

2. Copy `server/.env.example` to `server/.env`. In PowerShell:

   ```powershell
   Copy-Item server\.env.example server\.env
   ```

   Set `MONGODB_URI` to your development database and replace `JWT_SECRET` with a private random value of at least 32 characters. The API refuses the example placeholder. Keep `.env` private; it is ignored by Git.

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

## Tests and documentation

Run the backend API tests and build the frontend:

```sh
npm --prefix server test
npm --prefix client run build
```

Set `MONGODB_TEST_URI` to an isolated database named exactly `devtrack_test` to enable registration, login, persistence, CRUD, and ownership tests. Test setup verifies this exact database name before clearing test collections. Without that configuration, MongoDB-dependent suites are intentionally skipped; see [the testing record and manual checklist](docs/testing.md).

Development activities performed with CodeZero, independent checks, and outcomes are recorded in [the CodeZero experience log](docs/code0-experience.md). The `docs/screenshots/` directory is reserved for a genuine application screenshot; none is included until one has been captured.

## Security and known limitations

- Passwords are hashed with bcryptjs. JWTs are bearer access tokens with a one-day default expiry; the server does not keep a token revocation list.
- The server checks that each token's user still exists, requires a non-placeholder JWT secret of at least 32 characters, and performs a dummy password hash comparison for unknown login emails.
- The client stores the token in `localStorage` for this small application. JavaScript running through a successful cross-site scripting (XSS) attack could read it. The app avoids injecting untrusted HTML, but production should use HTTPS and strong XSS prevention. An HttpOnly secure cookie would reduce JavaScript access but requires a different cookie/CSRF design.
- There is no password recovery, refresh token, role system, Google OAuth, or drag-and-drop.
- Database-backed end-to-end workflows require a working MongoDB connection. Test and browser workflow outcomes are reported in `docs/testing.md`; do not treat skipped tests as passed.
