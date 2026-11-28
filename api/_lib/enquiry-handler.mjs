// Request handling for POST /api/enquiry (see ../enquiry.mjs). Kept free of SMTP code so tests can
// inject a fake `send` and no email is ever sent while testing.
// Files under api/_lib are not exposed as routes by Vercel.
import { enquiryText, validateEnquiry } from '../../src/data/enquiry-core.mjs';

export const MAX_BODY_BYTES = 8 * 1024;
export const MIN_FILL_MS = 2500;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
const UNAVAILABLE = 'Email enquiries are not available right now. Please use WhatsApp or call our team.';

const json = (status, body, extraHeaders = {}) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extraHeaders },
});

/** Best-effort per-instance limiter. Serverless instances do not share memory, so this only slows bursts. */
export function createRateLimiter({ windowMs = RATE_WINDOW_MS, max = RATE_MAX, now = Date.now } = {}) {
  const hits = new Map();
  return key => {
    const time = now();
    const recent = (hits.get(key) ?? []).filter(stamp => time - stamp < windowMs);
    if (recent.length >= max) { hits.set(key, recent); return false; }
    hits.set(key, [...recent, time]);
    if (hits.size > 5000) hits.delete(hits.keys().next().value);
    return true;
  };
}

const clientKey = request => (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown';

/** Accepts only requests sent by a page on the same host (blocks cross-site form posting). */
function sameOrigin(request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!origin || !host) return false;
  try { return new URL(origin).host === host; } catch { return false; }
}

const headerSafe = (text, max) => text.replace(/[\r\n]+/g, ' ').slice(0, max);
const escapeHtml = text => text.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

/** Builds the email sent to the business mailbox. Visitor text is escaped in HTML and stripped of line breaks in headers. */
export function buildEmail(value, sourcePage, receivedAt) {
  const received = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(receivedAt);
  const text = `${enquiryText(value, sourcePage)}\nReceived: ${received} IST\n\nSent from the enquiry form on jsseliteservices.com. Reply by calling or messaging the visitor on WhatsApp.`;
  const rows = [['Name', value.name], ['Phone', value.phone], ['Service', value.service], ['Location', value.location], ['Message', value.message || '—'], ['Source page', sourcePage], ['Received', `${received} IST`]];
  const html = `<h2 style="font-family:Arial,sans-serif">New website enquiry</h2><table style="font-family:Arial,sans-serif;border-collapse:collapse">${rows
    .map(([label, content]) => `<tr><th style="text-align:left;padding:6px 12px 6px 0;vertical-align:top">${label}</th><td style="padding:6px 0;white-space:pre-wrap">${escapeHtml(content)}</td></tr>`).join('')}</table>`;
  return { subject: headerSafe(`Website enquiry: ${value.service} – ${value.name}`, 150), text, html };
}

/**
 * @param {{ send: (mail: { subject: string, text: string, html: string }) => Promise<void>, isConfigured: () => boolean,
 *           canonicalOrigin: string, now?: () => number, allow?: (key: string) => boolean, log?: (message: string) => void }} deps
 */
export function createEnquiryHandler({ send, isConfigured, canonicalOrigin, now = Date.now, allow = createRateLimiter({ now }), log = message => console.error(message) }) {
  return async function handleEnquiry(request) {
    if (!sameOrigin(request)) return json(403, { ok: false, error: 'This form can only be sent from the JSS Elite Group India website.' });
    if (!(request.headers.get('content-type') ?? '').toLowerCase().startsWith('application/json')) return json(415, { ok: false, error: 'Unsupported request.' });
    if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) return json(413, { ok: false, error: 'The enquiry is too long.' });
    if (!allow(clientKey(request))) return json(429, { ok: false, error: 'Too many enquiries in a short time. Please wait a few minutes or use WhatsApp.' }, { 'Retry-After': '600' });

    let body;
    try {
      const raw = await request.text();
      if (raw.length > MAX_BODY_BYTES) return json(413, { ok: false, error: 'The enquiry is too long.' });
      body = JSON.parse(raw);
    } catch {
      return json(400, { ok: false, error: 'The enquiry could not be read. Please try again.' });
    }

    // Spam traps: a hidden field people never fill, and a form submitted implausibly fast.
    // Answer as if it worked so automated senders learn nothing.
    const startedAt = Number(body?.startedAt);
    if ((typeof body?.website === 'string' && body.website.trim()) || !Number.isFinite(startedAt) || now() - startedAt < MIN_FILL_MS) {
      return json(200, { ok: true });
    }

    const result = validateEnquiry(body);
    if (!result.ok) return json(422, { ok: false, error: 'Please check the highlighted fields.', fields: result.errors });
    if (!isConfigured()) {
      log('enquiry: SMTP environment variables are missing');
      return json(503, { ok: false, error: UNAVAILABLE });
    }

    let sourcePage = `${canonicalOrigin}/`;
    try {
      const page = new URL(String(body.sourcePage ?? ''), canonicalOrigin);
      sourcePage = `${canonicalOrigin}${page.pathname}`;
    } catch { /* keep the home page */ }

    try {
      await send(buildEmail(result.value, sourcePage, new Date(now())));
      return json(200, { ok: true });
    } catch (error) {
      // Log the failure type only, never the visitor's details or credentials.
      log(`enquiry: email delivery failed (${error?.code ?? error?.responseCode ?? error?.name ?? 'unknown'})`);
      return json(502, { ok: false, error: UNAVAILABLE });
    }
  };
}
