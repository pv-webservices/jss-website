// WhatsApp message composer. Nothing is submitted to a server, stored or logged:
// the visitor opens WhatsApp and decides whether to press Send there.
import { enquiryText, normalisePhone, whatsappUrl } from '../data/contact';

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
interface Field { input: Control; error: string; label: string; validate: () => string; }

const HANDOFF_DEBOUNCE_MS = 1500;
const OPEN_CHECK_MS = 2500;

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
  const submit = q<HTMLButtonElement>('.form-submit');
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
    { input: consent, error: '#consent-error', label: 'Privacy acknowledgement', validate: () => consent.checked ? '' : 'Tick the box to confirm you understand how WhatsApp is used.' },
  ];
  let attempted = false;
  let lastHandoff = 0;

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
    heading.textContent = `Please fix ${invalid.length === 1 ? '1 field' : `${invalid.length} fields`} before opening WhatsApp:`;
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
    feedback.textContent = '';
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

  form.addEventListener('submit', event => {
    event.preventDefault();
    attempted = true;
    // Reads current .value/.checked, so autofilled and scripted values are validated too.
    const invalid = fields.filter(showError);
    renderSummary(invalid);
    if (invalid.length) {
      feedback.textContent = '';
      invalid[0].input.focus();
      return;
    }
    if (lastHandoff && Date.now() - lastHandoff < HANDOFF_DEBOUNCE_MS) return;

    draft.value = enquiryText({
      name: name.value, phone: phone.value, service: service.value, location: locationField.value, message: message.value,
    }, `${window.location.origin}${window.location.pathname}`);
    draftLink.href = whatsappUrl(draft.value);
    actions.hidden = false;
    if (!navigator.onLine) {
      feedback.textContent = 'You appear to be offline. Your details are still in the form. Try the WhatsApp link when you are back online, copy your message, or call our team.';
      return;
    }

    lastHandoff = Date.now();
    feedback.textContent = 'Opening WhatsApp. Your message is not sent until you press Send in WhatsApp.';
    draftLink.click(); // runs inside the visitor's submit gesture, so it is not treated as a blocked popup
    window.setTimeout(() => {
      if (document.hasFocus() && !actions.hidden) {
        feedback.textContent = 'If WhatsApp did not open, use “Open prepared message”, copy your message, or call our team. Your details are still in the form.';
      }
    }, OPEN_CHECK_MS);
  });

  copy.addEventListener('click', async () => {
    const text = draft.value;
    try {
      await navigator.clipboard.writeText(text);
      if (draft.value === text) feedback.textContent = 'Enquiry message copied.';
    } catch {
      if (draft.value !== text) return;
      manualCopy.hidden = false;
      draft.focus();
      draft.select();
      feedback.textContent = 'Select and copy the message below.';
    }
  });

  submit.disabled = false;
}

document.querySelectorAll<HTMLFormElement>('[data-enquiry-form]').forEach(setupForm);
