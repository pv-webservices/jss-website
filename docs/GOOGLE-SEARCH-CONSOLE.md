# Google Search Console for JSS Elite Group India

| Item | Value |
| --- | --- |
| Canonical origin | `https://jsseliteservices.com` (apex, no `www`) |
| Hosting | Vercel, deployed from GitHub `pv-webservices/jss-website` |
| Authoritative DNS | Hostinger (`aurora.dns-parking.com`, `nebula.dns-parking.com`) |
| Sitemap | `https://jsseliteservices.com/sitemap.xml` (single sitemap; the project does not generate `sitemap-index.xml`) |
| Indexable pages | 18 |
| WhatsApp | `https://wa.me/919711161009` |
| Email enquiry | `curl.exe -s -X POST https://jsseliteservices.com/api/enquiry` returns **403** (no browser origin), which proves the function is deployed. Then send one real test enquiry from the Contact page with **Send by email** and confirm it arrives in `info@jsseliteservices.com`. |
| Click-to-call | `tel:+919911156199` (client-confirmed) |
| Email | `info@jsseliteservices.com` (receives form enquiries) and `jssdriversindia@gmail.com` |

The enquiry form sends by WhatsApp or by email (through `/api/enquiry`). Search Console needs no email-related setup.

## 1. Pre-launch checklist on the live domain

Run these after the new version is deployed to Production. Each one should pass before you submit anything.

```powershell
curl.exe -sI http://jsseliteservices.com/
curl.exe -sI https://www.jsseliteservices.com/about-us/
curl.exe -sI https://jsseliteservices.com/index.html
curl.exe -sI https://jsseliteservices.com/about-us
curl.exe -sI https://jsseliteservices.com/missing-page-check/
curl.exe -s https://jsseliteservices.com/robots.txt
curl.exe -sI https://jsseliteservices.com/sitemap.xml
```

| Check | Expected result |
| --- | --- |
| HTTPS | `http://` returns 308 to `https://` |
| Host | `https://www.jsseliteservices.com/…` returns 308 to `https://jsseliteservices.com/…` with the path kept |
| `/index.html` | 308 to `/` |
| Trailing slash | `/about-us` returns 308 to `/about-us/` |
| 404 | `/missing-page-check/` returns **HTTP 404** with the branded page, `noindex, follow` and no canonical tag |
| robots.txt | 200, `Allow: /`, `Sitemap: https://jsseliteservices.com/sitemap.xml`. Nothing blocks CSS, JS or icons. |
| Sitemap | 200, `application/xml`, exactly 18 `<loc>` URLs |
| Pages | Each URL below returns 200 with `index, follow, max-image-preview:large` and a self-referencing canonical |
| Favicons | `/favicon.ico`, `/favicon.svg`, `/favicon-48x48.png`, `/favicon-96x96.png`, `/favicon-192x192.png`, `/favicon-512x512.png`, `/apple-touch-icon.png` and `/site.webmanifest` all return 200 |
| WhatsApp | On desktop and on a phone, the header, footer, floating button and a service page open a chat with **+91 97111 61009** and the expected prefilled text. Do not press Send unless that test has been approved separately. |
| Click-to-call | Phone buttons use `tel:+919911156199` and open the dialler on a phone. Do not place the call unless it has been approved. |

You can check the structured data with the [Schema.org validator](https://validator.schema.org/) and Google’s [Rich Results Test](https://search.google.com/test/rich-results). Valid markup does not guarantee a search enhancement.

## 2. Add a Domain property (DNS TXT verification at Hostinger)

DNS for `jsseliteservices.com` is served by Hostinger’s nameservers, so add the verification record in Hostinger.

1. Open [Google Search Console](https://search.google.com/search-console/) with the owner’s Google account. Choose **Add property** → **Domain** and enter `jsseliteservices.com` (no `https://`, no `www`).
2. Copy the full `google-site-verification=…` TXT value.
3. In Hostinger hPanel go to **Domains** → `jsseliteservices.com` → **DNS / Nameservers** → **DNS records**.
4. Add a record with **Type** TXT, **Name** `@`, **TXT value** set to Google’s value, and the default TTL. Do not edit or remove the existing A and CNAME records that point the domain at Vercel.
5. Check that it has propagated:
   ```powershell
   Resolve-DnsName -Name jsseliteservices.com -Type TXT
   ```
6. Return to Search Console and choose **Verify**. Leave the TXT record in place afterwards, because Google re-checks it.

A Domain property covers `http`, `https`, `www` and the apex together.

## 3. Submit the sitemap

1. In the verified property open **Indexing → Sitemaps**.
2. Submit `https://jsseliteservices.com/sitemap.xml`. The project generates this single sitemap. There is no `sitemap-index.xml`.
3. If you open the sitemap in a browser and see “This XML file does not appear to have any style information”, that is normal for raw XML.
4. **Pending** often means Google has not processed the sitemap yet. Give it a few days.
5. If **Couldn’t fetch** persists for more than a day or two, investigate rather than assuming it is harmless. Check that `curl.exe -sI` on the sitemap returns 200 with `application/xml`, that it needs no login, that Vercel Deployment Protection is off for Production, that no firewall rule or Attack Challenge Mode blocks Googlebot, and that `robots.txt` lists the same URL. Use **URL Inspection → Test live URL** on the sitemap URL, fix the cause, then resubmit. [Sitemaps report help](https://support.google.com/webmasters/answer/7451001)

## 4. Indexable URLs (18)

| Group | Page | URL |
| --- | --- | --- |
| Home | Home | `https://jsseliteservices.com/` |
| Overview | Our Services | `https://jsseliteservices.com/our-services/` |
| Overview | Events | `https://jsseliteservices.com/events/` |
| Driver services | Professional Driver Services | `https://jsseliteservices.com/driver-services/` |
| Driver services | Chauffeur Services | `https://jsseliteservices.com/chauffeur-services/` |
| Driver services | Monthly Driver | `https://jsseliteservices.com/monthly-driver/` |
| Driver services | Hourly Driver | `https://jsseliteservices.com/hourly-driver/` |
| Driver services | Outstation Driver | `https://jsseliteservices.com/outstation-driver/` |
| Driver services | Corporate & Personal Drivers | `https://jsseliteservices.com/corporate-personal-drivers/` |
| Driver services | Women Driver | `https://jsseliteservices.com/women-driver/` |
| Hospitality | Valet Parking | `https://jsseliteservices.com/valet-parking/` |
| Security | PSO Services | `https://jsseliteservices.com/pso-security-services/` |
| Security | Bouncer & Event Security | `https://jsseliteservices.com/bouncer-event-security/` |
| Security | Security Services | `https://jsseliteservices.com/security-services/` |
| Business | About Us | `https://jsseliteservices.com/about-us/` |
| Business | Contact Us | `https://jsseliteservices.com/contact-us/` |
| Legal | Privacy Information | `https://jsseliteservices.com/privacy-policy/` |
| Legal | Terms & Conditions | `https://jsseliteservices.com/terms-and-conditions/` |

`npm run audit` checks that this list, the sitemap and the canonical tags agree.

### Priority batches for “Request indexing”

Use **URL Inspection** → paste the URL → **Request indexing**. Google limits how many requests you can make per day, so work in batches.

- **Day 1 (5):** Home, Our Services, Driver Services, PSO Services, Contact Us
- **Day 2 (6):** Chauffeur Services, Valet Parking, Bouncer & Event Security, Security Services, Events, About Us
- **Day 3 (5):** Women Driver, Monthly Driver, Hourly Driver, Outstation Driver, Corporate & Personal Drivers
- **No manual request needed:** Privacy Information and Terms & Conditions. The sitemap covers them.

Requesting indexing asks Google to crawl. It does not guarantee indexing or ranking.

## 5. URLs not to submit

| URL | Why |
| --- | --- |
| `/404.html` and any missing URL | Error page. It returns HTTP 404 and carries `noindex, follow`. |
| `https://www.jsseliteservices.com/…` | Redirects (308) to the apex canonical |
| `/index.html`, `/about-us` (no slash), `/about-us/index.html` | Redirect aliases |
| `/contact-us/?service=…` and other query-string URLs | Same page as the canonical; the canonical tag points to the clean URL |
| Vercel Preview URLs (`*.vercel.app`) | Preview builds are `noindex` with no canonical or sitemap |
| `/thank-you/` | Does not exist. The site never had an email form success page, and WhatsApp enquiries show no success page. |

## 6. Weeks 1–4 follow-up

| Week | Actions |
| --- | --- |
| 1 | Verify the property, submit the sitemap, request indexing for the Day 1–3 batches. Inspect the homepage live URL and confirm Google’s chosen canonical is `https://jsseliteservices.com/`. |
| 2 | **Indexing → Pages**: look for “Crawled – currently not indexed”, “Duplicate, Google chose different canonical”, 404s or redirect errors, and fix anything unexpected. **Enhancements**: the site has Breadcrumb structured data, so check the Breadcrumbs report if it appears. It has no FAQ or Article markup. |
| 3 | Run [PageSpeed Insights](https://pagespeed.web.dev/) on the home page and one service page (mobile). Check **Experience → Core Web Vitals** once field data exists. Low-traffic sites may show “not enough data” for weeks. If the business has a verified Google Business Profile, set its website to `https://jsseliteservices.com/` and its phone/WhatsApp to the confirmed numbers. Then add the profile URL as `PUBLIC_GOOGLE_BUSINESS_URL` in Vercel so it appears in the footer and in `sameAs`. |
| 4 | Compare indexed pages with the 18 above. In [Bing Webmaster Tools](https://www.bing.com/webmasters), choose **Import from Google Search Console** (or verify with a DNS TXT/CNAME at Hostinger), then submit the same sitemap. |

## 7. Favicon in Google results

The icons are served from the site root and linked in the `<head>` of every page, including the homepage. `robots.txt` does not block them. Google picks up favicon changes only when it recrawls the homepage, which can take days or weeks. Requesting indexing of the homepage does not guarantee the update or directly speed it up. [Google favicon guidelines](https://developers.google.com/search/docs/appearance/favicon-in-search)
