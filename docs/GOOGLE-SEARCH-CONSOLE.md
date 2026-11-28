# Google Search Console for JSS Elite Group India

## Current state

Stage 1 prepared and tested the SEO output locally. The client’s production domain is pending. The hostname previously in the code, `www.jsselitegroupindia.com`, was used to exercise the local indexable build and had no active DNS during the audit. The checkout defaults to `noindex, follow` and omits the sitemap until a production `SITE_URL` is configured. Search Console verification, sitemap submission and indexing requests are owner actions after publication.

## Before launch

1. Confirm the domain and preferred hostname, including whether to use `www`. Add both hostnames to the authorized Vercel project and use a permanent redirect from the secondary hostname to the preferred HTTPS hostname. Apply the exact DNS records shown by Vercel at the authoritative DNS provider. Preserve existing mail and verification records. Set `SITE_URL` to that preferred HTTPS origin in Vercel’s **Production** environment, with `PUBLIC_INDEXABLE` unset or set to `true`. Keep the Preview environment unconfigured for indexing. [Vercel domain setup and redirects](https://vercel.com/docs/domains/working-with-domains/deploying-and-redirecting)
2. Use `curl -I` and `curl -IL` on the HTTP and HTTPS variants of both hostnames. Confirm they converge to the same HTTPS page with the shortest chain Vercel permits. Test `/index.html?utm_source=qa`, `/contact-us?service=Monthly%20Driver` and `/contact-us/index.html?utm_source=qa` for permanent redirects with the query intact. Confirm the final paths use trailing slashes.
3. Check that each of the 16 content pages returns HTTP 200, has its own HTTPS canonical and permits indexing. `/robots.txt` should return 200, allow crawling and point to the live `/sitemap.xml`. `/sitemap.xml` should return 200 and contain only those 16 canonical URLs. Request both `/missing-page-check/` and `/missing-page-check/nested`. Both should return the branded HTTP 404 with `noindex` and no canonical. Confirm missing URLs never serve the homepage.
4. Inspect the home, Events and at least one service detail page for title, description, H1, social preview and JSON-LD. Confirm the search favicon URL, logo and social image return HTTP 200. Check rendered data in the [Schema.org validator](https://validator.schema.org/) and use [Google’s Rich Results Test](https://search.google.com/test/rich-results) for supported result types. Valid markup alone does not guarantee a Google search enhancement.
5. Inspect the WhatsApp destination and prefilled text on desktop and mobile, including from the Events page. Confirm the click-to-call URI is `tel:+919711161009`. Approve any real message or test call separately.

## Verify the Domain property

1. Open [Google Search Console](https://search.google.com/search-console/) with the owner’s Google account. Pick **Add property** → **Domain** and enter the registered apex domain, without a scheme, path or `www`.
2. Copy the entire `google-site-verification=…` TXT value provided by Google.
3. Identify the authoritative DNS using `Resolve-DnsName -Name <apex-domain> -Type NS` in PowerShell or `dig NS <apex-domain>`. Use the provider responsible for those nameservers. Registration at Hostinger alone does not determine DNS authority.
4. At Hostinger, if it is authoritative, open **Domains → DNS**, select the domain, then open the DNS records editor. Add a TXT record at the apex, typically `@`, with Google’s value and the default TTL. If another provider is authoritative, add the TXT there. Keep other TXT records in place. [Hostinger TXT instructions](https://www.hostinger.com/support/1583664-how-to-manage-txt-records-at-hostinger/)
5. Check the published record with `Resolve-DnsName -Name <apex-domain> -Type TXT`. Return to Search Console and choose **Verify** after the value propagates. Leave the verification record published. [Google ownership verification](https://support.google.com/webmasters/answer/9008080)

## Submit and troubleshoot the sitemap

The sitemap URL is `SITE_URL + /sitemap.xml`. If the client confirms the legacy hostname, the exact URL is `https://www.jsselitegroupindia.com/sitemap.xml`. Open **Sitemaps** for the verified Domain property, submit the full HTTPS URL, then check the status, last read and discovered page count. Compare that count with the 16 URLs below as Google processes the sitemap. The browser’s “This XML file does not appear to have any style information” message is normal for raw XML.

If **Couldn't fetch** persists, check public DNS and TLS, the preferred hostname, HTTP 200 with XML content, access without a login, the absence of bot or firewall blocks, sitemap URL spelling, and the XML body. Check `robots.txt` and whether the build used the Production `SITE_URL`. Fix the underlying issue and resubmit. A temporary fetch delay and a sitemap error are different states. [Search Console Sitemaps report](https://support.google.com/webmasters/answer/7451001)

## Canonical URL inventory

The production build has **16 indexable pages**. The table shows the exact URL shape tested using the hostname previously in the repository. If the client confirms a different hostname, replace the origin in every row with the confirmed `SITE_URL`. Run `npm run audit` against the configured build to check the generated list.

| Group | Page | Canonical URL if the legacy hostname is confirmed |
| --- | --- | --- |
| Home | Home | `https://www.jsselitegroupindia.com/` |
| Overview | Our Services | `https://www.jsselitegroupindia.com/our-services/` |
| Overview | Events | `https://www.jsselitegroupindia.com/events/` |
| Driver services | Professional Driver Services | `https://www.jsselitegroupindia.com/driver-services/` |
| Driver services | Chauffeur Services | `https://www.jsselitegroupindia.com/chauffeur-services/` |
| Driver services | Monthly Driver | `https://www.jsselitegroupindia.com/monthly-driver/` |
| Driver services | Hourly Driver | `https://www.jsselitegroupindia.com/hourly-driver/` |
| Driver services | Outstation Driver | `https://www.jsselitegroupindia.com/outstation-driver/` |
| Driver services | Corporate & Personal Drivers | `https://www.jsselitegroupindia.com/corporate-personal-drivers/` |
| Valet | Valet Parking | `https://www.jsselitegroupindia.com/valet-parking/` |
| Security services | PSO Services | `https://www.jsselitegroupindia.com/pso-security-services/` |
| Security services | Bouncer & Event Security | `https://www.jsselitegroupindia.com/bouncer-event-security/` |
| Security services | Security Services | `https://www.jsselitegroupindia.com/security-services/` |
| Business | About Us | `https://www.jsselitegroupindia.com/about-us/` |
| Business | Contact Us | `https://www.jsselitegroupindia.com/contact-us/` |
| Business | Privacy Information | `https://www.jsselitegroupindia.com/privacy-policy/` |

The error template at `/404.html` and all missing URLs use `noindex` and are excluded. Known URL aliases redirect and are excluded. `/robots.txt`, `/sitemap.xml`, icons and the manifest are machine-readable resources outside the page inventory. Preview builds ship all HTML pages with `noindex, follow` and omit the sitemap. The privacy page remains eligible as useful information about the enquiry flow.

## Indexing priorities

- **First batch, 10 URLs.** Start with Home, Our Services and Events, then Professional Driver Services, Chauffeur Services, Valet Parking, PSO Services, Bouncer & Event Security, Security Services and Contact Us. Use URL Inspection to run a live test on the homepage, then check the preferred canonical and crawlability of the main pages.
- **Second batch, 6 URLs.** Check the remaining driver details, About Us and Privacy Information. Use manual requests for high-priority or corrected pages. These batches are for organizing work. Manual requests do not guarantee indexing. [Google recrawl guidance](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)

## Four-week monitoring

| Week | Owner actions after launch |
| --- | --- |
| 1 | Verify the Domain property, submit the sitemap and inspect the homepage’s live URL and canonical. Check the favicon fetch. |
| 2 | Review Page indexing for crawl errors, duplicate canonicals and unintended exclusions. Review structured data reports or live tests where applicable. |
| 3 | Review PageSpeed Insights and field Core Web Vitals when data is available. Check internal paths to key services and the Google Business Profile website URL if the business has an eligible, verified profile. |
| 4 | Compare indexed pages with the inventory. Investigate persistent exclusions and sitemap fetch errors. Verify and submit the sitemap in Bing Webmaster Tools if the owner wants coverage there. |

Google may take days or weeks to recrawl and update a search favicon. Requesting homepage indexing may encourage recrawling. Google controls the timing and whether the favicon appears. [Google favicon guidelines](https://developers.google.com/search/docs/appearance/favicon-in-search)
