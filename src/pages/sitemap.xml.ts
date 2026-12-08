import type { APIRoute } from 'astro';
import { ROUTES } from '../i18n';
import { CAT_ORDER, catUrl, list } from '../lib/projects';
import { u } from '../lib/url';

export const GET: APIRoute = ({ site }) => {
  const paths: string[] = [];
  for (const lang of ['uk', 'en'] as const) {
    Object.values(ROUTES).forEach((r) => paths.push(r[lang]));
    CAT_ORDER.filter((c) => list(lang, c).length).forEach((c) => paths.push(catUrl(c, lang)));
    list(lang).forEach((p) => paths.push(p.url));
  }
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
    .map((p) => `  <url><loc>${new URL(u(p), site).href}</loc></url>`)
    .join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
