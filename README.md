# JSS Elite Group India website

A static [Astro 7](https://astro.build) + TypeScript + Tailwind CSS 4 site for **JAY SHRI SHYAM ELITE GROUP INDIA**. Live at **https://jsseliteservices.com/**. It has 17 indexable pages plus a branded 404. Fonts are self-hosted.

Enquiries go through **WhatsApp** and **click-to-call** only. The site has no email address, mail links, email form, mail service or submission backend. Please don’t add one.

## Commands

Use Node.js 24 and npm with the lockfile.

| Command | What it does |
| --- | --- |
| `npm ci` | Install dependencies |
| `npm run dev` | Dev server at http://127.0.0.1:4321 |
| `npm run check` | Astro and TypeScript type check |
| `npm test` | Unit tests for the WhatsApp/phone helpers (`tests/`) |
| `npm run build` | Production build into `dist/` |
| `npm run audit` | SEO and integrity audit of `dist/`. It checks titles (≤ 65 chars), descriptions (70–170), one H1 and no skipped headings, canonicals, robots meta, Open Graph/Twitter tags, JSON-LD, sitemap/indexability consistency, broken internal links and images, contact link destinations, the absence of email or form endpoints, favicon sizes and the `vercel.json` redirects and headers. It exits non-zero on any problem. |
| `npm run preview` | Serve `dist/` with real 404 handling |
| `npm run qa` | Playwright + axe browser suite. Start `npm run preview` first and set `QA_URL` if it is not on port 4322. It covers 18 routes at 320, 375, 768, 1024 and 1440 px, axe WCAG 2.1 AA scans, tap targets, the WhatsApp composer, the no-JavaScript fallback, reduced motion, Firefox and WebKit. Outgoing `wa.me` navigation is intercepted, so no message is sent. Reports go to `output/` (git-ignored). |
| `npm run images:field` | Rebuild team photo WebP variants from `source-files/team/` |
| `npm run images:logo` | Rebuild logo variants, social image and favicon set from `source-files/brand/` |
| `npm run images:plan` / `images:optimise` / `images:generate` | AI illustration tooling (see `docs/ASSETS.md`). `images:generate` needs `OPENAI_API_KEY` in a git-ignored `.env`. The website itself uses no API keys. |

Install Playwright browsers once with `npx playwright install chromium firefox webkit`.

## Folder structure

| Location | Purpose |
| --- | --- |
| `src/pages/` | Pages, the `[service]` route, 404, `robots.txt` and `sitemap.xml` endpoints |
| `src/data/contact.ts` | **WhatsApp and call numbers**, URL builder, default messages, phone validation |
| `src/data/business.ts` | Business name, display numbers, FAQs, social links |
| `src/data/services.ts`, `seo.ts`, `terms.ts` | Service content, canonical/social settings, terms text |
| `src/components/`, `src/layouts/` | Shared layout, header/footer, enquiry form, cards |
| `src/scripts/` | Navigation, motion and the WhatsApp message composer |
| `src/styles/` | Design tokens and styles |
| `public/assets/brand/` | Published logo variants and 1200×630 social image |
| `public/assets/team/` | Published WebP variants of the company’s own field photos |
| `public/assets/illustrations/` | Published WebP variants of AI-generated illustrations |
| `public/` (root) | Favicons and `site.webmanifest` |
| `source-files/` | Full-resolution masters (`brand/`, `team/`, `illustrations/`). Not deployed. |
| `scripts/` | Audit, browser QA and image preparation |
| `tests/` | Unit tests |
| `docs/` | Search Console guide, asset register, QA history |

Published image names are lowercase and hyphenated, with a `-<width>` suffix for responsive variants. `<Photo name="…">` resolves names through `src/data/field-photos.json` and `generated-images.json`, and the build fails on an unknown name.

## Contact CTA configuration

All WhatsApp and phone links come from **`src/data/contact.ts`**:

- `WHATSAPP_NUMBER`: international digits only, no `+`. Currently `919911156199`.
- `CALL_NUMBER`: used for every `tel:` link. Currently `919711161009` (client-confirmed; intentionally different from the WhatsApp number).
- `serviceMessage(service)`: the prefilled text on service pages (“Hello JSS Elite Group India, I would like to enquire about [service]. …”). `DEFAULT_MESSAGE` is used elsewhere.

Links use `https://wa.me/<number>?text=<encoded message>` with `target="_blank" rel="noopener noreferrer"`. The enquiry form (name, phone, service, location, optional message, privacy acknowledgement) only composes a WhatsApp message in the browser. It never submits data anywhere. The visitor decides whether to press Send in WhatsApp. Without JavaScript, the form shows a direct WhatsApp link and a phone link. After changing a number, run `npm test`, `npm run build` and `npm run audit`. The audit reads the numbers from `contact.ts`.

## Deployment (Vercel, Git-based)

The Vercel project deploys from GitHub `pv-webservices/jss-website`. A push to `main` creates a Production deployment and other branches get Preview deployments.

1. Commit and push to `main`, or merge a pull request.
2. Vercel runs `npm run build` and serves `dist/` with the redirects and headers in `vercel.json`.
3. Production builds use the canonical origin `https://jsseliteservices.com`, set in `astro.config.mjs`. You can override it with `SITE_URL` in the Production environment only. Preview builds automatically render `noindex` with no canonical tag or sitemap.
4. `vercel.json` redirects `www` → apex, `/index.html` → `/`, and pages without a trailing slash → with one. It also sets `nosniff`, `Referrer-Policy`, `X-Frame-Options` and `Permissions-Policy`, immutable caching for hashed `/_astro/*` files and a 7-day cache for `/assets/*`. When you add a page, add its slug to the redirect list and to `src/pages/[sitemap].xml.ts`.
5. After deploying, run the live checks in [docs/GOOGLE-SEARCH-CONSOLE.md](docs/GOOGLE-SEARCH-CONSOLE.md).

DNS for `jsseliteservices.com` is at Hostinger. The apex `A` record and the `www` CNAME point to Vercel. In Vercel → Project → Domains, you can also set `www.jsseliteservices.com` to “Redirect to jsseliteservices.com (308)” so the redirect happens at the edge.

See also [docs/ASSETS.md](docs/ASSETS.md) and [docs/QA.md](docs/QA.md).
