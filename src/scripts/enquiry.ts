// Enquiry form with two ways to send:
// - WhatsApp: composes a message and opens WhatsApp; the visitor decides whether to press Send there.
// - Email: posts the details to /api/enquiry, which emails them to the business mailbox (api/enquiry.mjs).
// Nothing is stored in the browser or logged.
import { enquiryText, normalisePhone, whatsappUrl } from '../data/contact';

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
type Channel = 'whatsapp' | 'email';
interface Field { input: Control; error: string; label: string; validate: () => string; }

const HANDOFF_DEBOUNCE_MS = 1500;
const OPEN_CHECK_MS = 2500;
const SEND_TIMEOUT_MS = 20000;
const ENDPOINT = '/api/enquiry';

function lengthRule(input: HTMLInputElement, min: number, label: string) {
  return () => {
    const length = input.value.trim().length;
    return length >= min && length <= input.maxLength ? '' : `Enter ${label} between ${min} and ${input.maxLength} characters.`;
  };
}

function setupForm(form: HTMLFormElement) {
  const q = <T extends Element>(selector: string) => form.querySelector<T>(selector)!;
  const name = q<HTMLInputElement>('#full-name');
  const phone = q<HTMLInputElement>('#mobile-number');
  const service = q<HTMLSelectElement>('#service-required');
  const locationField = q<HTMLInputElement>('#location');
  const message = q<HTMLTextAreaElement>('#message');
  const consent = q<HTMLInputElement>('#privacy-consent');
  const honeypot = q<HTMLInputElement>('input[name="website"]');
  const submits = Array.from(form.querySelectorAll<HTMLButtonElement>('.form-submit'));
  const feedback = q<HTMLElement>('.form-feedback');
  const summary = q<HTMLElement>('.form-error-summary');
  const actions = q<HTMLElement>('.draft-actions');
  const draftLink = q<HTMLAnchorElement>('.draft-link');
  const copy = q<HTMLButtonElement>('.copy-enquiry');
  const manualCopy = q<HTMLElement>('.manual-copy');
  const draft = manualCopy.querySelector('textarea')!;
  const defaultLink = draftLink.href;
  const services = Array.from(service.options, option => option.value).filter(Boolean);
  const queryService = new URLSearchParams(window.location.search).get('service');
  if (!service.value && queryService && services.includes(queryService)) service.value = queryService;
  let startedAt = Date.now();

  const fields: Field[] = [
    { input: name, error: '#name-error', label: 'Full name', validate: lengthRule(name, 2, 'a name') },
    { input: phone, error: '#phone-error', label: 'Phone number', validate: () => (
      phone.value.length <= phone.maxLength && normalisePhone(phone.value)
        ? '' : 'Enter a 10-digit Indian mobile, or 10–15 digits including the country code (for example +44…).'
    ) },
    { input: service, error: '#service-error', label: 'Service required', validate: () => services.includes(service.value) ? '' : 'Select a service.' },
    { input: locationField, error: '#location-error', label: 'Service location', validate: lengthRule(locationField, 2, 'a location') },
    { input: message, error: '#message-error', label: 'Your requirement', validate: () => (
      message.value.length <= message.maxLength ? '' : `Keep your requirement to ${message.maxLength} characters or fewer.`
    ) },
    { input: consent, error: '#consent-error', label: 'Privacy acknowledgement', validate: () => consent.checked ? '' : 'Tick the box to agree to how your details are used.' },
  ];
  let attempted = false;
  let lastHandoff = 0;
  let sending = false;

  const say = (text: string, tone: 'info' | 'success' | 'error' = 'info') => {
    feedback.textContent = text;
    feedback.classList.toggle('is-success', tone === 'success');
    feedback.classList.toggle('is-error', tone === 'error');
  };

  const showError = (field: Field) => {
    const error = field.validate();
    const note = form.querySelector<HTMLElement>(field.error)!;
    note.textContent = error;
    note.hidden = !error;
    if (error) field.input.setAttribute('aria-invalid', 'true');
    else field.input.removeAttribute('aria-invalid');
    return Boolean(error);
  };

  const renderSummary = (invalid: Field[]) => {
    summary.replaceChildren();
    summary.hidden = !invalid.length;
    if (!invalid.length) return;
    const heading = document.createElement('p');
    heading.textContent = `Please fix ${invalid.length === 1 ? '1 field' : `${invalid.length} fields`} before sending:`;
    const list = document.createElement('ul');
    for (const field of invalid) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = `#${field.input.id}`;
      link.textContent = field.label; // textContent: visitor text is never parsed as HTML
      link.addEventListener('click', event => { event.preventDefault(); field.input.focus(); });
      item.append(link);
      list.append(item);
    }
    summary.append(heading, list);
  };

  const resetDraft = () => {
    actions.hidden = true;
    manualCopy.hidden = true;
    draft.value = '';
    draftLink.href = defaultLink;
    if (!sending) say('');
    lastHandoff = 0;
  };

  for (const field of fields) {
    const onEdit = () => {
      resetDraft();
      if (!attempted) return;
      showError(field);
      renderSummary(fields.filter(item => item.validate()));
    };
    field.input.addEventListener('input', onEdit);
    field.input.addEventListener('change', onEdit);
  }

  const values = () => ({ name: name.value, phone: phone.value, service: service.value, location: locationField.value, message: message.value });
  const sourcePage = () => `${window.location.origin}${window.location.pathname}`;

  const openWhatsApp = () => {
    if (lastHandoff && Date.now() - lastHandoff < HANDOFF_DEBOUNCE_MS) return;
    draft.value = enquiryText(values(), sourcePage());
    draftLink.href = whatsappUrl(draft.value);
    actions.hidden = false;
    if (!navigator.onLine) {
      say('You appear to be offline. Your details are still in the form. Try the WhatsApp link when you are back online, copy your message, or call our team.', 'error');
      return;
    }
    lastHandoff = Date.now();
    say('Opening WhatsApp. Your message is not sent until you press Send in WhatsApp.');
    draftLink.click(); // runs inside the visitor's submit gesture, so it is not treated as a blocked popup
    window.setTimeout(() => {
      if (document.hasFocus() && !actions.hidden) {
        say('If WhatsApp did not open, use “Open prepared message”, copy your message, or call our team. Your details are still in the form.');
      }
    }, OPEN_CHECK_MS);
  };

  const setBusy = (busy: boolean) => {
    sending = busy;
    for (const button of submits) {
      button.disabled = busy;
      if (busy) button.setAttribute('aria-busy', 'true'); else button.removeAttribute('aria-busy');
    }
  };

  const sendEmail = async () => {
    if (sending) return;
    if (!navigator.onLine) {
      say('You appear to be offline. Your details are still in the form. Try again when you are back online, or use WhatsApp or call our team.', 'error');
      return;
    }
    const failed = 'Your enquiry could not be sent by email. Your details are still in the form. Please try again, use WhatsApp, or call our team.';
    setBusy(true);
    say('Sending your enquiry…');
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);
    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values(), consent: consent.checked, sourcePage: sourcePage(), website: honeypot.value, startedAt }),
        signal: controller.signal,
      });
      const result: { ok?: boolean; error?: string } = await response.json().catch(() => ({}));
      if (response.ok && result.ok) {
        const callback = normalisePhone(phone.value);
        form.reset();
        attempted = false;
        startedAt = Date.now();
        say(`Thank you. Your enquiry has been emailed to our team, who will contact you on ${callback}.`, 'success');
        return;
      }
      say(result.error ? `${result.error} Your details are still in the form.` : failed, 'error');
    } catch {
      say(failed, 'error');
    } finally {
      window.clearTimeout(timeout);
      setBusy(false);
    }
  };

  form.addEventListener('submit', event => {
    event.preventDefault();
    const channel: Channel = (event.submitter as HTMLElement | null)?.dataset.channel === 'email' ? 'email' : 'whatsapp';
    attempted = true;
    // Reads current .value/.checked, so autofilled and scripted values are validated too.
    const invalid = fields.filter(showError);
    renderSummary(invalid);
    if (invalid.length) {
      say('');
      invalid[0].input.focus();
      return;
    }
    if (channel === 'email') void sendEmail();
    else openWhatsApp();
  });

  copy.addEventListener('click', async () => {
    const text = draft.value;
    try {
      await navigator.clipboard.writeText(text);
      if (draft.value === text) say('Enquiry message copied.');
    } catch {
      if (draft.value !== text) return;
      manualCopy.hidden = false;
      draft.focus();
      draft.select();
      say('Select and copy the message below.');
    }
  });

  for (const button of submits) button.disabled = false;
}

document.querySelectorAll<HTMLFormElement>('[data-enquiry-form]').forEach(setupForm);
