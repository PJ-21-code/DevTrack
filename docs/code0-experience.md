# CodeZero development activities

This log records work and checks actually performed in this development session. The implementation and verification were done with CodeZero assistance in the DevTrack checkout; the listed commands and HTTP checks are the independent evidence. Database-backed workflows remain explicitly unverified.

## 1. Client/server foundation

- **CodeZero assistance:** Created the Vite React client, Express server entry points, `/api` proxy, environment example, Node/environment ignores, and `/api/health`.
- **Independent verification:** Ran `npm --prefix client run build` and `npm --prefix server test`; both succeeded. Started both development servers and requested the Vite root and Express health URL; both returned HTTP 200.
- **Outcome:** The frontend and health endpoint started and responded. No existing Git configuration or unrelated root files were changed.

## 2. Authentication and persistence foundation

- **CodeZero assistance:** Added the named User model, MongoDB connection, bcrypt password hashing, JWT auth middleware, registration/login/session routes, and API error handling.
- **Independent verification:** Backend tests passed for malformed registration data, missing/malformed tokens, and health. The MongoDB-backed registration/login/session cases were skipped because no isolated test URI or local MongoDB server was available.
- **Outcome:** The auth API and integration cases are implemented, but actual persistent account creation and login still need a configured test database.

## 3. Issue API and ownership

- **CodeZero assistance:** Added the Issue model, field validation, REST CRUD routes, owner-scoped lookups, and tests for validation, CRUD, and cross-account isolation.
- **Independent verification:** Backend test command passed all runnable request checks; `npm --prefix server audit` reported zero vulnerabilities. The database-dependent CRUD and cross-user tests were skipped due to missing MongoDB test configuration.
- **Outcome:** Validation and authorization paths are present; real database-backed ownership behavior is not yet independently verified.

## 4. Dashboard and workflow integration

- **CodeZero assistance:** Built the auth form, dashboard statistics, search/filters, Kanban columns, issue editor/cards, Fetch helper, responsive CSS, and production static-client serving.
- **Independent verification:** `npm --prefix client run build` succeeded and `npm --prefix client audit` reported zero vulnerabilities. Earlier, the Vite development server responded with HTTP 200. No database-backed browser walkthrough was possible in the current environment.
- **Outcome:** The React application compiles and the startup smoke check passed; interactive workflows and responsive appearance still need browser verification with MongoDB running.

## Independent review

An independent security review and code review found several issues, which were addressed before completion:

- The API now rejects the example JWT secret and any secret shorter than 32 characters. Login performs a bcrypt comparison against a dummy hash for an unknown email, and protected requests verify that the token's user still exists.
- Create/edit requests now clear an expired session on HTTP 401, and missing asset paths no longer fall back to the SPA HTML.
- The README now documents production build/start commands. Backend tests include deleted-account token coverage and are serialized to prevent auth/issue test suites from clearing the same isolated database concurrently.
- The security review could not run dependency audit itself, so it was checked in this workspace: `npm --prefix server audit` and `npm --prefix client audit` each reported zero vulnerabilities.

The database-backed tests and browser workflows remain unverified because no isolated MongoDB test database was available.
