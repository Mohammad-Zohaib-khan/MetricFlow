# Architecture

## Overview

the upstream platform is a Next.js application that combines server-rendered UI, route-handler APIs, PostgreSQL persistence, and privacy-oriented browser tracking. PostgreSQL is the primary application database. Prisma manages the schema and application writes. ClickHouse is an optional analytics backend for high-volume aggregations. Redis is an optional session/cache backend.

```mermaid
flowchart LR
    Browser[Browser or Tracker Script] -->|POST /api/send| Send[Collection API]
    Send --> Session[Session Resolver]
    Session --> PG[(PostgreSQL)]
    Send --> CH[(Optional ClickHouse)]
    UI[Next.js Dashboard] -->|Route handlers| API[the upstream platform APIs]
    API --> Auth[JWT or Redis Session]
    API --> Prisma[Prisma]
    Prisma --> PG
    API --> CH
```

## Major components

- `src/app`: Next.js pages and API route handlers.
- `src/components`: dashboard, form, chart, navigation, and shared UI components.
- `src/lib`: authentication, cryptography, collection, request parsing, and application helpers.
- `src/queries`: Prisma and SQL abstractions for data access and analytics aggregation.
- `src/queries/sql`: metric, page-view, session, event, funnel, goal, and reporting queries.
- `prisma/schema.prisma`: application entities and relationships.
- `prisma/migrations`: PostgreSQL migration history.
- `db/clickhouse`: optional ClickHouse schema and migrations.
- `public/script.js`: browser tracking artifact built from `src/tracker`.
- `scripts/test-api.ts` and `tests/api`: disposable Docker/PostgreSQL API testing.

## Database relationships

The core relationships are:

- User has websites, teams, reports, boards, API keys, and optional two-factor state.
- Team contains members and websites.
- Website belongs to a user or team and owns events and reports.
- Session belongs to a website and contains website events.
- WebsiteEvent belongs to a website and session and can contain custom EventData.
- SessionData stores session-level properties keyed per session.

Prisma uses relation mode and UUID identifiers for the application entities.

## Tracking and analytics pipeline

1. The tracker resolves page, title, referrer, URL, device, language, and optional custom event data.
2. `/api/send` validates the collection payload and applies bot/IP checks.
3. The collection resolver identifies or creates a session and visit.
4. PostgreSQL or ClickHouse receives session and event records.
5. Dashboard route handlers query metric definitions and return aggregated JSON.
6. React Query and dashboard components render charts and KPI cards.

## Authentication and authorization

Login verifies a bcrypt password and issues a secure JWT session or Redis-backed session. Optional two-factor authentication can require an additional verification step. API routes use authorization helpers for admin, user, team, website, share, and resource ownership decisions.

## SQL and aggregation

Analytics metrics are implemented in database query code rather than calculated entirely in the browser. SQL combines event and session dimensions for counts, distinct visitors, date series, traffic sources, devices, geography, funnels, goals, retention, revenue, and custom event properties.

## Weekly KPI extension

The MetricFlow Weekly KPI route is an original extension of the existing upstream architecture. It calls `getWebsiteStats` and `getWebsiteEventStats` for the current and immediately preceding seven-day ranges, then applies typed percentage, percentage-point, alert, and insight calculations in `src/lib/weekly-kpi.ts`. It does not alter the database schema or existing metric SQL.

## Identity and authorization

```mermaid
flowchart TD
    Register --> Pending[Standard account] --> Mail[SMTP verification] --> Confirm[Atomic single use] --> Login
    Login --> Password --> Challenge{2FA enabled?}
    Challenge -->|Yes| OTP[5 minute password-bound challenge] --> Session
    Challenge -->|No| Session
    Google --> State[Browser PKCE cookie and database state] --> Code[Google token and UserInfo]
    Code --> Identity[Verified email and Google subject] --> Policy[Reject collisions and required second factor] --> Session
    Session --> Check[JWT expiry, logout digest, password fingerprint and fresh user]
    Check --> Access[Platform role, website ownership, team or scoped share]
    Reset[Verified email reset] --> Change[Atomic password change] --> Check
```

## Database relationships

```mermaid
erDiagram
    USER ||--o{ AUTH_TOKEN : "logical user ID"
    USER ||--o{ TEAM_USER : joins
    TEAM ||--o{ TEAM_USER : includes
    TEAM o|--o{ WEBSITE : manages
    USER o|--o{ WEBSITE : owns
    WEBSITE ||--o{ SESSION : identifies
    SESSION ||--o{ WEBSITE_EVENT : generates
    WEBSITE_EVENT ||--o{ EVENT_DATA : describes
    WEBSITE ||--o{ REVENUE : records
```

These are logical associations. A visitor corresponds to a distinct session_id in the selected window. A visit corresponds to visit_id. Analytics rows do not represent registered platform users.
