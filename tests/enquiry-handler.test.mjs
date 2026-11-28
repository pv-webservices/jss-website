// Tests for POST /api/enquiry. A fake `send` records mail instead of contacting an SMTP server.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEnquiryHandler, createRateLimiter, buildEmail } from '../api/_lib/enquiry-handler.mjs';
import { validateEnquiry } from '../src/data/enquiry-core.mjs';

const ORIGIN = 'https://jsseliteservices.com';
const NOW = 1_800_000_000_000;
const valid = { name: 'Asha Verma', phone: '98100 12345', service: 'Women Driver Services', location: 'Noida', message: 'Monthly, 9am–6pm', consent: true, sourcePage: '/women-driver/', website: '', startedAt: NOW - 10_000 };

function setup({ configured = true, fail = false, allow = () => true } = {}) {
  const sent = [];
  const logs = [];
  const handler = createEnquiryHandler({
    canonicalOrigin: ORIGIN,
    now: () => NOW,
    allow,
    isConfigured: () => configured,
    log: message => logs.push(message),
    send: async mail => { if (fail) throw Object.assign(new Error('auth'), { code: 'EAUTH' }); sent.push(mail); },
  });
  return { handler, sent, logs };
}

const request = (body, headers = {}) => new Request(`${ORIGIN}/api/enquiry`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', origin: ORIGIN, host: 'jsseliteservices.com', 'x-forwarded-for': '203.0.113.9', ...headers },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});

test('a valid enquiry is emailed once and answered with ok', async () => {
  const { handler, sent } = setup();
  const response = await handler(request(valid));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(sent.length, 1);
  assert.match(sent[0].subject, /^Website enquiry: Women Driver Services – Asha Verma$/);
  assert.match(sent[0].text, /Phone: \+919810012345/);
  assert.match(sent[0].text, /Source page: https:\/\/jsseliteservices\.com\/women-driver\//);
});

test('cross-site requests are refused', async () => {
  const { handler, sent } = setup();
  const response = await handler(request(valid, { origin: 'https://attacker.example' }));
  assert.equal(response.status, 403);
  assert.equal(sent.length, 0);
});

test('non-JSON and oversized bodies are refused', async () => {
  const { handler, sent } = setup();
  assert.equal((await handler(request(valid, { 'content-type': 'text/plain' }))).status, 415);
  assert.equal((await handler(request({ ...valid, message: 'x'.repeat(9000) }))).status, 413);
  assert.equal((await handler(request('{not json'))).status, 400);
  assert.equal(sent.length, 0);
});

test('honeypot and too-fast submissions are silently dropped', async () => {
  const { handler, sent } = setup();
  assert.equal((await handler(request({ ...valid, website: 'http://spam.example' }))).status, 200);
  assert.equal((await handler(request({ ...valid, startedAt: NOW - 500 }))).status, 200);
  assert.equal(sent.length, 0);
});

test('invalid fields return 422 with field errors', async () => {
  const { handler, sent } = setup();
  const response = await handler(request({ ...valid, phone: '123', consent: false }));
  assert.equal(response.status, 422);
  const body = await response.json();
  assert.ok(body.fields.phone && body.fields.consent);
  assert.equal(sent.length, 0);
});

test('missing SMTP settings return 503 without sending', async () => {
  const { handler, sent, logs } = setup({ configured: false });
  const response = await handler(request(valid));
  assert.equal(response.status, 503);
  assert.equal(sent.length, 0);
  assert.match(logs[0], /SMTP environment variables are missing/);
});

test('SMTP failure returns 502 and logs no personal data', async () => {
  const { handler, logs } = setup({ fail: true });
  const response = await handler(request(valid));
  assert.equal(response.status, 502);
  assert.equal(logs.length, 1);
  assert.match(logs[0], /EAUTH/);
  assert.ok(!logs[0].includes('Asha') && !logs[0].includes('98100'));
});

test('rate limiter blocks the sixth request in the window', () => {
  let time = 0;
  const allow = createRateLimiter({ windowMs: 1000, max: 5, now: () => time });
  for (let i = 0; i < 5; i++) assert.equal(allow('ip'), true);
  assert.equal(allow('ip'), false);
  time = 1001;
  assert.equal(allow('ip'), true);
});

test('rate-limited requests get 429', async () => {
  const { handler } = setup({ allow: () => false });
  assert.equal((await handler(request(valid))).status, 429);
});

test('email escapes HTML and keeps header injection out of the subject', () => {
  const result = validateEnquiry({ ...valid, name: 'Eve <script>\r\nBcc: x@y.z', location: 'Delhi <b>' });
  assert.equal(result.ok, true);
  const mail = buildEmail(result.value, `${ORIGIN}/`, new Date(NOW));
  assert.ok(!/[\r\n]/.test(mail.subject));
  assert.ok(!mail.html.includes('<script>') && mail.html.includes('&lt;script&gt;'));
});

test('validateEnquiry strips control characters and requires consent', () => {
  assert.equal(validateEnquiry({ ...valid, consent: 'true' }).ok, false);
  const result = validateEnquiry({ ...valid, name: 'A\u0000sha' });
  assert.equal(result.ok && result.value.name, 'Asha');
});
