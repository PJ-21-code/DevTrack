# Testing and verification

## Reproduce the checks

Requirements: Node.js 20.19+ and MongoDB Atlas or MongoDB running locally. Install dependencies with `npm install --prefix server` and `npm install --prefix client`. Configure `server/.env` with:

- `MONGODB_URI` for application data.
- `MONGODB_TEST_URI` targeting a separate database named exactly `devtrack_test`.
- A private random `JWT_SECRET` of at least 32 characters.

The test suites load `MONGODB_TEST_URI` and check its database path is exactly `devtrack_test` before any destructive cleanup. They never use `MONGODB_URI`. Do not run tests with production data.

Run the backend tests and frontend build:

```powershell
npm.cmd --prefix server test
npm.cmd --prefix client run build
```

The standard npm equivalents are `npm --prefix server test` and `npm --prefix client run build`.

## Automated results

Checks were run in this checkout with Node.js v22.19.0. These are actual results, not estimates:

| Check | Result |
|---|---|
| `npm.cmd --prefix server test` | **18 passed, 0 failed, 0 skipped.** Authentication and issue integration cases connected to `devtrack_test`; the exact database name check ran before cleanup. |
| `npm.cmd --prefix client run build` | **Passed.** Vite transformed 30 modules and emitted the production bundle. |
| `npm.cmd --prefix server audit` | **0 vulnerabilities** reported. |
| `npm.cmd --prefix client audit` | **0 vulnerabilities** reported. |
| Express startup and `GET /api/health` | Connected to MongoDB before listening; health response returned `status: ok`. |
| Vite development `/api/health` proxy | Returned `status: ok` through Vite to Express. |
| Express production static serving | Built client test returned HTTP 200; an absent `.js` asset returned 404 rather than the SPA HTML. |

### Test coverage

- **Authentication:** named user registration, password hash excluded from response, duplicate email, case-insensitive login, invalid credentials and registration, the 72-byte bcrypt password boundary (including multibyte Unicode), session restoration, missing/malformed/expired JWTs, and minimum JWT secret validation.
- **Issues:** create/list/read/update/delete, default values, status and priority updates, required title and invalid fields, unsupported owner assignment, invalid and nonexistent IDs, unauthenticated access, deleted-account tokens, and cross-user list/read/update/delete isolation.
- **Security/authorization:** all tests use a valid user token when required; issue queries are owner-scoped; request bodies cannot set or change `owner`; tests assert another user's issue is not exposed or modified.

## Manual browser checklist

The following UI behavior is implemented but was not exercised in a browser in this environment. No browser console inspection, screenshot, or deployed demo is available.

- [ ] Register and sign in from the UI; confirm an invalid login displays a useful error.
- [ ] Refresh after sign-in and confirm the session is restored; log out and confirm the token/session is cleared.
- [ ] Create an issue using each priority and status; verify it appears in the right column and totals update.
- [ ] Edit title, description, assignee, status, and priority; reload and confirm persistence.
- [ ] Delete an issue and verify the confirmation prompt and updated counts.
- [ ] Search by title, description, and assignee; combine status and priority filters; clear filters.
- [ ] Verify empty, loading, success, and API error states.
- [ ] Check the browser console/network panel for errors and failed API requests.
- [ ] Check desktop and mobile-width layouts.
- [ ] Capture a genuine dashboard screenshot in `docs/screenshots/` and provide a demo URL only if one is actually available.

## Known issues and limitations

- Automated backend integration and production build checks passed, but browser interactions above remain unverified.
- There is no automated frontend test suite; UI behavior is covered only by the manual checklist above. Status controls are disabled while a save is in flight to prevent overlapping status requests, but this was verified by code review/build rather than a browser workflow.
- Login and registration have no rate limiting. Before public deployment, add throttling appropriate to the deployment topology; an in-memory per-process limit is insufficient for multiple instances.
- JWTs are stored in `localStorage`; successful XSS could expose them. The app avoids injecting untrusted HTML, but production still requires HTTPS and XSS prevention.
- There is no token revocation, refresh token, password recovery, MFA, role system, or Google OAuth.
- No screenshot or deployed demo is included. Do not mark manual checklist items complete without performing them.
