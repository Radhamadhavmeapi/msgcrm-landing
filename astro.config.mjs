import { defineConfig } from 'astro/config';

// Pages build as flat files (pricing.html) and .htaccess serves them at /pricing.
export default defineConfig({
  site: 'https://msgcrm.in',
  trailingSlash: 'never',
  build: { format: 'file' },
  // Real 301s are in public/.htaccess. These build placeholder pages (resellers.html, ig.html, yt.html)
  // so the root router forwards the request to the site folder, where the 301 runs. They also act as a fallback.
  redirects: {
    '/resellers': '/partners',
    '/ig': 'https://msgcrm.in/?utm_source=instagram&utm_medium=bio',
    '/yt': 'https://msgcrm.in/?utm_source=youtube&utm_medium=bio',
  },
});
