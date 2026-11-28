# JSS Elite Group India

A static Astro 7 and TypeScript website for **JAY SHRI SHYAM ELITE GROUP INDIA**. The site uses Tailwind CSS 4 and locally hosted Marcellus, Cormorant Garamond and Manrope fonts. It has 16 content pages, including Events and the privacy policy, plus a branded 404.

## Local development and QA

Use Node.js 24 and npm with the repository lockfile. Copy `.env.example` to `.env` if you need local configuration.

```powershell
npm ci
npm run dev
npm run check
npm run build
npm run audit
npm run preview -- --port 4322
```

Run `node scripts/browser-qa.mjs --stage1` with the production preview running. Install Chromium, Firefox and WebKit with `npx playwright install chromium firefox webkit` if needed. The suite intercepts outgoing WhatsApp handoffs. Set `QA_URL` to test another server. Reports and screenshots are written under `output/`. Running the browser script without `--stage1` also runs the existing wider viewport and axe scans.

The default build has `noindex, follow`, crawlable assets and no sitemap. To verify the indexable output locally, set `SITE_URL` to the preferred HTTPS origin in the same shell before running the build and audit. Use `PUBLIC_INDEXABLE=false` to check the staging override. A Vercel Preview build omits the canonical origin even if `SITE_URL` is present. The audit checks the built HTML, sitemap, robots, schema, media candidates, icon sizes and enquiry destinations.

When adding a page, update the Vercel path redirect list and the URL inventory in the Search Console guide. Service routes enter the sitemap from `src/data/services.ts`. Add other indexable pages to the list in `src/pages/[sitemap].xml.ts`.

## Project layout

| Location | Purpose |
| --- | --- |
| `src/pages/` | Content, service routes, error page and crawl endpoints |
| `src/data/` | Business contact, service details, SEO settings and image registries |
| `src/components/`, `src/layouts/` | Shared site layout, navigation, cards and enquiry form |
| `src/scripts/` | Navigation, visual behavior and client-side WhatsApp handoff |
| `src/styles/` | Base tokens, shared components, navigation, homepage and inner-page styles |
| `public/assets/brand/` | Published logo and 1200 × 630 social image |
| `public/assets/services/` | Field photos, generated images and stock fallbacks, organized by source |
| `assets/` | Approved logo master, original field photography, stock sources and generated masters |
| `scripts/` | Verification and asset preparation |
| `docs/` | Stage 1 report and Search Console handover |
| `dist/` | Static deployment output |

Keep original assets under `assets/`, outside the public output. Use lowercase descriptive names for published images and retain the width suffix for responsive variants. Confirm paths in both `src/data/` registries and update any CSS or markup references after a move. Check [ASSETS.md](ASSETS.md) for the source register.

- `node scripts/prepare-logo.mjs` regenerates logo derivatives, the social image and favicon files from the approved logo master.
- `npm run images:field` rebuilds company photos and their registry. `npm run images:stock` rebuilds stock fallbacks and the logo package.
- `npm run images:plan` lists active generated-image targets. `npm run images:optimise` rebuilds variants from existing generated masters. Field photographs take precedence for their registered aliases.
- `npm run images:generate` generates missing active masters and writes responsive variants and their registry. It needs `OPENAI_API_KEY` in a git-ignored `.env` or the shell. This key belongs to the local image tooling. The website build and enquiry flow use no image-generation API key.

## Contact and enquiries

The website links to WhatsApp and click-to-call at **+91 97111 61009**. The existing **jssdriversindia@gmail.com** address is public contact information. The form validates in the browser, then opens a WhatsApp chat with a prefilled message. The visitor controls sending. The original form stays open with retry, copy, direct chat and phone options. The form uses no email provider or submission endpoint.

## Publishing on Vercel

1. Obtain authorization to deploy. In the intended Vercel project, verify the Git connection for `pv-webservices/jss-website` and confirm the production branch. GitHub records a historical deployment, and the team must verify the current project linkage before publishing.
2. Use the Astro preset, Node.js 24, npm and the repository root. `vercel.json` specifies `npm run build`, `dist/`, path redirects and response headers.
3. When the production domain is approved, add the apex and preferred hostname through Vercel Domains. Add the instructed DNS records at the authoritative provider and set the alternate hostname redirect. Put `SITE_URL` in Vercel’s **Production** environment only. Leave `PUBLIC_INDEXABLE` unset or set it to `true` for production. Keep Vercel system environment variables available at build time.
4. Build an authorized preview, verify its noindex behavior and confirm main pages, contact handoffs, error status and redirects. After an authorized production deployment, run the live checks in [Google Search Console](docs/GOOGLE-SEARCH-CONSOLE.md) before requesting indexing.

See [Stage 1 implementation and verification](docs/STAGE-1-REPORT.md) and [historical development QA](QA.md).
