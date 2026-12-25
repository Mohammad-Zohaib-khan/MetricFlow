# Phase 04 Resume and Interview Preparation

## 30-second introduction

MetricFlow is a privacy-focused analytics platform that extends the open-source analytics application with a polished SaaS dashboard, account registration, weekly KPI intelligence, threshold alerts, and rule-based business insights.

## 60-second explanation

MetricFlow uses Next.js and React for the UI, PostgreSQL and Prisma for persistence, and the upstream platform’s existing analytics collection and authorization infrastructure for events and tenant isolation. The dashboard composes real stats, pageview, metrics, and realtime APIs into a reference-driven interface. The original contribution includes the Weekly KPI module, synthetic demo workflow, registration, security throttling, and champagne design system.

## Interview questions

- What does MetricFlow add to the upstream platform? A polished dashboard, public entry/registration, weekly KPI reporting, and security/UI hardening.
- How are website records isolated? Existing server-side website/team authorization is used before analytics queries.
- How are KPIs calculated? Existing SQL metric queries return raw totals; the KPI module calculates percentage change and percentage points.
- How are zero comparisons handled? Previous-period zero values are marked unavailable or new rather than Infinity.
- How are sessions handled? Redis-backed sessions are deleted on logout; stateless sessions have bounded expiry.
- How is CSV export protected? Formula-trigger prefixes are replaced with a leading apostrophe.
- Did you rebuild the upstream platform? No. The project preserves the existing Next.js, React, PostgreSQL, Prisma, and analytics architecture.

## Resume bullets

- Built a reference-driven Next.js analytics SaaS interface with reusable white/champagne design-system components, responsive dashboard layouts, and real database-backed metric composition.
- Implemented public account registration and login throttling, 24-hour stateless session expiry, secure CSV export, and a weekly KPI/reporting module for the upstream platform-based analytics.
- Automated Docker/PostgreSQL demo setup and validation across TypeScript, Vitest, Playwright API, and Chromium UI test suites.
