import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import sharp from 'sharp';
import { loadEnv } from 'vite';

const dist = process.env.AUDIT_DIST || 'dist';
const env = loadEnv('production', process.cwd(), ['SITE_URL', 'PUBLIC_INDEXABLE']);
const CANONICAL_ORIGIN = 'https://jsseliteservices.com';
const contact = await readFile('src/data/contact.ts', 'utf8');
const WHATSAPP = contact.match(/WHATSAPP_NUMBER = '(\d+)'/)?.[1];
const CALL = contact.match(/CALL_NUMBER = '(\d+)'/)?.[1];
const EMAIL = contact.match(/ EMAIL = '([^']+)'/)?.[1];
const INFO_EMAIL = contact.match(/INFO_EMAIL = '([^']+)'/)?.[1];
const ALLOWED_EMAILS = new Set([EMAIL, INFO_EMAIL]);
if (!WHATSAPP || !CALL || !EMAIL || !INFO_EMAIL) throw new Error('Contact numbers or email not found in src/data/contact.ts');
const configuredSite = env.SITE_URL?.trim() || CANONICAL_ORIGIN;
const origin = configuredSite && env.PUBLIC_INDEXABLE !== 'false'
  && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production') ? new URL(configuredSite).origin : '';
const internalOrigin = origin || 'https://preview.invalid';
const files = new Set();

async function collect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await collect(path);
    else files.add(relative(dist, path).split(sep).join('/'));
  }
}
await collect(dist);

const unescape = value => value?.replace(/&(?:amp|quot|apos|lt|gt|#39);/g, entity => (
  { '&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>', '&#39;': "'" }[entity]
));
const tags = (html, name) => Array.from(html.matchAll(new RegExp(`<(?:${name})(?=\\s|>)([^>]*)>`, 'gi')), match => (
  Object.fromEntries(Array.from(match[1].matchAll(/([^\s"'=<>/`]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g), ([, key, a, b, c]) => [key, unescape(a ?? b ?? c ?? '')]))
));
const problems = [];
const check = (condition, reason) => { if (!condition) problems.push(reason); };
const titles = new Set();
const descriptions = new Set();
const canonicalUrls = new Set();
const pages = new Map();
const inbound = new Set();
const counts = { internalLinks: 0, localAssetReferences: 0, imageTags: 0, phoneLinks: 0, whatsappLinks: 0, forms: 0, jsonLdPages: 0 };
for (const file of files) {
  if (!file.endsWith('.html')) continue;
  const route = '/' + file.replace(/(^|\/)index\.html$/, '$1');
  const html = await readFile(join(dist, file), 'utf8');
  const ids = new Set(Array.from(html.matchAll(/\sid="([^"]+)"/g), match => unescape(match[1])));
  pages.set(route, { html, ids });
}

function localReference(source, value, kind) {
  if (!value || value === '#') {
    check(false, `${source}: empty ${kind} reference`);
    return;
  }
  let resolved;
  try { resolved = new URL(value, internalOrigin + source); } catch {
    check(false, `${source}: invalid ${kind} reference ${value}`);
    return;
  }
  if (resolved.origin !== internalOrigin) return;
  let path, fragment;
  try {
    path = decodeURIComponent(resolved.pathname);
    fragment = decodeURIComponent(resolved.hash.slice(1));
  } catch {
    check(false, `${source}: invalid URL encoding in ${kind} reference ${value}`);
    return;
  }
  const target = pages.get(path);
  if (kind === 'link') {
    counts.internalLinks++;
    check(target && (path !== '/404.html' || (source === path && value.startsWith('#'))), `${source}: broken or noncanonical internal link ${value}`);
    if (target && fragment) check(target.ids.has(fragment), `${source}: missing anchor ${value}`);
    if (target && source !== path && source !== '/404.html') inbound.add(path);
  } else {
    counts.localAssetReferences++;
    check(files.has(path.slice(1)), `${source}: missing resource ${value}`);
  }
}

const socialKeys = [
  'og:title', 'og:description', 'og:url', 'og:type', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt',
  'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image', 'twitter:image:alt',
];
const iconLinks = {
  '/favicon.ico': 'icon',
  '/favicon-48x48.png': 'icon',
  '/favicon.svg': 'icon',
  '/apple-touch-icon.png': 'apple-touch-icon',
  '/site.webmanifest': 'manifest',
};
for (const [route, { html }] of pages) {
  const verify = (condition, reason) => check(condition, `${route}: ${reason}`);
  const title = unescape(html.match(/<title>([^<]+)<\/title>/)?.[1]?.trim());
  const metaTags = tags(html, 'meta');
  const meta = Object.fromEntries(metaTags.map(tag => [tag.name ?? tag.property, tag.content]));
  const description = meta.description?.trim();
  verify(title && !titles.has(title), 'missing or duplicate title');
  verify(description && !descriptions.has(description), 'missing or duplicate description');
  verify(title && title.length <= 65, `title longer than 65 characters (${title?.length})`);
  verify(description && description.length >= 70 && description.length <= 170, `description outside 70–170 characters (${description?.length})`);
  const emails = new Set(Array.from(html.matchAll(/[\w.+-]+@[\w-]+\.(?:com|in|net|org|co)\b/gi), match => match[0].toLowerCase()));
  const unexpected = [...emails].filter(address => !ALLOWED_EMAILS.has(address));
  verify(unexpected.length === 0, `unexpected email address found: ${unexpected.join(', ')}`);
  verify(Array.from(html.matchAll(/href="mailto:([^"?]*)/g)).every(match => ALLOWED_EMAILS.has(match[1])), 'mailto link to an unexpected address');
  titles.add(title);
  descriptions.add(description);
  const main = html.match(/<main[\s\S]*?<\/main>/)?.[0] || '';
  const headings = Array.from(main.matchAll(/<h([1-6])(?:\s|>)/g), match => Number(match[1]));
  verify(headings[0] === 1 && headings.filter(level => level === 1).length === 1, 'expected one primary H1');
  verify(headings.every((level, index) => index === 0 || level <= headings[index - 1] + 1), 'skipped heading level in main content');

  const links = tags(html, 'link');
  const canonicals = links.filter(link => link.rel === 'canonical');
  const expectedCanonical = origin && route !== '/404.html' ? origin + route : '';
  const expectedRobots = expectedCanonical ? 'index, follow, max-image-preview:large' : 'noindex, follow';
  verify(meta.robots === expectedRobots && metaTags.filter(tag => tag.name === 'robots').length === 1, 'incorrect robots meta');
  verify(canonicals.length === Number(Boolean(expectedCanonical)) && (!expectedCanonical || canonicals[0]?.href === expectedCanonical), 'incorrect canonical tag');
  const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (expectedCanonical) {
    verify(/^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)?$/.test(route), 'noncanonical public route format');
    canonicalUrls.add(expectedCanonical);
    verify(socialKeys.every(key => meta[key]?.trim() && metaTags.filter(tag => (tag.name ?? tag.property) === key).length === 1), 'missing or duplicate social metadata');
    verify(meta['og:image:type'] === 'image/jpeg', 'missing og:image:type');
    verify(meta['og:url'] === expectedCanonical && meta['og:type'] === 'website', 'wrong Open Graph URL or type');
    verify(meta['og:title'] === title && meta['twitter:title'] === title && meta['og:description'] === description && meta['twitter:description'] === description, 'social title or description differs from page metadata');
    verify(meta['og:image'] === origin + '/assets/brand/jss-elite-group-social.jpg' && meta['twitter:image'] === meta['og:image'] && meta['og:image:width'] === '1200' && meta['og:image:height'] === '630', 'wrong social image or dimensions');
    verify(meta['twitter:card'] === 'summary_large_image', 'wrong Twitter card');
    if (meta['og:image']) localReference(route, meta['og:image'], 'asset');
    verify(jsonLd.length === 1, 'expected exactly one JSON-LD script');
    if (jsonLd.length) {
      counts.jsonLdPages++;
      try {
        const schema = JSON.parse(jsonLd[0][1]);
        const graph = new Map(schema['@graph'].map(item => [item['@type'], item]));
        const organization = graph.get('Organization');
        const website = graph.get('WebSite');
        const service = graph.get('Service');
        const crumbs = graph.get('BreadcrumbList')?.itemListElement;
        verify(schema['@context'] === 'https://schema.org' && organization?.['@id'] === origin + '/#organization' && organization.telephone === '+' + CALL && organization.email === INFO_EMAIL, 'invalid Organization data');
        verify(organization?.logo === origin + '/assets/brand/jss-elite-group-logo.webp' && organization.url === origin + '/', 'wrong Organization logo or URL');
        if (organization?.logo) localReference(route, organization.logo, 'asset');
        verify(website?.['@id'] === origin + '/#website' && website?.publisher?.['@id'] === organization?.['@id'], 'invalid WebSite data');
        if (service) verify(service.provider?.['@id'] === organization?.['@id'] && service.url === expectedCanonical && service.name, 'invalid Service data');
        if (route !== '/') verify(crumbs?.[0]?.item === origin + '/' && crumbs?.at(-1)?.item === expectedCanonical
          && crumbs?.every((crumb, index) => crumb.name && crumb.position === index + 1 && pages.has(new URL(crumb.item).pathname)), 'invalid BreadcrumbList data');
      } catch {
        verify(false, 'invalid JSON-LD');
      }
    }
  } else {
    verify(jsonLd.length === 0 && !meta['og:url'], 'noindex page advertises an indexable URL');
  }

  for (const anchor of tags(html, 'a')) {
    const href = anchor.href;
    if (!href || !/^[a-z][a-z\d+.-]*:/i.test(href) || /^https?:/i.test(href)) localReference(route, href, 'link');
    if (href?.startsWith('tel:')) {
      counts.phoneLinks++;
      verify(href === 'tel:+' + CALL, 'incorrect phone destination');
    }
    if (href && href.includes('wa.me/')) {
      counts.whatsappLinks++;
      const wa = new URL(href);
      const text = wa.searchParams.get('text');
      verify(wa.origin === 'https://wa.me' && wa.pathname === '/' + WHATSAPP && text?.trim() && wa.search === '?text=' + encodeURIComponent(text), 'incorrect WhatsApp destination or encoding');
      verify(anchor.target !== '_blank' || ['noopener', 'noreferrer'].every(token => anchor.rel?.split(/\s+/).includes(token)), 'WhatsApp link is missing rel protection');
    }
  }
  for (const img of tags(html, 'img')) {
    counts.imageTags++;
    verify(Object.hasOwn(img, 'alt'), `missing image alt attribute for ${img.src}`);
    verify(img.src || img.srcset, 'image has no source');
    for (const candidate of (img.srcset || '').split(',').filter(Boolean)) localReference(route, candidate.trim().split(/\s+/)[0], 'asset');
  }
  for (const tag of tags(html, 'img|script|source|video|audio').filter(tag => tag.src)) localReference(route, tag.src, 'asset');
  for (const link of links.filter(link => link.rel !== 'canonical')) localReference(route, link.href, 'asset');
  for (const [path, rel] of Object.entries(iconLinks)) verify(links.some(link => link.rel === rel && link.href === path), `missing favicon or manifest declaration ${path}`);

  for (const form of tags(html, 'form')) {
    counts.forms++;
    verify(Object.hasOwn(form, 'data-enquiry-form') && !form.action && !form.method, 'unexpected form submission endpoint');
  }
  verify(!/formsubmit|emailjs|formspree|sendgrid|mailgun|web3forms|getform\.io|thank-you/i.test(html), 'third-party form service detected (enquiries use the site’s own /api/enquiry)');
  verify(!/SMTP_|smtp\.zoho|app-specific/i.test(html), 'mail server configuration leaked into the page');
}

for (const route of pages.keys()) {
  if (route !== '/' && route !== '/404.html') check(inbound.has(route), `Orphaned page ${route}`);
}
for (const file of [...files].filter(file => file.endsWith('.css'))) {
  const css = await readFile(join(dist, file), 'utf8');
  for (const [, asset] of css.matchAll(/url\(\s*["']?([^"'\s)]+)["']?\s*\)/g)) localReference('/' + file, asset, 'asset');
}

const sitemap = files.has('sitemap.xml') ? await readFile(join(dist, 'sitemap.xml'), 'utf8') : '';
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
if (origin) {
  check(/^<\?xml[^?]+\?>\s*<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">(?:<url><loc>[^<]+<\/loc>(?:<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>)?<\/url>)+<\/urlset>\s*$/.test(sitemap), 'Sitemap XML is missing or malformed');
  check(sitemapUrls.length === canonicalUrls.size && new Set(sitemapUrls).size === sitemapUrls.length
    && sitemapUrls.every(url => canonicalUrls.has(url)), 'Sitemap does not match indexable canonical pages');
} else check(!sitemap, 'A noindex build must omit its sitemap');
// lastmod is the commit's local calendar date (IST is UTC+5:30), so allow up to one day ahead of UTC.
const LASTMOD_TIMEZONE_SLACK_MS = 24 * 60 * 60 * 1000;
for (const [, date] of sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) check(!Number.isNaN(Date.parse(date)) && Date.parse(date) <= Date.now() + LASTMOD_TIMEZONE_SLACK_MS, 'Invalid sitemap lastmod ' + date);
check(!files.has('thank-you/index.html'), 'Obsolete thank-you page is still published');
const robots = await readFile(join(dist, 'robots.txt'), 'utf8');
check(robots === `User-agent: *\nAllow: /\n${origin ? `Sitemap: ${origin}/sitemap.xml\n` : ''}`, 'Unexpected robots.txt');

const vercel = JSON.parse(await readFile('vercel.json', 'utf8'));
const pageRedirect = vercel.redirects.find(rule => rule.destination === '/:page/');
const redirectSlugs = pageRedirect?.source.match(/^\/:page\(([^)]+)\)\{\/index\.html\}\?$/)?.[1]?.split('|') ?? [];
const contentSlugs = [...pages.keys()].filter(path => path !== '/' && path !== '/404.html').map(path => path.slice(1, -1));
check(pageRedirect?.permanent && redirectSlugs.length === contentSlugs.length
  && new Set(redirectSlugs).size === redirectSlugs.length && redirectSlugs.every(slug => contentSlugs.includes(slug)), 'Vercel redirect list differs from published pages');
check(vercel.redirects.some(rule => rule.has?.[0]?.type === 'host' && rule.has[0].value === 'www.jsseliteservices.com'
  && rule.destination === CANONICAL_ORIGIN + '/:path' && rule.permanent), 'Missing www to canonical host redirect');
const headerKeys = new Set(vercel.headers.flatMap(rule => rule.headers.map(header => header.key)));
check(['X-Content-Type-Options', 'Referrer-Policy', 'X-Frame-Options'].every(key => headerKeys.has(key))
  && vercel.headers.some(rule => rule.source === '/_astro/(.*)' && rule.headers.some(h => h.key === 'Cache-Control' && /immutable/.test(h.value))), 'Missing security or cache headers');
check(vercel.redirects.some(rule => rule.source === '/index.html' && rule.destination === '/' && rule.permanent)
  && !vercel.rewrites && vercel.trailingSlash === undefined, 'Vercel root redirect or 404 handling is incorrect');

const manifest = JSON.parse(await readFile(join(dist, 'site.webmanifest'), 'utf8'));
check(manifest.name && manifest.short_name && /^#[\da-f]{6}$/i.test(manifest.theme_color) && /^#[\da-f]{6}$/i.test(manifest.background_color)
  && manifest.icons?.length === 4, 'Invalid web manifest');
for (const size of [48, 96, 192, 512, 180]) {
  const src = size === 180 ? '/apple-touch-icon.png' : `/favicon-${size}x${size}.png`;
  if (size !== 180) check(manifest.icons?.some(icon => icon.src === src && icon.sizes === `${size}x${size}` && icon.type === 'image/png'), `Missing manifest icon ${src}`);
  const icon = await sharp(join(dist, src)).metadata();
  check(icon.format === 'png' && icon.width === size && icon.height === size, `Invalid icon dimensions ${src}`);
}
const svg = await sharp(join(dist, 'favicon.svg')).metadata();
check(svg.format === 'svg' && svg.width === svg.height, 'Invalid SVG favicon');
const ico = await readFile(join(dist, 'favicon.ico'));
const icoCount = ico.readUInt16LE(4);
check(ico.readUInt16LE(2) === 1 && Array.from({ length: icoCount }, (_, i) => 6 + i * 16)
  .some(offset => ico[offset] === 48 && ico[offset + 1] === 48), 'Missing 48 × 48 ICO entry');
const social = await sharp(join(dist, 'assets/brand/jss-elite-group-social.jpg')).metadata();
check(social.format === 'jpeg' && social.width === 1200 && social.height === 630, 'Invalid social sharing image');

const report = {
  mode: origin ? 'indexable' : 'noindex',
  canonicalOrigin: origin || null,
  htmlPages: pages.size,
  uniqueTitles: titles.size,
  uniqueDescriptions: descriptions.size,
  ...counts,
  sitemapUrls: sitemapUrls.length,
  problems: [...new Set(problems)],
};
await mkdir('output', { recursive: true });
await writeFile(`output/static-verification-${report.mode}.json`, JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
if (problems.length) process.exitCode = 1;
