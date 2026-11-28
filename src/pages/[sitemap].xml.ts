import type { APIRoute } from 'astro';
import { site } from '../data/seo';
import { services, servicePath } from '../data/services';
import { lastModified } from '../data/lastmod.mjs';

export const getStaticPaths = () => site ? [{ params: { sitemap: 'sitemap' } }] : [];

// Indexable pages only. 404 and other noindex utility pages are excluded.
const pages: { route: string; files: string[] }[] = [
  { route: '/', files: ['src/pages/index.astro'] },
  { route: '/about-us/', files: ['src/pages/about-us.astro'] },
  { route: '/our-services/', files: ['src/pages/our-services.astro', 'src/data/services.ts'] },
  { route: '/events/', files: ['src/pages/events.astro'] },
  { route: '/contact-us/', files: ['src/pages/contact-us.astro', 'src/components/EnquiryForm.astro'] },
  { route: '/privacy-policy/', files: ['src/pages/privacy-policy.astro'] },
  { route: '/terms-and-conditions/', files: ['src/pages/terms-and-conditions.astro', 'src/data/terms.ts'] },
  ...services.map(service => ({ route: servicePath(service), files: ['src/pages/[service].astro', 'src/data/services.ts'] })),
];

export const GET: APIRoute = () => {
  const urls = pages.map(({ route, files }) => {
    const date = lastModified(files);
    return `<url><loc>${new URL(route, site)}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</url>`;
  }).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
