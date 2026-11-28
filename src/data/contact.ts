// Contact configuration and pure helpers for WhatsApp and click-to-call links.
// Kept free of imports and import.meta so `npm test` can load it directly in Node.

/** Client-confirmed WhatsApp number (international digits only, no plus sign). */
export const WHATSAPP_NUMBER = '919911156199';
/** Client-confirmed click-to-call number (Nov 2026); intentionally differs from WhatsApp. */
export const CALL_NUMBER = '919711161009';

const BUSINESS_NUMBER = /^[1-9]\d{9,14}$/;
for (const number of [WHATSAPP_NUMBER, CALL_NUMBER]) {
  if (!BUSINESS_NUMBER.test(number)) throw new Error(`Contact number ${number} must be 10–15 international digits.`);
}

/** Formats 91XXXXXXXXXX as "+91 XXXXX XXXXX". */
export function displayNumber(number: string) {
  const local = number.slice(2);
  return number.startsWith('91') && local.length === 10 ? `+91 ${local.slice(0, 5)} ${local.slice(5)}` : `+${number}`;
}

/** Replaces lone surrogates so encodeURIComponent never throws on pasted text. */
function wellFormed(text: string) {
  return text.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '�');
}

export function whatsappUrl(message: string, number = WHATSAPP_NUMBER) {
  return `https://wa.me/${number}?text=${encodeURIComponent(wellFormed(message))}`;
}

export const DEFAULT_MESSAGE = 'Hello JSS Elite Group India, I would like to enquire about your services.';

export function serviceMessage(service?: string) {
  return service
    ? `Hello JSS Elite Group India, I would like to enquire about ${service}. Please share more information.`
    : DEFAULT_MESSAGE;
}

/**
 * Normalises a visitor phone number to +<digits>. Accepts a 10-digit Indian mobile,
 * or 10–15 digits with a country code. Returns '' when invalid.
 */
export function normalisePhone(raw: string) {
  const value = raw.trim();
  if (!/^\+?[\d ().-]+$/.test(value)) return '';
  const digits = value.replace(/\D/g, '');
  if (!value.startsWith('+') && /^0?[6-9]\d{9}$/.test(digits)) return `+91${digits.slice(-10)}`;
  if (/^91[6-9]\d{9}$/.test(digits)) return `+${digits}`;
  if (value.startsWith('+') && !digits.startsWith('91') && /^[1-9]\d{9,14}$/.test(digits)) return `+${digits}`;
  return '';
}

export interface EnquiryFields {
  name: string;
  phone: string;
  service: string;
  location: string;
  message?: string;
}

export function enquiryText(fields: EnquiryFields, sourcePage: string) {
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
