import { chromium, firefox, webkit } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const base = process.env.QA_URL || 'http://127.0.0.1:4322';
const WHATSAPP = '919711161009';
const CALL = '919911156199';
const stage1 = process.argv.includes('--stage1');
const routes = ['/', '/about-us/', '/our-services/', '/events/', '/driver-services/', '/chauffeur-services/', '/valet-parking/', '/pso-security-services/', '/bouncer-event-security/', '/security-services/', '/monthly-driver/', '/outstation-driver/', '/hourly-driver/', '/corporate-personal-drivers/', '/women-driver/', '/contact-us/', '/privacy-policy/', '/terms-and-conditions/', '/404.html'];
const widths = stage1 ? [1440, 375, 320] : [1440, 1024, 768, 375, 320];
await mkdir('output/playwright', { recursive: true });
const report = { matrices: [], http: [], accessibility: [], interactions: [], reducedMotion: [], noJavaScript: [], crossBrowser: [], errors: [], screenshotPaths: [] };
const browser = await chromium.launch();
const context = await browser.newContext();
const handoffs = [];
await context.route('https://wa.me/**', async route => {
  handoffs.push(new URL(route.request().url()));
  await route.fulfill({ contentType: 'text/plain', body: 'WhatsApp navigation intercepted for local QA.' });
});
const page = await context.newPage();
page.setDefaultTimeout(15000);
let current = '';
page.on('pageerror', error => report.errors.push(`${current}: ${error.message}`));
// The email test deliberately mocks one 503 from /api/enquiry; that expected failure is not a site error.
const expectedFailure = text => current === 'email enquiry' && (text.includes('/api/enquiry') || text.includes('503'));
page.on('console', message => { if (message.type() === 'error' && !expectedFailure(message.text())) report.errors.push(`${current}: console: ${message.text()}`); });
page.on('response', response => { if (response.status() >= 400 && !response.url().endsWith('/404.html') && !expectedFailure(response.url())) report.errors.push(`${current}: HTTP ${response.status()} ${response.url()}`); });
async function revealAll(target) {
  await target.evaluate(async () => {
    const waitForImage = image => Promise.race([
      new Promise(resolve => image.addEventListener('load', resolve, { once: true })),
      new Promise(resolve => setTimeout(resolve, 900)),
    ]);
    for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { window.scrollTo({ top: y, behavior: 'instant' }); await new Promise(resolve => setTimeout(resolve, 45)); }
    const bento = document.querySelector('.bento');
    if (bento && bento.scrollWidth > bento.clientWidth) {
      for (const tile of bento.querySelectorAll('.tile')) {
        tile.scrollIntoView({ block: 'center', inline: 'start', behavior: 'instant' });
        const image = tile.querySelector('img');
        if (image && !image.complete) await waitForImage(image);
      }
      bento.scrollTo({ left: 0, behavior: 'instant' });
    }
    for (const image of document.images) {
      if (image.complete || !image.getClientRects().length) continue;
      image.scrollIntoView({ block: 'center', behavior: 'instant' });
      if (!image.complete) await waitForImage(image);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await target.waitForTimeout(800);
}
async function pageFacts(target) { return target.evaluate(() => ({
  h1: document.querySelectorAll('h1').length,
  form: Boolean(document.querySelector('[data-enquiry-form]')),
  prefilledService: document.querySelector('#service-required')?.value || '',
  overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
  missingImages: [...document.images].filter(image => !image.complete || image.naturalWidth === 0).map(image => image.getAttribute('src')),
  emptyLinks: [...document.querySelectorAll('a')].filter(link => link.getAttribute('href') === '#').length,
  title: document.title,
  smallTapTargets: [...document.querySelectorAll('a[href], button, input, select, textarea')].filter(el => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || getComputedStyle(el).visibility === 'hidden') return false;
    const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p, li');
    return !inline && (r.width < 23.5 || r.height < 23.5); // half-pixel tolerance for sub-pixel layout during reveal transitions
  }).map(el => el.getAttribute('aria-label') || el.textContent.trim().slice(0, 30) || el.tagName).slice(0, 5),
  whatsappCta: window.innerWidth <= 760
    ? [...document.querySelectorAll('.mobile-contact-bar a[href*="wa.me"]')].some(el => el.getBoundingClientRect().height >= 44)
    : [...document.querySelectorAll('a[href*="wa.me"]')].some(el => el.getBoundingClientRect().height >= 24),
})); }
for (const route of routes) {
  for (const width of widths) {
    current = `${route} @ ${width}`;
    await page.setViewportSize({ width, height: 950 });
    const response = await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await revealAll(page);
    const facts = await pageFacts(page);
    const pass = response.status() === 200 && facts.h1 === 1 && !facts.overflow && !facts.missingImages.length && !facts.emptyLinks && !facts.smallTapTargets.length && facts.whatsappCta;
    report.matrices.push({ route, width, status: response.status(), ...facts, pass });
    if (!pass) console.log('FAIL', current, JSON.stringify(facts));
    if (!stage1 && [1440, 375].includes(width)) {
      // Reveal transitions pause inside off-screen content-visibility sections; settle them so axe
      // measures the final colours rather than a mid-fade frame.
      await page.addStyleTag({ content: '[data-reveal]{transition:none!important}' });
      await page.evaluate(() => document.querySelectorAll('.reveal-pending').forEach(el => el.classList.remove('reveal-pending')));
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      report.accessibility.push({ route, width, violations: axe.violations.map(v => ({ id: v.id, impact: v.impact, description: v.description, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) })) });
      if (axe.violations.length) console.log('AXE', current, axe.violations.map(v => v.id).join(', '));
    }
    if (['/', '/chauffeur-services/', '/pso-security-services/', '/contact-us/'].includes(route) && [1440,375].includes(width)) {
      const path = `output/playwright/${route === '/' ? 'home' : route.split('/')[1]}-${width}.png`;
      await page.screenshot({ path, fullPage: true }); report.screenshotPaths.push(path);
      if (route === '/') await page.screenshot({ path: `output/playwright/home-viewport-${width}.png` });
    }
  }
  console.log(`Checked ${route} at ${widths.length} widths.`);
  await writeFile('output/playwright/qa-report-in-progress.json', JSON.stringify(report, null, 2));
}
console.log('Checking navigation, enquiries and HTTP responses.');
await page.setViewportSize({ width: 390, height: 844 });
current = 'mobile menu';
await page.goto(base, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Open navigation' }).click();
report.interactions.push({ name: 'Mobile menu opens as modal', pass: await page.locator('#mobile-menu').evaluate(el => el.open) });
await page.keyboard.press('Escape');
report.interactions.push({ name: 'Escape closes menu and restores focus', pass: await page.locator('#mobile-menu').evaluate(el => !el.open) && await page.getByRole('button', { name: 'Open navigation' }).evaluate(el => document.activeElement === el) });
await page.getByRole('button', { name: 'Open navigation' }).click();
await page.getByRole('navigation', { name: 'Mobile main navigation' }).getByRole('link', { name: /Contact Us/ }).click();
await page.waitForURL('**/contact-us/');
report.interactions.push({ name: 'Mobile menu navigation reaches Contact Us', pass: page.url().endsWith('/contact-us/') });
await page.goBack({ waitUntil: 'domcontentloaded' });
report.interactions.push({ name: 'Back returns to the homepage with mobile navigation closed', pass: new URL(page.url()).pathname === '/' && await page.locator('#mobile-menu').isHidden() });
await page.goForward({ waitUntil: 'domcontentloaded' });
report.interactions.push({ name: 'Forward restores Contact Us', pass: new URL(page.url()).pathname === '/contact-us/' });
await page.setViewportSize({ width: 1100, height: 844 });
await page.getByRole('button', { name: 'Open navigation' }).click();
await page.setViewportSize({ width: 1110, height: 844 });
report.interactions.push({ name: 'Mobile menu stays open while resizing within its breakpoint', pass: await page.locator('#mobile-menu').isVisible() });
await page.setViewportSize({ width: 1200, height: 844 });
await page.locator('#mobile-menu').waitFor({ state: 'hidden' });
report.interactions.push({ name: 'Mobile menu closes when the desktop navigation takes over', pass: await page.locator('#mobile-menu').isHidden()
  && await page.getByRole('navigation', { name: 'Main navigation', exact: true }).isVisible() });
await page.setViewportSize({ width: 1440, height: 950 });
await page.goto(base, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Show all services' }).focus();
await page.keyboard.press('Enter');
report.interactions.push({ name: 'Keyboard opens service dropdown and focuses its first link', pass: await page.locator('#services-mega').isVisible()
  && await page.locator('#services-mega a').first().evaluate(el => document.activeElement === el) });
await page.keyboard.press('Escape');
report.interactions.push({ name: 'Escape closes service dropdown', pass: await page.locator('#services-mega').isHidden() });
await page.goto(base + '/contact-us/', { waitUntil: 'networkidle' });
await page.locator('.faq-list summary').nth(1).click();
report.interactions.push({ name: 'FAQ expands', pass: await page.locator('.faq-list details').nth(1).evaluate(el => el.open) });

current = 'enquiry form';
const record = (name, pass) => report.interactions.push({ name, pass: Boolean(pass) });
const submit = page.getByRole('button', { name: 'Enquire on WhatsApp' });
const name = page.getByLabel('Full name');
const phone = page.getByLabel('Phone number');
const location = page.getByLabel('Service location');
const message = page.getByLabel('Your requirement');
const select = page.getByLabel('Service required');
const actions = page.locator('.draft-actions');
const draftLink = page.locator('.draft-link');
const feedback = page.locator('.form-feedback');
const formRoutes = routes.filter(route => !['/privacy-policy/', '/terms-and-conditions/', '/404.html'].includes(route));
record('All expected routes render an enquiry form', formRoutes.every(route => report.matrices.some(row => row.route === route && row.form))
  && report.matrices.every(row => !row.form || formRoutes.includes(row.route)));
const contextualRoutes = formRoutes.filter(route => !['/', '/about-us/', '/our-services/', '/contact-us/'].includes(route));
record('Every service and Events form has its own preselected context', contextualRoutes.every(route => report.matrices.some(row => row.route === route && row.prefilledService))
  && new Set(report.matrices.filter(row => contextualRoutes.includes(row.route)).map(row => row.prefilledService)).size === contextualRoutes.length);

await page.goto(base + '/contact-us/', { waitUntil: 'networkidle' });
await submit.focus();
await page.keyboard.press('Enter');
record('Keyboard submit shows five required-field errors, an error summary, and focuses Full name', await actions.isHidden()
  && await page.locator('[aria-invalid="true"]').count() === 5
  && (await page.locator('.form-error-summary').textContent()).includes('Please fix 5 fields')
  && await name.getAttribute('aria-describedby') === 'name-error'
  && await name.evaluate(el => document.activeElement === el)
  && await page.locator('#service-error').isVisible());
await name.fill('QA Synthetic & Co');
await phone.fill('123');
await select.selectOption('Monthly Driver');
await location.fill('Delhi NCR');
await page.getByLabel(/I agree that JSS Elite Group India/).check();
await submit.click();
record('Invalid phone is announced and valid entries are preserved', await phone.getAttribute('aria-invalid') === 'true'
  && await page.locator('#phone-error').isVisible() && await phone.evaluate(el => document.activeElement === el)
  && await name.inputValue() === 'QA Synthetic & Co' && await location.inputValue() === 'Delhi NCR' && await actions.isHidden());

await page.goto(base + '/contact-us/?service=Monthly%20Driver&qa_private=exclude#enquiry', { waitUntil: 'networkidle' });
record('Recognised service query prefills the contact form', await select.inputValue() === 'Monthly Driver');
await name.fill('QA Synthetic & Co');
await phone.fill('+91 90000 00000');
await location.fill('Delhi NCR');
await message.fill('Availability for 2 people? 50% + café 🚗 <b>&</b>');
await page.getByLabel(/I agree that JSS Elite Group India/).check();
await page.locator('[data-enquiry-form]').evaluate(form => {
  const button = form.querySelector('.form-submit[data-channel="whatsapp"]');
  form.addEventListener('submit', () => {
    queueMicrotask(() => { if (button instanceof HTMLButtonElement) button.click(); });
  }, { once: true });
});
const [popup] = await Promise.all([page.waitForEvent('popup'), submit.click()]);
await popup.waitForLoadState();
const draftUrl = new URL(await draftLink.getAttribute('href'));
const expected = [
  'Hello JSS Elite Group India, I would like to enquire about a service.', 'Name: QA Synthetic & Co', 'Phone: +919000000000', 'Service: Monthly Driver',
  'Location: Delhi NCR', 'Message: Availability for 2 people? 50% + café 🚗 <b>&</b>', `Source page: ${base}/contact-us/`,
].join('\n');
record('Submit opens an intercepted new tab with exact encoded message and query-free source', handoffs.length === 1
  && handoffs[0].href === draftUrl.href && draftUrl.href === `https://wa.me/${WHATSAPP}?text=` + encodeURIComponent(expected));
record('Status says the message is not sent until the visitor presses Send', (await feedback.textContent()).includes('not sent until you press Send'));
record('No enquiry data is written to browser storage', await page.evaluate(() => localStorage.length === 0 && sessionStorage.length === 0));
await popup.close();
await page.bringToFront();
record('Consecutive activations do not open duplicate WhatsApp tabs', handoffs.length === 1 && context.pages().length === 1);

await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
  configurable: true,
  value: { writeText: async text => { document.querySelector('.form-feedback')?.setAttribute('data-qa-clipboard', text); } },
}));
await page.getByRole('button', { name: 'Copy enquiry message' }).click();
await page.waitForFunction(() => document.querySelector('.form-feedback')?.textContent === 'Enquiry message copied.');
record('Copy button passes the exact draft to the clipboard', await feedback.getAttribute('data-qa-clipboard') === expected);
await message.fill('Edited details');
record('Editing details clears stale draft and handoff controls', await actions.isHidden()
  && !(new URL(await draftLink.getAttribute('href')).searchParams.get('text')).includes('QA Synthetic'));
await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
  configurable: true,
  value: { writeText: () => Promise.reject(new Error('QA clipboard unavailable')) },
}));
await context.setOffline(true);
await page.waitForFunction(() => !navigator.onLine);
await phone.fill('+44 7700 900000');
await message.fill('  ');
await submit.click();
const offlineDraft = new URL(await draftLink.getAttribute('href')).searchParams.get('text');
record('Offline shows retry and copy controls without opening a tab', !(await actions.isHidden())
  && (await feedback.textContent()).includes('offline') && handoffs.length === 1);
record('International number works and blank optional message is omitted', offlineDraft.includes('Phone: +447700900000')
  && !offlineDraft.includes('Message:'));
await page.getByRole('button', { name: 'Copy enquiry message' }).click();
const manual = page.getByRole('textbox', { name: 'Enquiry message' });
record('Clipboard failure exposes a selected read-only draft', await manual.isVisible() && await manual.inputValue() === offlineDraft
  && await manual.evaluate(el => el instanceof HTMLTextAreaElement && el.readOnly && el.selectionStart === 0 && el.selectionEnd === el.value.length));
record('Direct WhatsApp and phone fallback remain usable', await page.getByRole('link', { name: 'Chat directly on WhatsApp' }).getAttribute('href') !== draftUrl.href
  && await page.locator(`.form-fallback a[href="tel:+${CALL}"]`).count() === 1);
await context.setOffline(false);

// Email path: /api/enquiry is mocked, so no email is ever sent from QA.
current = 'email enquiry';
const emailRequests = [];
let emailReply = { status: 200, body: { ok: true } };
await page.route('**/api/enquiry', async route => {
  emailRequests.push({ body: route.request().postDataJSON(), headers: route.request().headers() });
  await route.fulfill({ status: emailReply.status, contentType: 'application/json', body: JSON.stringify(emailReply.body) });
});
const emailButton = page.getByRole('button', { name: 'Send by email' });
await page.goto(base + '/women-driver/', { waitUntil: 'networkidle' });
record('Women Driver page preselects its service', await select.inputValue() === 'Women Driver Services');
await page.waitForTimeout(2600);
await name.fill('QA Email Visitor');
await phone.fill('98100 12345');
await location.fill('Noida');
await message.fill('Weekday school runs');
await page.getByLabel(/I agree that JSS Elite Group India/).check();
emailReply = { status: 503, body: { ok: false, error: 'Email enquiries are not available right now. Please use WhatsApp or call our team.' } };
await emailButton.click();
await page.waitForFunction(() => document.querySelector('.form-feedback')?.classList.contains('is-error'));
record('Email failure explains the problem and keeps the details', (await feedback.textContent()).includes('not available right now')
  && await name.inputValue() === 'QA Email Visitor' && await emailButton.isEnabled());
emailReply = { status: 200, body: { ok: true } };
await emailButton.click();
await page.waitForFunction(() => document.querySelector('.form-feedback')?.classList.contains('is-success'));
const sentBody = emailRequests.at(-1)?.body ?? {};
record('Email path posts the cleaned enquiry as JSON with consent, honeypot and timing fields', emailRequests.length === 2
  && emailRequests.at(-1).headers['content-type'] === 'application/json'
  && sentBody.name === 'QA Email Visitor' && sentBody.service === 'Women Driver Services' && sentBody.location === 'Noida'
  && sentBody.consent === true && sentBody.website === '' && typeof sentBody.startedAt === 'number'
  && sentBody.sourcePage === base + '/women-driver/');
record('Email success confirms with the callback number and clears the form', (await feedback.textContent()).includes('+919810012345')
  && await name.inputValue() === '' && !(await page.getByLabel(/I agree that JSS Elite Group India/).isChecked()) && handoffs.length === 1);
await page.unroute('**/api/enquiry');

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(base + '/events/?service=Monthly%20Driver', { waitUntil: 'networkidle' });
const eventChat = new URL(await page.locator('.mobile-contact-bar a[href*="wa.me"]').getAttribute('href'));
record('Mobile Events CTAs use the page’s own context', await select.inputValue() === 'Event Staffing'
  && eventChat.searchParams.get('text').includes('Event Staffing')
  && await page.locator('.mobile-contact-bar a[href="#enquire"]').count() === 1
  && await page.locator('.floating-whatsapp').isHidden());
await name.fill('QA Mobile Visitor');
await phone.fill('90000 00000');
await location.fill('New Delhi');
await page.getByLabel(/I agree that JSS Elite Group India/).check();
const [mobilePopup] = await Promise.all([page.waitForEvent('popup'), submit.click()]);
await mobilePopup.waitForLoadState();
record('Mobile-width Events form hands off Event Staffing with the correct source', handoffs.length === 2
  && handoffs[1].searchParams.get('text').includes(`Service: Event Staffing
Location: New Delhi
Source page: ${base}/events/`));
await mobilePopup.close();

for (const path of ['/stage1-missing-page/', '/stage1-missing-page/nested/']) {
  const response = await context.request.get(base + path);
  const html = await response.text();
  report.http.push({ path, status: response.status(), pass: response.status() === 404
    && /Page <em>Not Found<\/em>/.test(html) && html.includes('noindex, follow') && !html.includes('rel="canonical"') });
}
const unslashedMissing = '/stage1-missing-page/nested';
const unslashedResponse = await context.request.get(base + unslashedMissing);
report.http.push({ path: unslashedMissing, status: unslashedResponse.status(), pass: unslashedResponse.status() === 404 });
for (const [path, type] of [
  ['/favicon.ico', /image\/(?:x-icon|vnd\.microsoft\.icon)/],
  ['/favicon.svg', /image\/svg\+xml/],
  ...[48, 96, 192, 512].map(size => [`/favicon-${size}x${size}.png`, /image\/png/]),
  ['/apple-touch-icon.png', /image\/png/],
  ['/site.webmanifest', /application\/manifest\+json/],
]) {
  const response = await context.request.get(base + path, { maxRedirects: 0 });
  const contentType = response.headers()['content-type'];
  report.http.push({ path, status: response.status(), contentType, pass: response.status() === 200 && type.test(contentType ?? '') });
}

// Hero slideshow advances on its own and keeps going while hovered.
current = 'hero slider';
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(base + '/', { waitUntil: 'networkidle' });
const activeSlide = () => page.locator('[data-hero-slide]').evaluateAll(slides => slides.findIndex(slide => slide.classList.contains('is-active')));
const firstSlide = await activeSlide();
await page.locator('.hero-media').hover({ force: true });
await page.waitForTimeout(5600);
const secondSlide = await activeSlide();
record('Hero slideshow has six slides and advances while hovered', await page.locator('[data-hero-slide]').count() === 6 && firstSlide === 0 && secondSlide === 1);

await context.close();
const reduced = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
const reducedPage = await reduced.newPage();
await reducedPage.goto(base, { waitUntil: 'networkidle' });
report.reducedMotion.push({ name: 'Reduced motion exposes all content and removes meaningful entrance animation', pass: await reducedPage.locator('.reveal-pending').count() === 0
  && await reducedPage.locator('.hero-copy h1').evaluate(el => parseFloat(getComputedStyle(el).animationDuration) <= 0.00001) });
await reduced.close();
const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
const nojsPage = await nojs.newPage();
await nojsPage.goto(base, { waitUntil: 'networkidle' });
report.noJavaScript.push({ name: 'Core content and telephone links exist without JavaScript', pass: await nojsPage.locator('h1').count() === 1 && await nojsPage.locator('.bento .tile:not(.tile-cta)').count() === 11 && await nojsPage.locator(`a[href="tel:+${CALL}"]`).count() > 0 });
report.noJavaScript.push({ name: 'Native fallback navigation works and form cannot submit accidentally', pass: await nojsPage.locator('.nojs-menu').count() === 1 && await nojsPage.locator('.form-submit').evaluateAll(buttons => buttons.length === 2 && buttons.every(button => button.disabled)) });
await nojsPage.goto(base + '/contact-us/', { waitUntil: 'networkidle' });
await nojsPage.getByLabel('Full name').fill('QA No JavaScript');
await nojsPage.keyboard.press('Enter');
report.noJavaScript.push({ name: 'No-JavaScript form has working link fallbacks and cannot navigate with visitor data', pass: nojsPage.url() === base + '/contact-us/'
  && await nojsPage.locator(`.form-fallback a[href^="https://wa.me/${WHATSAPP}?text="]`).count() === 1
  && await nojsPage.locator(`.form-fallback a[href="tel:+${CALL}"]`).count() === 1 });
await nojs.close();
await browser.close();
for (const [name, engine] of [['Firefox', firefox], ['WebKit', webkit]]) {
  let alternate;
  try {
    alternate = await engine.launch(); const altPage = await alternate.newPage({ viewport: { width: 390, height: 844 } });
    for (const route of ['/', '/our-services/', '/contact-us/']) {
      const response = await altPage.goto(`${base}${route}`, { waitUntil: 'networkidle' });
      await altPage.evaluate(() => document.fonts.ready);
      await revealAll(altPage);
      const facts = await pageFacts(altPage);
      const status = response.status();
      report.crossBrowser.push({ browser: name, route, status, ...facts,
        pass: status === 200 && !facts.overflow && !facts.missingImages.length && facts.h1 === 1 });
    }
  } catch (error) { report.crossBrowser.push({ browser: name, unavailable: String(error).slice(0,250) }); }
  finally { await alternate?.close(); }
}
await writeFile(stage1 ? 'output/playwright/stage1-report.json' : 'output/playwright/qa-report.json', JSON.stringify(report, null, 2));
const fails = report.matrices.filter(r => !r.pass).length + report.accessibility.filter(r => r.violations.length).length + report.interactions.filter(r => !r.pass).length + report.errors.length + report.crossBrowser.filter(r => !r.pass).length
  + [...report.http, ...report.noJavaScript, ...report.reducedMotion].filter(r => !r.pass).length;
console.log(JSON.stringify({ viewportChecks: report.matrices.length, axeScans: report.accessibility.length, http: report.http, interactions: report.interactions, reducedMotion: report.reducedMotion, noJavaScript: report.noJavaScript, crossBrowser: report.crossBrowser, errors: report.errors, failedChecks: fails }, null, 2));
if (fails) process.exitCode = 1;
