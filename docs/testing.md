# Testing and verification

## Environment and automated checks

Checks below were run in the DevTrack checkout with Node.js v22.19.0. The backend test script is Node's built-in test runner with Supertest requests; database-backed suites use `MONGODB_TEST_URI` only and refuse to run cleanup unless the URI targets the exact `devtrack_test` database.

| Check | Result |
|---|---|
| `npm.cmd --prefix server test` | Passed all 17 backend tests, including Phase 2 auth and Phase 3 issue integration cases. No tests failed or skipped; database setup verified the exact `devtrack_test` name before cleanup. |
| `npm --prefix client run build` | Passed; Vite transformed 30 modules and emitted the production bundle. |
| `npm --prefix server audit` | 0 vulnerabilities after updating the MongoDB driver chain and removing the vulnerable development watcher dependency. |
| `npm --prefix client audit` | 0 vulnerabilities. |
| `npm.cmd --prefix server start` | Connected to MongoDB and logged that the API was listening on port 5000 before the process was stopped. |
| `GET http://127.0.0.1:5000/api/health` | Returned `status: ok` from the MongoDB-connected Express process. |
| `GET http://127.0.0.1:5173/` | Returned HTTP 200 while the Vite development server was running. |

The authentication API tests cover registration without returning the password hash, duplicate registration, case-insensitive login, invalid credentials, `/auth/me`, invalid registration, and missing, malformed, and expired JWT rejection. Issue tests cover CRUD, defaults, status/priority updates, invalid input and IDs, nonexistent issues, unauthenticated access, and cross-user isolation.

## Manual API and application checklist

The auth test setup verifies that `MONGODB_TEST_URI` targets a separate database named exactly `devtrack_test` before clearing its user collection. Use a private random `JWT_SECRET`; do not point automated tests at development data.

With the backend and frontend running, verify:

- [x] Health endpoint and Vite page respond successfully.
- [x] Built client is served by Express after the Vite production build.
- [x] Malformed registration data returns 400.
- [x] Missing or malformed bearer tokens are rejected with 401.
- [x] Unauthenticated issue access returns 401.
- [x] With an authenticated database user, malformed issue IDs and blank issue titles return 400.
- [x] Register a named user, confirm the password is not returned, reject duplicate email, and sign in with valid credentials.
- [x] Reject invalid credentials and verify the authenticated `/auth/me` response.
- [x] Reject missing, malformed, and expired bearer tokens.
- [ ] Verify logout and session restoration through the browser UI.
- [ ] Confirm an expired/deleted-account token returns the user to the sign-in screen after issue creation or editing.
- [x] Create, retrieve, update status/priority, and delete issues through the API.
- [x] Confirm a second user cannot read, update, or delete another user's issue.
- [ ] Create issues at each priority and status through the browser; verify they persist after reload.
- [ ] Edit, change status, assign, and delete issues through the browser.
- [ ] Search title and description, combine status and priority filters, and clear filters.
- [ ] Verify all dashboard statistics, loading/empty/error states, and a narrow/mobile viewport in a browser.

The unchecked items require a reachable database and/or browser-based manual verification and remain outstanding in this environment.

## Limitations

Phase 2 authentication and Phase 3 issue CRUD/ownership tests connected to the verified `devtrack_test` database and passed. Browser-based workflows remain unverified. The runnable API guard/validation cases, built-client Express fallback check, and both dev-server startup smoke checks were run. No screenshot has been captured; add a genuine screenshot to `docs/screenshots/` after a database-backed browser run. Do not mark the unchecked steps complete until they are actually tested.
