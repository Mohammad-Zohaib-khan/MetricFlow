# MetricFlow release verification

## Local configuration

Use [the application](http://localhost:3100), [sign-in](http://localhost:3100/login), [dashboard](http://localhost:3100/dashboard) and [Mailpit](http://localhost:8025). The browser uses 3100. Port 3000 is the container listener and belongs to another application on this host.

### Google sign-in

**CONFIGURATION REQUIRED.** In Google Cloud configure the consent screen and any test users. Create an OAuth client of type Web application. Set Authorized JavaScript origins to `http://localhost:3100` and Authorized redirect URIs to `http://localhost:3100/api/auth/google/callback` with no trailing slash. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET privately. APP_URL is the browser origin. The callback is derived from APP_URL. If GOOGLE_REDIRECT_URI is provided it must match. Use the corresponding HTTPS origin and callback for production.

The mocked exchange tests cover the authorization code, S256, single-use state, wrong browser, unverified email, missing subject, email collision, provider failure and standard role. Google UserInfo supplies the verified address and immutable sub. Existing accounts require the bound subject and verified address. No email-only linking. Google sign-in fails closed for enrolled or required 2FA. Live credentials were absent.

### Email

Docker uses SMTP_HOST=mailpit and SMTP_PORT=1025. A host process uses 127.0.0.1:1025. No local credentials or TLS. Real production delivery needs a private relay, SMTP_FROM, SMTP_USER and SMTP_PASSWORD. Use port 465 with SMTP_SECURE=1 for implicit TLS, or 587 with SMTP_SECURE=0 and SMTP_REQUIRE_TLS=1 for STARTTLS where supported by the relay. Replace the Compose development values before deployment. Never expose Mailpit publicly.

The browser test is `node tests/verification/mailpit.mjs` on a disposable local instance. Registration sends a 24-hour verification link. Password recovery sends a one-hour link only for a verified address. Both use a SHA-256 digest and atomic claim. Registration, Mailpit receipt, verification, sign-in, recovery by email, old-password rejection, new-password acceptance, token replay denial and old-session rejection passed. An explicitly expired verification record returned 400.

## Permissions

| Operation | Admin | Standard user |
|---|---|---|
| Manage platform accounts and roles | Yes, last active admin protected | No |
| View private site analytics, KPI and export | Yes | Own or permitted team site |
| Change own password | Yes | Yes with current password |
| Access another user's private website | Yes | No |
| Create an administrator by registering | No | No |

The isolated copy assigns Demo SaaS to demo-user-a and Demo Blog to demo-user-b. Both accounts received 200 for their own site, stats, weekly KPI and export and 401 for all four peer requests. Both received 401 for admin listing and modifying another account. Self-promotion was ignored with 200 and the persisted role stayed user. An admin could create and demote a test admin. Its existing token immediately went from 200 to 401 for management. Last admin demotion returned 400, deactivation and invalid tokens returned 401. Five failures returned 401 and the sixth returned 429. Logout returned 200 and replay returned 401. The full integration suite also exercised team membership and permissions.

## Synthetic history and live collection

The original database held three websites, 16,109 session rows, 16,109 distinct visitor IDs, 16,109 visits, 34,186 pageviews and 11,742 custom events. Total events were 45,928, with 18,293 event data entries and 1,352 revenue rows. The UTC range was 2026-11-24 18:43:33.388 through 2026-12-25 18:29:40.665. The generator can create future times on the last day. Demo Blog had 207 events, Demo SaaS 45,721 and NovaCommerce zero. The source owner was admin for all three.

**Destructive seed warning.** scripts/seed/index.ts selects every website named Demo Blog or Demo SaaS without an owner constraint. Clear deletes revenue, event data, session data, website events, sessions, segments, reports and the websites for those IDs. Never clear a shared database. Create a fresh local database and dedicated role with access only to it. Set DATABASE_URL for that process, check current_database() and the empty website table after `pnpm db:migrate`, then run `pnpm db:seed --days 30 --verbose`. For another run create another empty database. No clear operation was run. Change the seeded administrator password. Create both demo users as platform users through Admin to Users and transfer the two synthetic sites to separate owners in the isolated copy.

A separate local page at 127.0.0.1:3218/qa loaded the actual script.js and recorded a button click. PostgreSQL stored /qa as type 1 and trial_click as type 2 for site 2d2bdd6a-7edd-4787-8e7d-6562e9143de8. Stats returned one pageview, one visitor and one visit. Realtime returned one view, one visitor and one event. The other user received 401. These rows are excluded from synthetic counts.

## Weekly KPI oracle

The default end is yesterday in the requested timezone. Boundaries are local midnights converted to UTC, with one millisecond subtracted from each exclusive end for the inclusive query. The New York fixture spans the March 2026 DST transition. Previous week starts March 2 at 05:00 UTC. Current week starts March 9 at 04:00 UTC and ends March 16 at 03:59:59.999 UTC. The previous end was exactly one millisecond before the current start.

The previous week has a two-page visit with a custom event over 60 seconds and one single-page visit at the boundary. The next week has one single-page visit at midnight. Each visit uses a separate visitor. A bounce has one page and no custom event. Duration is summed visit span divided by visits. Relative change divides the difference by the prior value.

| Metric | Expected previous to current | Observed | Observed change |
|---|---|---|---|
| Visitors | 2 to 1 | 2 to 1 | -50% |
| Sessions | 2 to 1 | 2 to 1 | -50% |
| Pageviews | 3 to 1 | 3 to 1 | -66.6667% |
| Custom events | 1 to 0 | 1 to 0 | -100% |
| Bounce rate | 50% to 100% | 50% to 100% | +50 points |
| Mean duration | 30 s to 0 s | 30 s to 0 s | -100% |

All three expected alerts fired at 20% visitor decline, 20% event decline and five points of bounce increase. Empty weeks returned six zeros, null relative changes and no alerts. The ZIP export contained the expected /fixed,2 (distinct visitors) and apostrophe-prefixed =sample,1. PostgreSQL aggregate conversion was preserved.
