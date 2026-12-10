# Authentication rollout checklist

Authentication is intentionally fail-closed. Do not disable Cloudflare Access until the rollout checklist below has passed against the deployed application.

## Required deployment configuration

Set these in the deployment platform's encrypted environment/secrets UI (not in chat and not in source control):

- `DATABASE_URL` — existing PostgreSQL database.
- `BETTER_AUTH_URL=https://outbound.reelity.io` — canonical public origin.
- `BETTER_AUTH_SECRET` — at least 32 random characters; keep it stable across deploys.
- `INITIAL_ADMIN_EMAIL=reelity.io@gmail.com` — the sole first-account bootstrap identity. It must sign in using Google with a verified matching email.
- `GOOGLE_AUTH_CLIENT_ID` and `GOOGLE_AUTH_CLIENT_SECRET` — dedicated Google OAuth client in the existing project. Add this authorized redirect URI: `https://outbound.reelity.io/api/auth/callback/google`.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM` — SMTP relay settings for verification, invite, and password-reset messages.
- Optional comma-separated `AUTH_TRUSTED_ORIGINS` for explicitly approved additional origins; do not use wildcards in production.

Google sign-in credentials for this feature are separate from the Gmail integration credentials stored in Connections. Auth secrets are validated when auth is used at runtime rather than during `next build`, since deployment secret stores commonly inject them only when the production server starts. A production server started without the required auth configuration returns HTTP 503 for protected pages and auth endpoints; configure all values before opening access to users.

## Database change

Back up PostgreSQL first, then apply the additive, idempotent auth migration:

```sh
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f drizzle/0001_auth_and_actor.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f drizzle/0002_user_access_history.sql
```

The first migration creates Better Auth tables and adds an optional actor reference to `activity_log`; the second adds per-user workspace permissions and a durable audit log, backfilling retained actor-attributed activity. These migrations do not alter or remove leads, tracking, or existing settings data. Apply them in order, and do not deploy the auth-gated application before they are applied.

## First-admin bootstrap and rollout

1. Deploy with the environment above and the migration applied. Keep Cloudflare Access enabled.
2. Visit `/sign-in` and use Google with the verified `reelity.io@gmail.com` account. The first matching Google-verified account is assigned the admin role; ordinary public account creation remains disabled.
3. Verify an admin can access `/settings` and `/users`; verify a normal invited user receives 403 from admin APIs and cannot open either page directly.
4. From `/users`, invite one test user. Confirm both verification and password-setup email delivery, expiry behavior, and successful sign-in.
5. Test password reset, Google sign-in/account linking, role changes, account disable/delete, last-admin protections, sign-out, and session revocation.
6. Audit the API/page authorization matrix and confirm `npm run typecheck`, production build, and live smoke tests before considering any Access policy change.

Cloudflare Access and the tracking Worker are independent of app authentication. Keep Access enabled until the deployed tests pass; keep the tracking Worker separate.
