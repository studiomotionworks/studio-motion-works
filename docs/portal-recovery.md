# Portal login recovery

## Current authentication setup

Cloudflare Access protects the portal at /portal-access-key with its email
One-time PIN. This is a separate layer from Payload's email/password login.
Access email delivery does not configure Payload password-reset email.

All six direct Payload packages are pinned to 3.94.2. Keep their versions aligned.
The root Payload config sets auth.passwordHashIterations to 100000, using
Payload's native support for Cloudflare Workers' PBKDF2 iteration limit.
Do not restore the old JavaScript PBKDF2 fallback or password-hashing patches.

The admin UI workaround runs during postinstall. Its source-module and public
bundle patterns were reviewed for 3.94.2; it must be reviewed again on upgrades.

## Recovering the first administrator

First deploy the updated build. Verify the live users table is empty before
using /portal-access-key/create-first-user. Do not delete existing users or
content to make this page available. If users already exist, use the existing
account or an approved password recovery procedure.

Pass Cloudflare Access, then create the first Payload user with a new strong
password saved in a password manager. Do not put passwords in files, commands,
logs, or chat. Test login/logout and record creation after registration.

Existing 600000-iteration password hashes cannot be verified by Workers' native
crypto. Changing the config does not convert those hashes. Those accounts need
a password reset, or a successful login in a trusted Node deployment configured
for 100000 iterations so Payload can rehash them. See the official documentation:
https://payloadcms.com/docs/authentication/overview

## Local password reset without email

Keep the local app running at http://localhost:3000. In a second terminal in
motion-studio, set PORTAL_USER_EMAIL to the email of the local account, then run:

    npm run portal:reset-link:local

The operator-only command uses Payload's built-in forgot-password API with email
disabled and prints a private reset link valid for 15 minutes. Open that link in
your browser and enter a new password there. Do not share or save the reset link.
It changes no password until you submit the form and never prints a password.
Generating a new link invalidates an earlier pending link for the same account.
The command targets local D1 only, not the live Cloudflare database. It refuses
an explicit Cloudflare environment; the npm script clears that variable.

## Account lockout

Five failed attempts lock an account for ten minutes. Keep this protection.
Do not repeatedly retry if Worker logs show a crypto or CPU error.

Set PORTAL_USER_EMAIL to the exact affected email, then run:

    npm run portal:unlock:local

For production, use npm run portal:unlock:remote. This requires Wrangler login
and changes that user's lockout counters only; it does not reset the password.
Do not use an unlock as a substitute for fixing an authentication runtime error.

## Password reset email

No email adapter is currently installed or configured. Payload password-reset
email is therefore not available. Cloudflare Access One-time PIN remains
independent and does not require Resend in this application.

To add reset delivery later, install a compatible adapter, configure a verified
sender and server-side secrets, and test a complete reset flow. Never expose
credentials through NEXT_PUBLIC_ variables or commit them. Do not assume
setting RESEND_API_KEY alone enables delivery.

## Verification and deployment

1. Install with pnpm install; review warnings and the UI patch result.
2. Run npm run test:auth, TypeScript checks, and the production build.
3. The 3.94.2 schema comparison (migrate:create --skip-empty) produced no new
   D1 migration. Future schema changes still need reviewed migrations with
   push:false. Never apply unreviewed migrations to production.
4. Deploy using npm run deploy:cloudflare when the local checks pass.
5. Test live first-user creation or login, logout, record creation and media upload.
6. Check D1 content counts without deleting or overwriting production data.
7. Verify Access policies in the dashboard; local files cannot confirm them.

The deployed Worker CPU allowance must be checked if logs report CPU exhaustion.
A paid plan does not remove the native PBKDF2 iteration cap. Do not buy or change
plans automatically; diagnose the actual runtime error first.
