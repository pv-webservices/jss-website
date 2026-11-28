import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';

// Canonical production origin. Override with SITE_URL only for a different approved domain.
const CANONICAL_ORIGIN = 'https://jsseliteservices.com';
const { SITE_URL = '' } = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), 'SITE_URL');
const origin = SITE_URL.trim() || CANONICAL_ORIGIN;
if (origin && !/^https:\/\/(?:[a-z0-9-]+\.)+[a-z0-9-]+\/?$/i.test(origin)) {
  throw new Error('SITE_URL must be the preferred HTTPS origin, without a path, query or fragment.');
}

export default defineConfig({
  // Vercel Preview builds get no site, so they render noindex with no canonical or sitemap.
  site: !process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production' ? origin : undefined,
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
});
