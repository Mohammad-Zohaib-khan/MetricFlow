# Interview Guide

## What the upstream platform does

the upstream platform is a privacy-first, open-source web and product analytics platform. It collects page views and custom events, identifies sessions and visits, and presents dashboards for traffic, behavior, geography, devices, goals, funnels, retention, and revenue.

## Real-world business problem

Businesses need to understand acquisition and engagement without relying only on invasive tracking. the upstream platform provides a self-hosted or cloud dashboard for measuring whether users visit, convert, retain, and encounter performance or error issues.

## Tracking data collection

The browser tracker reads the URL, title, referrer, screen, language, hostname, and website identifier, then sends events to `/api/send`. The server validates the payload, identifies the session and visit, checks bots and blocked IPs, and stores event and session information. Custom events and event properties follow the same collection pipeline.

## Storage and processing

PostgreSQL stores application entities and event/session data. Prisma provides typed database access. ClickHouse can be used for analytics-heavy querying. SQL aggregation returns visitor, page-view, session, bounce, duration, source, geographic, device, funnel, and conversion metrics. Redis can support session storage and caching.

## Frontend/backend communication

Next.js renders the dashboard and serves API route handlers. React Query retrieves route-handler JSON and manages loading/error/caching behavior. Chart components transform API responses into Chart.js or map visualizations.

## Authentication and authorization

The login route validates the username/password against the user record. Passwords are bcrypt hashes. A JWT or Redis-backed session identifies the user. Optional two-factor authentication is supported. Authorization checks are applied to teams, websites, reports, admin operations, shares, and API keys.

## SQL and KPI calculations

KPI calculations are performed in SQL or query abstractions. Typical definitions include page views as event counts, visitors as distinct visitor identities or sessions depending on the metric, sessions by visit/session identifiers, bounce behavior based on visit activity, and visit duration from first and last event timestamps. Exact definitions must be read from the query implementation rather than assumed.

## Important trade-offs

- PostgreSQL is operationally simple and supports transactions; ClickHouse improves large-volume analytics but adds infrastructure.
- Privacy-first anonymous tracking reduces personal-data exposure but can limit individual-level identity resolution.
- Cookie-free sessions may rely on privacy-preserving session identifiers and IP/user-agent inputs, where supported.
- SQL aggregation favors correctness and maintainability; materialization may be needed for very large scale.
- Incremental setup should preserve upstream behavior rather than rewrite the architecture.

## Common interview questions

**Why Next.js and Prisma?** Next.js combines UI and API routes; Prisma provides typed, migration-oriented database access.

**How is tenant isolation enforced?** Website/team ownership is represented in database relationships and enforced by route authorization before queries execute.

**How does bounce rate work?** It depends on the implementation’s session/visit event logic; report the exact implementation, not a generic assumption.

**How does a custom event differ from a page view?** Both use the collection pipeline, but an event name marks a custom event and optional event data is stored separately.

**What would you improve first?** Restore the local Docker baseline, fix the startup-script defect, and complete deterministic runtime verification before adding features.

**How would the proposed feature scale?** Reuse existing SQL aggregation, paginate or cap large ranges, cache only appropriately authorized summaries, and avoid external services.

## MetricFlow Weekly KPI

The original Weekly KPI module compares the last completed seven days with the previous seven days. It reuses the upstream platform's existing website-stat and event-stat queries rather than recalculating analytics in JavaScript. It uses percentage change for counts, percentage-point change for bounce rate, and explicit unavailable/new states for zero denominators. Threshold alerts are deterministic and evaluated on demand. CSV export sanitizes spreadsheet formula prefixes. The rule-based implementation was chosen for explainability and deterministic testing instead of AI.

## Scope distinction

The repository functionality described above is upstream functionality. MetricFlow adds the implemented weekly KPI summary.
