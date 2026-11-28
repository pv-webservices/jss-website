import type { APIRoute } from 'astro';
import { site } from '../data/seo';
import { services, servicePath } from '../data/services';

export const getStaticPaths = () => site ? [{ params: { sitemap: 'sitemap' } }] : [];

export const GET: APIRoute = () => {
  const routes = ['/', '/about-us/', '/our-services/', '/events/', '/contact-us/', '/privacy-policy/', '/terms-and-conditions/', ...services.map(servicePath)];
  const urls = routes.map(route => `<url><loc>${new URL(route, site)}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
