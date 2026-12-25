# Phase 01 Report

## Phase status

**COMPLETED**

## Startup root cause

The Docker startup failure was reproducible at `scripts/start-docker.sh:11`: Alpine `/bin/sh` reported `set: line 11: illegal option -`. The file was stored with CRLF line endings, so the shell received `set -e\r`. It was not a database, migration, Dockerfile, or executable-permission failure.

The script is now stored with LF line endings. PostgreSQL 15 and the the upstream platform container are healthy on the disposable test stack.

## Working URLs

- Application: `http://localhost:3100`
- Heartbeat: `http://localhost:3100/api/heartbeat`
- Heartbeat response: HTTP 200, `{"ok":true}`
- The container-local heartbeat also returns `{"ok":true}`.

## Fixes implemented

1. Normalized `scripts/start-docker.sh` to LF line endings.
2. Fixed lint component structure in attribution, realtime, and virtualized table components.
3. Removed legacy `xml:space` and `enable-background` attributes from five SVG assets.
4. Fixed the anonymous `not-found` export naming.
5. Updated the event-data API test to include the contract-defined `grandTotal` field.

No application metric definitions or authentication behavior were changed.

## Quality gates

| Gate | Before Phase 01 | After Phase 01 |
|---|---|---|
| Docker startup | Application container exited; heartbeat unavailable | PostgreSQL and the upstream platform healthy; HTTP 200 |
| Database migrations | Not complete in a running app | 27 migrations found; none pending |
| Tracker test | 1558/1559 unit tests passed in a rerun | 1559/1559 passed |
| Targeted tracker regressions | 34 tests passed before full rerun | 36/36 passed |
| TypeScript | 2 refactor errors found after lint fixes | `tsc --noEmit` passed |
| Lint | 9 errors, 14 warnings | 0 errors, 14 warnings |
| Unit tests | 1558/1559; tracker failure | 1559/1559 passed |
| Package tests | 52 passed | 52 passed |
| API tests | 278/279 before stale expectation fix | 279/279 passed |
| Playwright E2E | Missing Chromium runtime; initial rerun blocked | 39/39 passed |
| Production build | Passed during Phase 00 | Passed after fixes |

## Functional smoke verification

Verified by API and Chromium suites:

- Valid login and logout.
- Invalid credential rejection.
- Protected and authenticated API access.
- User, team, website, and board creation/update/deletion flows.
- Website tracking configuration and website reset/transfer behavior.
- Custom event and collection API coverage.
- Cross-user and cross-team resource isolation expectations.
- Session modal behavior and UI navigation.

The browser suite passed 39 tests. The API suite passed 279 tests.

## Analytics accuracy

The disposable seed contains 114 pageviews. The suite verifies plan property values of `free=3` and `pro=3`, with `grandTotal=6`, and numeric revenue values equal the seeded purchase revenues. Collection tests also cover page views, custom events, invalid requests, date ranges, filtering, and batch payload behavior.

The following focused metrics were not asserted with an independent dashboard comparison in this phase:

- Bounce rate
- Average visit duration
- Date-range timezone display

These remain documented limitations rather than claimed passes.

## Security verification

- Invalid login: HTTP 400.
- Unauthorized API behavior: covered by API tests.
- Cross-user and cross-team isolation: covered in API/E2E suites.
- Password-change session replacement: passed.
- API key authentication and key revocation: passed.
- Production dependency audit: 12 vulnerabilities (5 high, 7 moderate).
- No critical dependency advisory was reported.
- This remains a local smoke assessment, not a complete security audit.

## Performance smoke

Five `/api/heartbeat` samples from the Windows host:

- p50: 6.897 ms
- p95: 7.282 ms
- Median and p95 are only local Docker smoke measurements.

Database migration check reported 27 migrations found and no pending migrations.

## Files modified

- `scripts/start-docker.sh`
- Attribution, realtime, virtualized list, and not-found source files
- Five SVG assets
- `tests/api/event-data.spec.ts`
- `docs/portfolio/` documentation

## Remaining limitations

- 14 Biome warnings remain: two global `isNaN` calls, one non-null assertion, simplifiable expressions, unused imports/variables/parameters, duplicate test titles, and the schema-version mismatch information.
- API coverage check exits nonzero for six untested funnel/goal endpoints; all 279 executable API tests pass.
- A new Playwright Chromium runtime was installed locally but is not a repository change.
- Independent bounce-rate and visit-duration synthetic dashboard calculations were not completed.
- The Playwright container test run modified the isolated seed database only.

## Phase 02 readiness

**READY**, provided Phase 02 remains focused on original analytics enhancement work and does not change authentication, metric definitions, branding, or the existing stack.
