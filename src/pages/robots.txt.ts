import type { APIRoute } from 'astro';
import { site } from '../data/seo';

export const GET: APIRoute = () => new Response(
  `User-agent: *\nAllow: /\n${site ? `Sitemap: ${new URL('/sitemap.xml', site)}\n` : ''}`,
  { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
);
