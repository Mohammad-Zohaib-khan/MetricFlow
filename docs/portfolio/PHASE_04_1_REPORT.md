# Phase 04.1 Report

## Status

**IMPLEMENTATION COMPLETE — EXTERNAL CONFIGURATION REQUIRED**

## Implemented

- User account registration API and UI
- Public login/registration/forgot/reset/verify routes
- Google OAuth authorization-code start and callback routes
- OAuth state and PKCE code-verifier validation
- Verified Google email/account linking with standard User role
- Hashed, expiring, single-use verification/reset tokens
- Password reset and email verification database models
- Nodemailer SMTP-compatible email delivery
- Mailpit added to Docker Compose
- 24-hour stateless sessions
- Login attempt throttling
- Last active administrator protection
- 30-day reference dashboard
- Synthetic demo data generator
- Three demo accounts and NovaCommerce website creation

## Google OAuth configuration

Set:

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URI=http://localhost:3100/api/auth/google/callback`

Live verification remains configuration-dependent.

## Email configuration

Local Mailpit:

- UI: `http://localhost:8025`
- SMTP: `localhost:1025`

Production SMTP requires `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM`.

## Synthetic dataset

The existing `pnpm db:seed --clear --days 30 --verbose` generator produced:

- 98 Blog sessions
- 16,011 SaaS sessions
- 45,928 events
- 18,293 event data entries
- 1,352 revenue entries

## Remaining external verification

- Google OAuth live exchange
- External SMTP delivery
- Full API/E2E rerun
- Full unit suite rerun
- Accessibility automation

## Demo accounts

- Admin: `admin`
- Standard User A: `demo-user-a`
- Standard User B: `demo-user-b`

Passwords are development-only and must be changed before production use.
