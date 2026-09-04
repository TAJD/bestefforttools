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

## Deploy on Vercel

Production is currently deployed on Vercel: pushing to `main` deploys automatically via the Git integration.

## Cloudflare Workers (migration in progress)

This app is being migrated to Cloudflare Workers via [`@opennextjs/cloudflare`](https://opennext.js.org/cloudflare) (epic IV-234) — same Next.js codebase, no rewrite. Until cutover, this only targets a staging Worker; production stays on Vercel.

- `pnpm run build:cf` — builds and bundles the app for Workers.
- `pnpm run preview` — runs the built Worker locally (`opennextjs-cloudflare preview`, wraps `wrangler dev`).
- `pnpm run deploy:staging` — builds and deploys to the `ironvolume-staging` Worker.
- `pnpm run cf-typegen` — regenerates Cloudflare `Env` types from `wrangler.jsonc`.
- `pnpm run smoke:cf <url>` — post-deploy smoke test against a deployed Worker, e.g. `pnpm run smoke:cf https://ironvolume-staging.tajdickson.workers.dev`. Checks representative routes return 200, the homepage still carries `rel="manifest"` and no `__name(` leakage, the blog OG image is a non-trivial `image/png`, and `/api/*` returns `Cache-Control: no-store`. Exits non-zero on any failure.
- Rollback a bad staging deploy with `wrangler rollback --env staging`.
- `pnpm run deploy` deploys the production-named `ironvolume` Worker — do not run this without explicit sign-off; it is not yet the live site.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
