import { defineConfig } from 'astro/config';

// Pages build as flat files (pricing.html) and .htaccess serves them at /pricing.
export default defineConfig({
  site: 'https://msgcrm.in',
  trailingSlash: 'never',
  build: { format: 'file' },
  // /resellers moved to /partners. The real 301 is in public/.htaccess; this page is the fallback.
  redirects: { '/resellers': '/partners' },
});
