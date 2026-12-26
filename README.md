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

Production deploys automatically: Cloudflare Workers Builds is connected to this repo and, on every
push to `main`, runs `pnpm run build:vite:prod` then `wrangler deploy --config wrangler.production.jsonc`,
publishing `dist/` as static assets to the `ironvolume` Worker (custom domain `www.ironvolume.com`).
Non-main branches get a preview build, reported as a status check on the PR.

```bash
pnpm run build:vite:prod   # prerender every route to dist/, generate OG images/SEO files/feeds
pnpm run deploy:production # the same build + deploy by hand, only if Workers Builds is unavailable
```

After each production deploy is live, run `pnpm indexnow` (submitting before the deploy is live 403s
on IndexNow's ownership check).

A separate `pnpm run deploy:vite-preview` command deploys the same static build to a `noindex`
preview Worker (`ironvolume-vite-preview`) for pre-production checks.

## Contributing

Please open an issue before sending code. Outside contributions need an agreement with the owner
first.

## Licence

Copyright (C) Thomas Dickson

The code is licensed under the GNU Affero General Public License v3.0 only (`AGPL-3.0-only`); see
[LICENSE](./LICENSE).

Not covered by that licence, all rights reserved: the blog posts in `content/blog/`, and the Iron
Volume name and logo.

Third-party packages and fonts keep their own licences.
