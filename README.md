Iron Volume (ironvolume.com) is a Vite + React SSG app (`viteapp/`), prerendered at build time and
served as static assets from a Cloudflare Worker. It was originally bootstrapped as a Next.js app
(`create-next-app`); that implementation was removed from the repo on 2026-09-06 once the Vite
cutover (IV-281) was verified — see git history before that date if you need to reference it.

## Getting Started

Run the Vite dev server:

```bash
pnpm dev
```

## Production build & deploy

```bash
pnpm run build:vite:prod   # prerender every route to dist/, generate OG images/SEO files/feeds
pnpm run deploy:production # wrangler deploy --config wrangler.production.jsonc
```

`deploy:production` publishes `dist/` as static assets to the `ironvolume` Cloudflare Worker (custom
domain `www.ironvolume.com`). After each production deploy is live, run `pnpm indexnow` (submitting
before the deploy is live 403s on IndexNow's ownership check).

A separate `pnpm run deploy:vite-preview` command deploys the same static build to a `noindex`
preview Worker (`ironvolume-vite-preview`) for pre-production checks.
