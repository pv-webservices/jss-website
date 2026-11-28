import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';

const { SITE_URL = '' } = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), 'SITE_URL');
const origin = SITE_URL.trim();
if (origin && !/^https:\/\/(?:[a-z0-9-]+\.)+[a-z0-9-]+\/?$/i.test(origin)) {
  throw new Error('SITE_URL must be the preferred HTTPS origin, without a path, query or fragment.');
}

export default defineConfig({
  site: !process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production' ? origin || undefined : undefined,
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
});
