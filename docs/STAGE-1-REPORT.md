# Stage 1 implementation and verification

> **Superseded (November 2026 audit):** The public email address and every mailto link have been removed. WhatsApp now goes to +91 99111 56199. Calls go to +91 97111 61009. The canonical domain is https://jsseliteservices.com. Current setup: see the README and docs/GOOGLE-SEARCH-CONSOLE.md.

JSS Elite Group India · 24 November 2026

## A. Project discovery

| Item | Finding |
| --- | --- |
| Framework | Static Astro 7 with TypeScript and Tailwind CSS 4. The starting version was Astro 7.3.8. Stage 1 updated it to 7.4.13. |
| Package manager | npm with `package-lock.json`. Local QA used Node.js 24.19.0 and npm 11.17.0. |
| Commands | `npm ci`, `npm run dev`, `npm run check`, `npm run build`, `npm run audit`, and `npm run preview -- --port 4322`. Output is `dist/`. The project has no separate lint command. |
| Git and Vercel | GitHub `pv-webservices/jss-website`, branch `main`, remote HEAD `74b7b35` at audit time. GitHub recorded a successful `vercel[bot]` production deployment for commit `d5aecb7`. Its deployment URL now returns HTTP 410. The current project linkage and auto-deploy settings could not be read publicly. |
| Domain and DNS | The business’s production domain is pending. The legacy configured hostname `www.jsselitegroupindia.com` and apex did not resolve. Hostinger is the planned registrar. Authoritative DNS and the preferred hostname depend on the eventual domain setup. |
| Route count | 19 route outputs at baseline, including 16 content pages, the custom 404 and two crawl resources. The in-progress Events page is included in the 16. |

The verifiable public deployment returned HTTP 410, so there was no matching live page content to compare against the checkout. The similarly named public `jss-website.vercel.app` returned an unrelated business homepage. The GitHub record is the evidence linking this repository to Vercel. [GitHub deployment record](https://api.github.com/repos/pv-webservices/jss-website/deployments/6996656481/statuses)

### Route and interaction inventory

| Existing routes | Primary interactions |
| --- | --- |
| `/` | Hero phone and WhatsApp links, service rail and cards, Events link, enquiry form |
| `/about-us/` | Service links, team and company information, contact links, enquiry form |
| `/our-services/` | Service directory, links to every detail page, enquiry form |
| `/events/` | Event staffing CTAs, related services, gallery, FAQs and Event Staffing form context |
| `/driver-services/`, `/chauffeur-services/`, `/monthly-driver/`, `/hourly-driver/`, `/outstation-driver/`, `/corporate-personal-drivers/` | Service details, contextual WhatsApp, phone calls, FAQs, related services and prefilled enquiry forms |
| `/valet-parking/`, `/pso-security-services/`, `/bouncer-event-security/`, `/security-services/` | Service details, contextual CTAs, relevant field galleries, FAQs and prefilled enquiry forms |
| `/contact-us/` | Phone and WhatsApp links, public email, FAQs and enquiry form |
| `/privacy-policy/` | Enquiry privacy information, public email and telephone |
| `/404.html` and unknown URLs | Home, services, WhatsApp and phone recovery links |
| `/robots.txt`, `/sitemap.xml` | Crawler access rules and production URL discovery |

The shared site chrome includes desktop services navigation, the mobile menu, footer and a responsive contact widget. There are no blog, article, terms, form-success or enquiry API routes in the checkout.

## B. Changes completed

| Area | Implementation |
| --- | --- |
| Enquiries | `src/components/EnquiryForm.astro` and `src/scripts/enquiry.ts` validate required fields, format Indian and international numbers, focus the first invalid field and preserve inputs. Submit opens WhatsApp with the encoded name, phone, service, location, optional message and source URL path. The source omits query strings and fragments. The prepared link, clipboard option, manual copy, direct chat and phone remain available. The visitor controls sending. |
| Contact destinations | `src/data/business.ts`, shared navigation, service CTAs and the privacy page use `+91 97111 61009`. The older alternate number was removed because the Stage 1 brief supplied one phone number. The existing `info@jsselitegroupindia.com` remains as public contact information. No email-form code, handler or dependency was present to remove. Service and Events email-enquiry prompts now point to the phone. |
| Navigation and error states | `src/scripts/site.ts` puts keyboard focus into the open services menu and resets menus on page restoration. The mobile contact bar respects safe areas and links to the relevant form. `src/pages/404.astro` has a clear heading and branded recovery links. |
| Vercel | `vercel.json` adds permanent redirects for known slashless and `index.html` aliases. Missing paths are left to Vercel’s static 404 handling. It configures `nosniff`, `strict-origin-when-cross-origin`, `X-Frame-Options: DENY` and the manifest MIME type. HTTPS and hostname redirects are configured in Vercel Domains after DNS setup. [Vercel static 404 behavior](https://vercel.com/docs/routing/custom-404-pages) [Vercel redirect behavior](https://vercel.com/docs/routing/redirects/configuration-redirects) |
| SEO and schema | `astro.config.mjs`, `src/layouts/Layout.astro`, `src/data/seo.ts` and the crawl endpoints generate self-canonicals, index directives, social previews and Organization, WebSite, Service and BreadcrumbList JSON-LD when the production origin is configured. The 404 has no canonical. Preview and no-domain builds omit indexable URLs. The privacy page is eligible for indexing. The sitemap has no `lastmod` values because no reliable per-page modification dates were available. |
| Assets and favicon | Brand assets now live in `public/assets/brand/`. Service images are grouped in `public/assets/services/` by field, generated and stock. The original logo was moved out of public output and verified against its Git blob. Retained masters cover the 12 removed public duplicates. Six duplicate stock derivatives, three unused hospitality derivatives and 18 generated derivatives superseded by field photos were removed. The approved logo crop supplies the ICO, PNG sizes, SVG and Apple icon. The manifest and 1200 × 630 social image are in place. |
| Dependencies and documentation | `package.json` and `package-lock.json` updated Astro, Undici and Zod to resolve findings from the dependency scan. `scripts/verify.mjs`, `scripts/browser-qa.mjs`, `README.md`, `ASSETS.md` and [Google Search Console](GOOGLE-SEARCH-CONSOLE.md) cover build checks, the path inventory, publishing and monitoring. |

## C. Verification results

| Check | Result |
| --- | --- |
| Build, type check and dependencies | Production and noindex builds passed. `npm run check` returned zero errors, warnings or hints. `npm audit` returned zero known vulnerabilities after the dependency update. |
| Initial links and resources | The original verifier checked 1,576 link/resource references with zero misses. An additional pass found zero missing responsive image candidates. The initial verifier did not detect the 404 canonical or the Events form context issue. |
| Final static audit | 17 pages with unique titles and descriptions, 1,437 internal link references, 574 production asset references and 137 image tags. Zero broken internal links or missing assets. |
| Final SEO builds | 16 canonical URLs, 16 JSON-LD pages and 16 sitemap URLs for a locally configured production build. The default, simulated Vercel Preview and explicit noindex builds omitted the sitemap and passed the appropriate audit. |
| Browser QA | 51 Chromium viewport checks at 320, 390 and 1,440 px, 26 interaction checks and six Firefox/WebKit smoke checks passed. Reduced motion, no-JavaScript fallbacks and 11 preview HTTP checks also passed. The final browser evidence recorded zero console or resource errors. |
| Phone and WhatsApp | 173 phone links and 161 static WhatsApp links verified. All 15 forms rendered. Desktop Contact Us and mobile-width Events opened intercepted WhatsApp tabs with verified text, encoding, context and source. |
| Redirects and error states | All 31 known alias redirects and five missing-path cases passed with Vercel’s routing compiler in a local HTTP harness. Each redirect reached its target in one hop with query parameters preserved in the harness. The Astro preview also returned HTTP 404 for a missing route and nested paths. |
| Icons and headers | Seven icon files and the manifest returned HTTP 200 with expected MIME types in Astro preview. The compiled routing harness verified security headers and the manifest header rules. The audit checked icon dimensions, the 48 × 48 ICO entry and the social image dimensions. |
| Focused accessibility | Mobile axe checks covered the contact form, its validation state and the branded 404. The sole reported contrast finding was the decorative, aria-hidden footer wordmark, which falls under the decorative text exception. [W3C contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) |
| Image proportions | 72 references across the field and generated image registries matched their declared WebP widths and aspect ratios, including shared aliases. |

Local evidence is available in the [indexable audit](../output/static-verification-indexable.json), [noindex audit](../output/static-verification-noindex.json), [browser report](../output/playwright/stage1-report.json), [routing checks](../output/stage1-vercel-routing.json) and [focused audit](../output/stage1-focused-audit.json).

## D. Required client decisions

1. Confirm the production domain and preferred hostname. Hostinger is the planned registrar.
2. Authorize the intended Vercel project and release when ready. If the former alternate phone should be published, confirm it before reinstating it. Approve any real WhatsApp or phone delivery checks separately.

## E. Outstanding live checks

The old deployment is unavailable and the production domain is pending. Current Vercel Git linkage, live HTTPS and hostname redirects, deployed headers and error responses, real WhatsApp and phone delivery, and Search Console verification remain unverified. The working tree contains the implementation. There were no commits, pushes, deployments, real WhatsApp messages or calls during Stage 1.

## F. Handover to Prompt 2

Run the comprehensive performance and accessibility audit, including mobile Core Web Vitals checks and final manual testing on an authorized preview. Preserve WhatsApp-only forms, the approved contacts and visuals, the original asset masters, the canonical paths and preview noindex behavior.

**STAGE 1 STATUS: READY WITH WARNINGS**

**PROMPT 2 — PERFORMANCE OPTIMIZATION, ACCESSIBILITY & FINAL PRE-DEPLOYMENT QA**
