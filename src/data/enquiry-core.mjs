// Enquiry rules shared by the browser form (src/scripts/enquiry.ts) and the email function (api/enquiry.mjs).
// Plain JavaScript with no dependencies so Vercel's Node runtime and `node --test` can load it as-is.
// Types: enquiry-core.d.mts.

export const LIMITS = Object.freeze({ name: 80, phone: 25, service: 100, location: 120, message: 500 });
const MIN_TEXT = 2;
// C0/C1 control characters except tab and newline; removed before validation.
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;

/**
 * Normalises a visitor phone number to +<digits>. Accepts a 10-digit Indian mobile,
 * or 10–15 digits with a country code. Returns '' when invalid.
 */
export function normalisePhone(raw) {
  const value = String(raw ?? '').trim();
  if (!/^\+?[\d ().-]+$/.test(value)) return '';
  const digits = value.replace(/\D/g, '');
  if (!value.startsWith('+') && /^0?[6-9]\d{9}$/.test(digits)) return `+91${digits.slice(-10)}`;
  if (/^91[6-9]\d{9}$/.test(digits)) return `+${digits}`;
  if (value.startsWith('+') && !digits.startsWith('91') && /^[1-9]\d{9,14}$/.test(digits)) return `+${digits}`;
  return '';
}

/** The enquiry as plain text: used for the WhatsApp message and the email body. */
export function enquiryText(fields, sourcePage) {
  const details = fields.message?.trim();
  return [
    'Hello JSS Elite Group India, I would like to enquire about a service.',
    `Name: ${fields.name.trim()}`,
    `Phone: ${normalisePhone(fields.phone)}`,
    `Service: ${fields.service}`,
    `Location: ${fields.location.trim()}`,
    ...(details ? [`Message: ${details}`] : []),
    `Source page: ${sourcePage}`,
  ].join('\n');
}

const singleLine = value => String(value ?? '').replace(CONTROL, '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
const multiLine = value => String(value ?? '').replace(CONTROL, '').replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

/**
 * Validates untrusted enquiry input (from the network). Returns cleaned values or field errors.
 * @param {unknown} input
 */
export function validateEnquiry(input) {
  const data = input && typeof input === 'object' ? input : {};
  const name = singleLine(data.name);
  const phone = normalisePhone(singleLine(data.phone).slice(0, LIMITS.phone + 1));
  const service = singleLine(data.service);
  const location = singleLine(data.location);
  const message = multiLine(data.message);
  const errors = {};
  if (name.length < MIN_TEXT || name.length > LIMITS.name) errors.name = 'Enter a name between 2 and 80 characters.';
  if (!phone) errors.phone = 'Enter a valid phone number.';
  if (service.length < MIN_TEXT || service.length > LIMITS.service) errors.service = 'Select a service.';
  if (location.length < MIN_TEXT || location.length > LIMITS.location) errors.location = 'Enter a location between 2 and 120 characters.';
  if (message.length > LIMITS.message) errors.message = 'Keep your requirement to 500 characters or fewer.';
  if (data.consent !== true) errors.consent = 'Please confirm the privacy acknowledgement.';
  return Object.keys(errors).length
    ? { ok: false, errors }
    : { ok: true, value: { name, phone, service, location, message } };
}
