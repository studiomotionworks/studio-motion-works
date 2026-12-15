This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Cloudflare database and deployment

Payload uses Cloudflare D1; media stays in the existing Cloudflare R2 bucket.
Apply the local schema with `npm run db:migrate:local` before starting development.
Use `npm run build:cloudflare`, `npm run preview:cloudflare`, and
`npm run deploy:cloudflare` for the Workers build, preview, and deployment.

See [the migration guide](docs/cloudflare-migration.md) for account setup, Neon
data transfer, secrets, verification, free-plan limits, and rollback details.

For account lockouts, Cloudflare-compatible password hashing, and the current
password-reset email limitations, see
[portal recovery](docs/portal-recovery.md).

## Which command should I use?

See [the script guide](docs/scripts.md) for everyday commands, password recovery,
Cloudflare deployment, database maintenance, and what every retained script does.
