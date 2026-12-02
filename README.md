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
- `public/.htaccess`: becomes `public_html/site/.htaccess`. Clean URLs (`/pricing` serves `pricing.html`) and blocks direct `/site/...` URLs.
- `hosting/root.htaccess`: the router for `public_html/.htaccess`. It is **not** deployed by Git, so upload it by hand. It handles HTTPS, www → apex and the 301s from the old PHP URLs, and serves the new site from `site/`.

## How it is hosted

Hostinger Git-deploys the `deploy` branch into `public_html/site` (Git deploy needs an empty folder, and
`public_html` already holds other things). The root `.htaccess` router serves `msgcrm.in` from that folder.

## Do not break

`public_html` also holds `support/` (support.msgcrm.in), `documentation/` (documentation.msgcrm.in),
`Documentation/` and `MsgCRM.apk`. `.htaccess` skips those paths and only acts on the
`msgcrm.in` / `www.msgcrm.in` host. A deploy must never delete or overwrite them.
