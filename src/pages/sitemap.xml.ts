import { EPISODES } from '../data/episodes';

const pages = ['/', '/features', '/pricing', '/demo', '/partners', '/partner-agreement', '/developers', '/about', '/contact', '/privacy', '/terms', '/cancellation-refund-policy', '/shipping-policy',
  ...(EPISODES.length ? ['/episodes', ...EPISODES.map((e) => `/episodes/${e.slug}`)] : [])];

export function GET() {
  const urls = pages
    .map((p) => `  <url><loc>https://msgcrm.in${p}</loc></url>`)
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
