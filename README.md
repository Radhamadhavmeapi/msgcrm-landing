# msgcrm.in — marketing site

Static [Astro](https://astro.build) site for MsgCRM, hosted on Hostinger (Apache/LiteSpeed).

## Branches

- `main`: source code (this branch).
- `deploy`: the built `dist/` output at the branch root. Hostinger deploys this branch as plain static files, so it needs no build step.

## Commands

```sh
npm install
npm run dev            # local dev server at http://localhost:4321
npm run build          # builds to dist/
npm run deploy:branch  # builds, then commits dist/ to the deploy branch
git push origin main deploy
```

## Where things live

- `src/consts.ts`: business details, links, trial length and plan prices. Change them here and every page updates.
- `src/pages/`: `/`, `/pricing`, `/contact`, `/privacy`, `/terms`, `/refund-policy`, `/404`.
- `public/.htaccess`: HTTPS, www → apex, 301s from the old PHP URLs, and clean URLs (`/pricing` serves `pricing.html`).

## Do not break

`public_html` also holds `support/` (support.msgcrm.in), `documentation/` (documentation.msgcrm.in),
`Documentation/` and `MsgCRM.apk`. `.htaccess` skips those paths and only acts on the
`msgcrm.in` / `www.msgcrm.in` host. A deploy must never delete or overwrite them.
