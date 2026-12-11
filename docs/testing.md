# Testing and verification

## Environment and automated checks

Checks below were run in the DevTrack checkout with Node.js v22.19.0. The backend test script is Node's built-in test runner with Supertest requests; database-backed suites use `MONGODB_TEST_URI` only and refuse database names without `test` in the name.

| Check | Result |
|---|---|
| `npm --prefix server test` | Passed 6 runnable checks; 0 failed. The authentication and issue-CRUD suites were skipped because `MONGODB_TEST_URI` was not configured. |
| `npm --prefix client run build` | Passed; Vite transformed 30 modules and emitted the production bundle. |
| `npm --prefix server audit` | 0 vulnerabilities after updating the MongoDB driver chain and removing the vulnerable development watcher dependency. |
| `npm --prefix client audit` | 0 vulnerabilities. |
| `GET http://127.0.0.1:5000/api/health` | Returned HTTP 200 and `{"status":"ok"}` while the Express development server was running. |
| `GET http://127.0.0.1:5173/` | Returned HTTP 200 while the Vite development server was running. |

The test database suites contain ten cases covering registration, duplicate registration, login, invalid password, session restoration, issue CRUD, invalid enum/mass-assignment input, malformed IDs, deleted-account tokens, and cross-user read/update/delete isolation. Those cases have **not** been run: no test database URI was configured and `127.0.0.1:27017` was not accepting connections. They are skipped, not passed.

## Manual API and application checklist

Before testing, start a separate local MongoDB instance, copy `server/.env.example` to `server/.env`, set a real development `MONGODB_URI`, a distinct `MONGODB_TEST_URI` with a database name containing `test`, and a private random `JWT_SECRET`. Do not point automated tests at development data.

With the backend and frontend running, verify:

- [x] Health endpoint and Vite page respond successfully.
- [x] Built client is served by Express after the Vite production build.
- [x] Malformed registration data returns 400.
- [x] Missing or malformed bearer tokens are rejected with 401.
- [x] Unauthenticated issue access is rejected; malformed issue IDs and blank titles return 400.
- [ ] Register a named user, confirm the password is not returned, then log out and sign in again.
- [ ] Confirm an expired/deleted-account token returns the user to the sign-in screen after issue creation or editing.
- [ ] Create issues at each priority and status; verify they persist after reload.
- [ ] Edit, change status, assign, and delete issues.
- [ ] Create a second user and confirm issue list/read/update/delete remain owner-scoped.
- [ ] Search title and description, combine status and priority filters, and clear filters.
- [ ] Verify all dashboard statistics, loading/empty/error states, and a narrow/mobile viewport in a browser.

The unchecked items require a reachable database and/or browser-based manual verification and remain outstanding in this environment.

## Limitations

The auth and issue integration test suites did not connect to MongoDB, so persistent CRUD, user isolation, and end-to-end registration/login are not independently verified yet. The runnable API guard/validation cases, built-client Express fallback check, and initial health/Vite startup smoke checks were run. No screenshot has been captured; add a genuine screenshot to `docs/screenshots/` after a database-backed browser run. Do not mark the unchecked steps complete until they are actually tested.
