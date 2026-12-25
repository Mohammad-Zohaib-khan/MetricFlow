# Improvement Plan

## Existing issues

| Priority | Severity | Issue | Effort | Recommendation |
|---|---|---|---|---|
| P0 | High | Docker test container startup fails with `/bin/sh set -e` option compatibility | 0.5-1 day | Fix startup script compatibility and verify container health |
| P0 | High | Full runtime authentication, collection, and dashboard verification blocked | 1-2 days | Restore Docker startup and run seeded API/E2E suites |
| P1 | Medium | One tracker unit test sends unexpected fetch calls | 0.5-1 day | Isolate script initialization state and fix test or implementation root cause |
| P1 | Medium | Lint reports 9 errors and 14 warnings | 1-3 days | Prioritize correctness and hook/component diagnostics; avoid unrelated cleanup |
| P1 | Low | Unit date test depends on host timezone | 0.5 day | Make test time-zone input explicit and repeatable |
| P2 | Low | Biome schema is older than installed CLI | 0.5 day | Upgrade or align schema/config only after confirming expected formatting |

## Phase 01 resolved issues

- Docker startup CRLF incompatibility fixed and startup runtime verified.
- Tracker initialization test passes in the full unit suite.
- All lint errors are resolved; 14 warnings remain.
- The stale event-data API test expectation was corrected to include `grandTotal`.

## Phase 02 resolved issues

- Added the MetricFlow Weekly KPI and Threshold Alerts feature.
- Added formula-injection-safe CSV sanitization.
- Added and passed tests for all six previously uncovered saved funnel/goal operations.
- Applied targeted dependency overrides and cleared the production audit findings.

## Recommended original enhancement

**Weekly KPI Summary and Threshold Alerts**

Add a server-generated weekly analytics summary for a selected website, showing page views, unique visitors, sessions, bounce rate, average visit duration, event count, and week-over-week percentage change. Allow website owners to configure simple thresholds or minimum values and present clear “improved,” “declined,” or “needs attention” insights. Provide CSV export.

### Why useful

- Demonstrates frontend/backend integration and database aggregation.
- Uses existing upstream metrics and data without external AI or services.
- Gives business users actionable interpretation instead of raw charts.
- Can use deterministic unit and API tests with seeded data.

### Acceptance criteria

- A summary endpoint returns current period and prior period totals.
- Week-over-week deltas are defined and tested.
- Threshold configuration validates and persists per website.
- UI shows empty/error/loading states and no data without synthetic traffic labels.
- CSV export contains only data the authenticated user is authorized to view.
- Tenant isolation is covered by API tests.
- No modification to existing metric definitions or dashboard behavior.

## Features that remain unchanged

- Existing tracker protocol and event payload format.
- Existing authentication and two-factor behavior.
- Existing Prisma schema relationships unless a documented migration is required.
- Existing dashboard charts and KPI formulas.
- Existing team/website isolation rules.
- Existing tracking-script output and self-hosted deployment options.
