# Script guide

Reviewed: 4 December 2026. Run npm commands from the motion-studio directory.
You normally do not need to open or run the files inside scripts/ directly.

## Everyday commands

| What you want | Command |
| --- | --- |
| Work on the site locally | npm run dev |
| Build the normal Next.js application | npm run build |
| Start that normal production build locally | npm run start |
| Build for Cloudflare Workers | npm run build:cloudflare |
| Preview the built Worker locally | npm run preview:cloudflare |
| Build and publish to the live Worker | npm run deploy:cloudflare |
| Generate a local password-reset link | npm run portal:reset-link:local |

Password recovery needs PORTAL_USER_EMAIL set in your terminal first. See
[portal recovery](portal-recovery.md). The link command is local-only; it does
not reset the live account. Keep its printed link private.

## Maintenance commands

| Command | Purpose and effect |
| --- | --- |
| npm run portal:unlock:local | Clear failed login counters for PORTAL_USER_EMAIL in local D1; does not change the password. |
| npm run portal:unlock:remote | Same operation on live D1. Use deliberately. |
| npm run db:check:local | Read current local records and validate populated media URLs through Payload. |
| npm run db:migrate:create | Generate a schema migration for review; does not apply it. |
| npm run db:migrate:local | Apply reviewed migrations to local D1. |
| npm run db:migrate:remote | Apply reviewed migrations to live D1. |
| npm run cf:secrets | Upload configured server secrets from .env.local to the live Worker. |
| npm run cf:types | Regenerate Cloudflare binding TypeScript declarations. |
| npm run generate:importmap | Regenerate Payload's admin component import map. |
| npm run seed | Populate initial local CMS content; not an everyday command. |
| npm run lint | Run ESLint. |

Local D1 and live D1 are separate. Local media operations still use the R2 bucket
configured in your environment. Tests listed below use generated or mocked data.

## Historical snapshot tools

The Neon migration is complete. These commands remain available for intentional
snapshot verification or restoration, not normal site changes:

| Command | Purpose |
| --- | --- |
| npm run db:verify:local | Compare local D1 with the old Neon snapshot. |
| npm run db:verify:remote | Compare live D1 with the old Neon snapshot. |
| npm run db:import:local | Restore the existing snapshot to empty local tables. |
| npm run db:import:remote | Restore it to empty live tables. |

Do not run imports on a working site as maintenance. The importer refuses
nonempty tables. Verification will report differences after legitimate content
changes. The private snapshot in .data/ is a backup, not application source.

## Automated checks

- npm run test:auth: password hashing and login under the Workers iteration cap.
- npm run test:media: original image processing and temporary-file cleanup.
- npm run test:media-folders: folder naming, signing, permissions and collisions.
- npm run test:media-move: safe moves, permissions and failure handling.
- npm run test:content: public page invalidation after CMS content changes.
- npm run test:d1: historical transfer conversions, checksums and relationships.

## What each retained file does

| File in scripts/ | Why it remains |
| --- | --- |
| cloudflare-cli.mjs | Used by build, preview and deploy commands; handles Windows package links. |
| prepare-cloudflare-output.mjs | Called by cloudflare-cli.mjs after builds; prepares assets and Windows binary imports. |
| patch-payload-ui.mjs | Runs automatically after dependency installation; fixes the reviewed Payload admin rendering issues. |
| create-portal-reset-link.ts | Generates the private local browser reset link without requiring email delivery. |
| unlock-portal-user.ts | Clears the selected account's lockout counters through Payload. |
| sync-cloudflare-secrets.mjs | Sends server secrets to Wrangler through stdin without a temporary secrets file. |
| smoke-d1.ts | Reads collection counts and checks media URLs; used by db:check:local. |
| verify-d1-import.mjs | Verifies or restores the existing migration snapshot. |
| d1-transfer-utils.mjs | Shared conversions and checksums for snapshot verification and transfer tests. |
| test-auth-iterations.mjs | Regression check for password hashing and authentication. |
| test-media-image-processing.mjs | Regression check for original image processing and file cleanup. |
| test-media-folders.mjs | Regression check for direct uploads and media folders. |
| test-media-move.mjs | Regression check for media folder moves. |
| test-content-revalidation.mjs | Regression check for cache invalidation after CMS edits. |
| test-d1-transfer.mjs | Regression check for the historical snapshot transfer utilities. |

## Removed setup scripts

Removed after checking their references:

- export-neon-to-d1.mjs: obsolete Neon exporter requiring the removed pg dependency.
- configure-d1.mjs: initial database binding setup; wrangler.jsonc is already configured.
- configure-worker-cors.mjs: one-time addition of the old workers.dev origin to R2 CORS.
- setup-cloudflare-subdomain.mjs: initial workers.dev account subdomain registration.
- cloudflare-account-api.mjs: used only by the two removed account setup scripts.

Future domain and CORS changes can be made in the Cloudflare dashboard. This
cleanup did not execute any setup, deployment, account recovery, import or
migration command, and did not remove backups, content or schema migrations.
