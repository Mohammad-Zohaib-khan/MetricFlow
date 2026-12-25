# Phase 02 Report

## Phase status

**COMPLETED**

## Original feature

Added the MetricFlow **Weekly KPI Summary** for authorized website users. It compares a completed seven-day period with the preceding seven-day period and includes:

- Visitors
- Page views
- Sessions
- Bounce rate
- Average visit duration
- Custom events
- Absolute and percentage changes
- Percentage-point changes for bounce rate
- Configurable decline/increase threshold alerts
- Rule-based business insights
- Formula-injection-safe CSV export

The feature is on-demand only. It does not introduce a scheduler, email service, queue, AI service, or external analytics dependency.

## Business problem

Teams need a concise weekly interpretation of traffic and engagement rather than reviewing individual charts in isolation. The module converts existing upstream metrics into a reusable comparison report and deterministic threshold indicators.

## Existing functionality reused

- `getWebsiteStats` for visitors, page views, visits, bounces, and total duration
- `getWebsiteEventStats` for custom event totals
- Existing website authorization and team isolation
- Existing timezone/date filters
- Existing `DownloadButton` and React Zen components
- Existing navigation and website context

## Original implementation

- KPI calculation module: `src/lib/weekly-kpi.ts`
- CSV sanitization module: `src/lib/csv.ts`
- API route: `GET /api/websites/{websiteId}/weekly-kpi`
- UI route: `/websites/{websiteId}/weekly-kpi`
- Navigation entry: `Weekly KPI`
- MetricFlow branding on login, desktop/mobile navigation, and metadata

No database schema migration or internal package rename was introduced.

## KPI formulas

- Page views: count of non-custom, non-performance event types in the existing metric query
- Visitors: distinct session count
- Sessions: distinct visit count
- Bounce rate: `min(bounces, visits) / visits * 100`
- Average visit duration: `totaltime / visits`, in seconds
- Custom events: count of event type 2
- Percentage change: `(current - previous) / previous * 100`
- Zero previous value: percentage unavailable; positive current value is marked `new`; no `Infinity` is returned
- Bounce-rate change: percentage points, `currentRate - previousRate`

## Threshold behavior

The defaults are:

- Visitor decline: 20%
- Custom-event decline: 20%
- Bounce-rate increase: 5 percentage points

Threshold boundaries are inclusive. A threshold is not evaluated when the prior period is zero.

## Authorization and data flow

1. The browser calls the weekly KPI route with the website ID and optional week end/timezone/threshold parameters.
2. The route validates the request and verifies website access.
3. The route calculates the current and previous seven-day ranges in the requested timezone.
4. Existing PostgreSQL/ClickHouse statistics queries return raw KPI totals.
5. The KPI module calculates changes, states, alerts, and rule-based insights.
6. React renders cards, alerts, loading/error/empty states, and CSV export.

## CSV security

CSV values beginning with `=`, `+`, `-`, `@`, tab, or carriage return receive a leading apostrophe. This protection is now shared by the generic download component and the existing website ZIP export.

## Branding

MetricFlow replaces user-facing application titles and primary navigation/login names. The existing upstream logo assets remain in place and the login page explicitly identifies MetricFlow as an open-source extension of the upstream platform.

## Existing functionality verification

- PostgreSQL and application containers: healthy
- Heartbeat: HTTP 200
- 27 migrations: no pending migrations
- Existing collection/dashboard routes remained operational

## Quality gates

| Gate | Phase 01 | Phase 02 |
|---|---|---|
| Unit tests | 1559/1559 | 1571/1571 |
| Package tests | 52/52 | 52/52 |
| API tests | 281/281 after Phase 02 API additions | 281/281 |
| API coverage | 193/193 | 193/193 |
| Chromium E2E | 39/39 | 40/40 |
| TypeScript | Passed | Passed |
| Production build | Passed | Passed |
| Lint | 0 errors, 14 warnings | 0 errors, 14 warnings |
| Dependency audit | 5 high, 7 moderate | 0 known vulnerabilities |

The API coverage gate passed with 191 documented operations covered and 2 allowlisted operations.

## Dependency security

The reported advisories were resolved with targeted pnpm overrides:

- `cross-spawn`: 6.0.8 and 7.1.1 floors
- `mysql2`: 3.25.0 floor
- `css-what`: 8.1.0 floor
- `domutils`: 4.1.0 floor

The final `pnpm audit --prod` reports no known vulnerabilities. Compatibility was checked through build, unit, API, and Chromium suites.

## Analytics accuracy

Existing SQL tests independently verify:

- Bounce counting treats one-page, no-custom-event visits as bounces.
- Custom events do not count toward bounce eligibility.
- Duration uses the first/last non-performance event.
- Visits with no page views are excluded.
- PostgreSQL and ClickHouse paths preserve the same bounce/duration definitions.

The new weekly module unit tests verify positive, negative, no-change, zero-previous, threshold boundary, and percentage-point behavior.

## Changed event-data test

The Phase 01 expectation was updated to include `grandTotal: 6`. The API contract and `getEventDataValues` SQL return `grandTotal`, so the corrected test reflects verified behavior rather than hiding an application defect.

## Screenshots

- Light: [test-results/metricflow-weekly-kpi-light.png](../../test-results/metricflow-weekly-kpi-light.png)
- Dark: [test-results/metricflow-weekly-kpi-dark.png](../../test-results/metricflow-weekly-kpi-dark.png)
The screenshots use synthetic/empty website data and are not real traffic evidence.

## Remaining limitations

- A goal-conversion KPI was not added because this phase should reuse existing report definitions and avoid duplicating goal configuration.
- Alerts are evaluated on demand; no scheduled notifications are implemented.
- Bounce and duration use the existing metric definitions and are not statistically significant estimates.
- The 14 existing lint warnings remain documented and are not lint errors.

## Interview explanation

The feature uses existing upstream SQL metric functions, calculates completed-period comparisons in a small typed module, and applies rule-based thresholds. Percentage change divides the absolute change by the previous period and is not used when the denominator is zero. Bounce-rate changes use percentage points because they compare two percentages. Authorization is enforced before both raw metric queries and CSV data are returned. Rule-based insights were selected because they are deterministic, auditable, explainable, and require no external AI service.
