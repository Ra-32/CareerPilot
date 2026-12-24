# Testing CareerPilot

This document separates **planned coverage** from **observed results**. The results below are historical checks from project preparation; no tests were run while updating this document. A test file's presence does not mean it passed.

## Major workflows to verify

| Area | Checks |
|---|---|
| Authentication | Registration, login, invalid credentials, protected routes, access-token refresh, logout, and profile update |
| Applications | Create, view, edit, delete, validation, search, status filter, sorting, pagination, and user ownership |
| Interviews | Create for an owned application, edit, delete, upcoming schedule, and user ownership |
| Analytics | Status totals, monthly trend, upcoming interviews, and recent activity against actual Atlas records |
| Frontend | Form errors, successful submissions, list interactions, navigation, loading/empty/error states, and responsive layouts |
| Operations | Atlas connection, normal API startup, `/api/v1/health`, and frontend production build |

The backend integration test file covers registration/login, invalid credentials, protected routes, application and interview CRUD/ownership, analytics, refresh, and logout. Client tests cover authentication forms, application required fields, and list search/filter interaction. Other workflows in the table still need manual or additional automated verification.

## Commands and test database

From the project root, after installing dependencies locally and configuring the server:

```powershell
npm test --prefix client
npm test --prefix server
npm run build --prefix client
npm run dev:server
```

Backend integration tests require `TEST_MONGODB_URI` for a **separate MongoDB Atlas database named `careerpilot_test`**. They are skipped when that variable is missing or points elsewhere. Do not point destructive test cleanup at the main `careerpilot` database. Set the test URI only in the current PowerShell process, without putting the real value in this document:

```powershell
$env:TEST_MONGODB_URI = '<ATLAS_URI_FOR_careerpilot_test>'
npm test --prefix server
Remove-Item Env:TEST_MONGODB_URI
```

The integration suite creates temporary users and removes records belonging to those users after execution. A skipped suite is **not** a passing Atlas test.

## Actual execution record

| Check | Observed result | Status |
|---|---|---|
| `node --check` on 27 backend source/test JavaScript files | No syntax errors in the earlier check, before the later DNS entry-point edit | **Passed at that time; current revision not rechecked** |
| Environment schema and database-name checks | Required settings validated; the URI selected `careerpilot` in an earlier check | **Passed at that time** |
| Express app on a temporary local port | App initialized and `/api/v1/health` returned the expected response, without an Atlas connection | **Passed in isolation** |
| Initial client/server test attempts | `vitest` was unavailable before local dependencies appeared | **Failed to start** |
| Later `npm test --prefix server` | Vitest failed with `spawn EPERM` before collecting tests | **Failed to start** |
| Later single-thread Vitest retry | Also failed with `spawn EPERM` during Vite path resolution | **Failed to start** |
| Initial frontend build attempt | `vite` was unavailable at that time | **Failed to start; not rerun after installation** |
| Atlas connection and ping | SRV DNS lookup returned `ECONNREFUSED` before authentication | **Failed in that environment** |
| Normal backend startup with Atlas settings | Stopped after the same DNS failure; configured-port health endpoint was unreachable | **Failed at that time** |
| Atlas integration suite | No completed run against `careerpilot_test` | **Not executed** |
| Normal startup, full frontend tests, and production build after the DNS configuration change | No recorded run | **Not executed** |

An optional `MONGODB_DNS_SERVERS` setting was added after the DNS failure. The user subsequently confirmed SRV resolution using a specified resolver, but no later Atlas connection, normal startup, or integration-test success has been recorded here.

## Known limitations and next verification

- Vitest worker creation failed with `spawn EPERM` in the earlier execution environment. Run the suites in an environment that permits the required processes before reporting test outcomes.
- The isolated health check proves the Express route works; it does not prove Atlas-backed startup or database workflows.
- Client form/list tests do not cover every page or responsive viewport. Review the UI manually and add tests for remaining critical interactions as needed.
- No successful Atlas integration test, current production build, or end-to-end demo is documented. Record the date, command, result, and any fix after each real run.

For a manual smoke check after Atlas-backed startup succeeds: request `GET http://localhost:5000/api/v1/health`, register a test user, create and edit an application, add an interview, and confirm the dashboard and analytics reflect the records. Capture genuine screenshots only after completing those steps.
