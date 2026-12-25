# Baseline Test Report

| Check | Command | Expected | Observed | Status |
|---|---|---|---|---|
| Repository state | `git status --short --branch` | Clean baseline | Clean `master` before setup | Pass |
| Toolchain | `node --version`, `npm --version`, Docker versions | Required tools available | Node v24.19.0, npm 11.17.0, Docker 29.2.1 | Pass |
| Package installation | `corepack pnpm install --frozen-lockfile` | Dependencies install reproducibly | Dependencies installed | Pass |
| Package tests | `pnpm test:packages` | Workspace tests pass | 52 tests passed across 4 files | Pass |
| Build packages | `pnpm build:packages` | Packages compile | api-client and MCP built | Pass |
| Production build | `pnpm build` | Application builds | Next.js build completed successfully | Pass |
| Unit tests | `pnpm test` | Suite passes | Initial run: 1553/1554 pass, one timezone failure | Fail |
| Unit tests, timezone | `TZ=America/Los_Angeles pnpm test` | Suite passes | 1558/1559 pass; tracker initialization test failed | Fail |
| Lint | `pnpm lint` | No lint failures | 9 errors, 14 warnings, 8 infos | Fail |
| Docker Compose validation | `docker compose ... config --quiet` | Configuration valid | Valid | Pass |
| API Docker stack | `pnpm test:api` | PostgreSQL and app start; tests run | PostgreSQL healthy; app container exited before heartbeat | Fail |
| Database connectivity | Docker/Postgres healthcheck | Database healthy | PostgreSQL became healthy | Partial |
| Functional browser tests | Playwright suite | Auth and core workflows pass | Not run because app stack failed | Unverified |
| Analytics accuracy | Seed/API suite | Deterministic metrics match known seed | Not run because app stack failed | Unverified |

## Unit test details

The first unit run under the Windows timezone had one date-range failure. A rerun with `TZ=America/Los_Angeles` resolved the date test. The remaining failure is `src/tracker/index.test.ts: does not initialize when no currentScript and no hostUrl`; the mocked fetch was called twice unexpectedly.

The package test run passed:

- api-client: 23 tests
- MCP: 29 tests

## Build details

The production build passed tracker compilation, recorder compilation, GeoIP generation, OpenAPI generation, package builds, Next.js compilation, static generation, and postbuild.

## Phase 01 updates

- Docker startup and heartbeat now pass at `http://localhost:3100`.
- PostgreSQL reports 27 migrations and no pending migrations.
- Full unit suite passes: 1559/1559 tests.
- Targeted tracker suite passes: 36/36 tests.
- Package suite passes: 52 tests.
- TypeScript check passes.
- Lint has 0 errors and 14 remaining warnings.
- API suite passes: 279/279 executable tests.
- Chromium E2E suite passes: 39/39 tests.

## Phase 02 updates

- Unit suite passes: 1571/1571 tests.
- Package suite passes: 52/52 tests.
- API suite passes: 281/281 tests.
- API coverage passes: 193/193 operations, 0 uncovered.
- Chromium suite passes: 40/40 tests.
- TypeScript and production build pass.
- Lint remains 0 errors and 14 warnings.
- Dependency audit reports no known vulnerabilities after targeted overrides.
