import { whatsapp } from '../data/business';

function normalisePhone(value: string) {
  if (!/^\+?[\d ().-]+$/.test(value)) return '';
  const digits = value.replace(/\D/g, '');
  if (/^[6-9]\d{9}$/.test(digits) && !value.startsWith('+')) return `+91${digits}`;
  if (/^91[6-9]\d{9}$/.test(digits)) return `+${digits}`;
  if (value.startsWith('+') && !digits.startsWith('91') && /^[1-9]\d{7,14}$/.test(digits)) return `+${digits}`;
  return '';
}

for (const form of document.querySelectorAll<HTMLFormElement>('[data-enquiry-form]')) {
  const name = form.querySelector<HTMLInputElement>('#full-name')!;
  const phone = form.querySelector<HTMLInputElement>('#mobile-number')!;
  const service = form.querySelector<HTMLSelectElement>('#service-required')!;
  const locationField = form.querySelector<HTMLInputElement>('#location')!;
  const message = form.querySelector<HTMLTextAreaElement>('#message')!;
  const submit = form.querySelector<HTMLButtonElement>('.form-submit')!;
  const feedback = form.querySelector<HTMLElement>('.form-feedback')!;
  const actions = form.querySelector<HTMLElement>('.draft-actions')!;
  const draftLink = form.querySelector<HTMLAnchorElement>('.draft-link')!;
  const copy = form.querySelector<HTMLButtonElement>('.copy-enquiry')!;
  const manualCopy = form.querySelector<HTMLElement>('.manual-copy')!;
  const draft = manualCopy.querySelector('textarea')!;
  const defaultLink = draftLink.href;
  const queryService = new URLSearchParams(window.location.search).get('service');
  const services = Array.from(service.options, option => option.value);
  if (!service.value && queryService && services.includes(queryService)) service.value = queryService;

  const fields = [
    { input: name, error: '#name-error', validate: () => {
      const length = name.value.trim().length;
      return length >= 2 && length <= name.maxLength ? '' : 'Enter a name between 2 and 80 characters.';
    } },
    { input: phone, error: '#phone-error', validate: () => (
      phone.value.length <= phone.maxLength && normalisePhone(phone.value.trim()) ? '' : 'Enter a valid Indian mobile or an international number with its country code.'
    ) },
    { input: service, error: '#service-error', validate: () => service.value && services.includes(service.value) ? '' : 'Select a service.' },
    { input: locationField, error: '#location-error', validate: () => {
      const length = locationField.value.trim().length;
      return length >= 2 && length <= locationField.maxLength ? '' : 'Enter a location between 2 and 120 characters.';
    } },
    { input: message, error: '#message-error', validate: () => message.value.length <= message.maxLength ? '' : `Keep your requirement to ${message.maxLength} characters or fewer.` },
  ];
  let attempted = false;
  let lastHandoff = 0;

  const showError = (field: typeof fields[number]) => {
    const error = field.validate();
    const note = form.querySelector<HTMLElement>(field.error)!;
    note.textContent = error;
    note.hidden = !error;
    if (error) field.input.setAttribute('aria-invalid', 'true');
    else field.input.removeAttribute('aria-invalid');
    return Boolean(error);
  };

  for (const field of fields) {
    const reset = () => {
      actions.hidden = true;
      manualCopy.hidden = true;
      draft.value = '';
      draftLink.href = defaultLink;
      feedback.textContent = '';
      lastHandoff = 0;
      if (attempted) showError(field);
    };
    field.input.addEventListener('input', reset);
    field.input.addEventListener('change', reset);
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    attempted = true;
    const invalid = fields.filter(showError);
    if (invalid.length) {
      feedback.textContent = 'Check the highlighted fields.';
      invalid[0].input.focus();
      return;
    }
    if (lastHandoff && Date.now() - lastHandoff < 1500) return;

    const details = message.value.trim();
    draft.value = [
      'New website enquiry',
      `Name: ${name.value.trim()}`,
      `Phone: ${normalisePhone(phone.value.trim())}`,
      `Service: ${service.value}`,
      `Location: ${locationField.value.trim()}`,
      ...(details ? [`Message: ${details}`] : []),
      `Source page: ${window.location.origin}${window.location.pathname}`,
    ].join('\n');

    draftLink.href = whatsapp(draft.value);
    actions.hidden = false;
    if (!navigator.onLine) {
      feedback.textContent = 'You’re offline. Copy your message, try WhatsApp when you’re back online, or call our team.';
      return;
    }

    lastHandoff = Date.now();
    feedback.textContent = 'Review and send your message in WhatsApp. If it doesn’t open, use the link below or copy your message.';
    draftLink.click();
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
