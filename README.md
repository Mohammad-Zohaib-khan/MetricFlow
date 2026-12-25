# MetricFlow

MetricFlow is a self-hosted analytics dashboard that compares two completed weeks, flags changes in engagement and exports the underlying numbers. It extends an existing open-source analytics platform. The original copyright and MIT terms are in [LICENSE](LICENSE).

![MetricFlow dashboard with synthetic traffic](docs/screenshots/freeze-dashboard.png)

## Run locally

Use Docker Desktop with Linux containers and Compose. Copy the environment template to an untracked .env file. Set LOCAL_DB_PASSWORD, APP_SECRET and TWO_FACTOR_ENCRYPTION_KEY to independent random 64-character hexadecimal strings. Use the same database password in DATABASE_URL. Generate each with the following command.

```sh
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

Run `docker compose -p metricflow up -d --build` on a clean machine. The local project uses a named database volume. Check the [heartbeat](http://localhost:3100/api/heartbeat), open [MetricFlow](http://localhost:3100/) and use [Mailpit](http://localhost:8025/) for local mail. Change the seeded admin password immediately. Keep the stack private. The test Compose file uses temporary storage and must never be used to manage the persistent demo.

## Engineering scope

- The upstream project provides the tracker, event storage, most SQL aggregations, platform and team permissions, reports and two-factor authentication.
- MetricFlow adds the branded application entry, verification and recovery by email, Google login integration, session hardening, the 30-day dashboard, weekly comparisons, alert thresholds and CSV safeguards.
- [Release evidence, configuration, demo and resume](docs/portfolio/RELEASE.md) | [Architecture](docs/portfolio/ARCHITECTURE.md) | [Interview notes](docs/portfolio/INTERVIEW_GUIDE.md) | [Screenshots](docs/screenshots/)

## Development

Use Node 24 and Corepack with the pinned package manager. Run `corepack pnpm install --frozen-lockfile`, point DATABASE_URL at a dedicated local PostgreSQL database and run `corepack pnpm db:migrate`. Set APP_URL to the browser origin. Run `corepack pnpm dev --port 3100` only if that port is free. See the release report for local mail configuration and isolated integration tests.
