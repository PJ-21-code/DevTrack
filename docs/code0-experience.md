# CodeZero development activities

This log records five activities supported by the conversation and test/build output. It does not claim user observations, time savings, or browser results that were not recorded.

## 1. Planning and project foundation

- **Task/objective:** Plan a beginner-friendly MERN issue tracker and create the client/server starting structure.
- **CodeZero assistance:** Inspected the initial workspace, prepared the phased plan, scaffolded React/Vite and Express, configured the development proxy, and added the API health endpoint.
- **Files/components affected:** `client/package.json`, `client/index.html`, `client/vite.config.js`, `client/src/main.jsx`, `server/package.json`, `server/src/app.js`, `server/src/server.js`, `.gitignore`, plus the CodeZero plan metadata.
- **Suggestions accepted, modified, or rejected:** The Vite proxy and separate client/server layout were accepted. The user modified the scope to include a named user, isolated test database, security-limit documentation, and CodeZero activity records; those changes were incorporated. No separate proposal was recorded as rejected.
- **Independent verification:** Vite production build succeeded; Express health returned HTTP 200; both development servers responded.
- **Outcome/limitations:** Working scaffolds and health endpoint were established without changing Git configuration. No screenshot was captured.

## 2. Authentication and MongoDB integration

- **Task/objective:** Add named-user registration, login, session restoration, password hashing, and protected routes.
- **CodeZero assistance:** Implemented the Mongoose User model, MongoDB startup connection, bcryptjs hashing, JWT creation/verification, auth routes, and shared error handling.
- **Files/components affected:** `server/src/config/db.js`, `server/src/config/security.js`, `server/src/models/User.js`, `server/src/routes/auth.js`, `server/src/middleware/auth.js`, `server/src/middleware/asyncHandler.js`, `server/src/middleware/errorHandler.js`, `server/src/server.js`, `server/test/auth.test.js`.
- **Suggestions accepted, modified, or rejected:** The requested `name` field was included. Security review findings were accepted: reject example/short JWT secrets, use a dummy bcrypt comparison for unknown emails, and reject tokens after account deletion. The test database guard was tightened from a generic test-name check to exact `devtrack_test`. No finding from that review was intentionally rejected; the later recommendation for rate limiting is documented as an outstanding production limitation below.
- **Independent verification:** The Phase 2 auth-only run passed 8 tests against the verified test database; later complete backend runs also passed. Starting Express connected before listening, and its health endpoint returned `status: ok`.
- **Outcome/limitations:** Auth flows passed HTTP-level tests. Browser login/logout and session refresh behavior were not manually exercised.

## 3. Issue API and authorization

- **Task/objective:** Implement issue persistence and owner-scoped CRUD with validation.
- **CodeZero assistance:** Added the Issue schema, CRUD endpoints, validation, serialization, owner checks, and integration tests.
- **Files/components affected:** `server/src/models/Issue.js`, `server/src/routes/issues.js`, `server/test/issues.test.js`, and API documentation in `README.md`.
- **Suggestions accepted, modified, or rejected:** The user specified `Low`/`Medium`/`High` and `To Do`/`In Progress`/`Done`; these replaced the earlier proposed enum values. Ownership is derived from the verified token, and submitted owner fields are rejected. No request-body ownership shortcut was retained.
- **Independent verification:** The complete backend suite passed 17 tests against `devtrack_test`, including CRUD, invalid input/IDs, nonexistent records, and cross-user list/read/update/delete checks.
- **Outcome/limitations:** API-level persistence and authorization passed. Browser workflows were not part of this verification.

## 4. React dashboard and API integration

- **Task/objective:** Connect the React client to the auth and issue APIs and present the user's work.
- **CodeZero assistance:** Reused the auth/session and Fetch components, aligned status/priority controls with the backend, added assignee search, and updated dynamic To Do/In Progress/Done statistics.
- **Files/components affected:** `client/src/components/Dashboard.jsx`, `StatsCards.jsx`, `IssueFilters.jsx`, `KanbanBoard.jsx`, `IssueCard.jsx`, `IssueForm.jsx`, and feature wording in `README.md`. Existing `App.jsx`, `AuthForm.jsx`, and `api.js` were reused.
- **Suggestions accepted, modified, or rejected:** The exact backend enum values and assignee search requirement were adopted. Drag-and-drop and extra UI libraries remained out of scope.
- **Independent verification:** Vite built 30 modules successfully. The Vite `/api/health` proxy returned `status: ok`; the backend suite remained green.
- **Outcome/limitations:** The React bundle and dev proxy work. A browser walkthrough, console inspection, responsive visual review, screenshot, and demo were not performed.

## 5. Final review, security hardening, and submission records

- **Task/objective:** Address review findings and document actual project setup and verification.
- **CodeZero assistance:** Coordinated independent security/code reviews, applied findings, checked dependency audits, and prepared testing and project documentation.
- **Files/components affected:** `server/src/config/security.js`, `server/src/middleware/auth.js`, `server/src/routes/auth.js`, `server/src/routes/issues.js`, `client/src/components/Dashboard.jsx`, `server/src/app.js`, `.gitignore`, `server/.env.example`, `README.md`, `docs/testing.md`, and this file.
- **Suggestions accepted, modified, or rejected:** Accepted fixes for deleted-user tokens, expired-session 401 handling, missing-asset SPA fallback, production startup instructions, bcrypt's 72-byte UTF-8 password limit, and preventing overlapping status updates in the UI. Replaced the deprecated Mongoose update option after the test runner reported a warning. Mongoose was upgraded to resolve the driver advisory; nodemon was removed in favor of Node's built-in watch mode. Rate limiting was not added: a custom in-memory limiter would not be production-safe across multiple instances, and adding a dependency was outside this lightweight implementation's scope. The lack of automated frontend tests remains documented rather than represented as covered.
- **Independent verification:** Final backend suite: 18 passed, 0 failed. Client build: success. Server and client dependency audits: 0 vulnerabilities each. The 72-byte password boundary is covered by API tests. Status update serialization is covered by code review and build only, not a browser test. `.env` was not read or modified; Git status showed `server/.env` was not tracked.
- **Outcome/limitations:** Documentation reports the actual automated results and outstanding browser checks. Authentication rate limiting and automated frontend tests remain outstanding for a public deployment. No productivity metrics or personal learning claims are asserted.

**Developer reflection:** `[Complete with your own notes on what you learned, which CodeZero suggestions helped most, and any changes you would make next. No personal reflection was recorded during implementation.]`
