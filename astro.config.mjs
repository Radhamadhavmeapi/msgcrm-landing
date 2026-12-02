import { defineConfig } from 'astro/config';

// Pages build as flat files (pricing.html) and .htaccess serves them at /pricing.
export default defineConfig({
  site: 'https://msgcrm.in',
  trailingSlash: 'never',
  build: { format: 'file' },
});
