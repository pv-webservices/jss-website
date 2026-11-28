// Contact configuration and pure helpers for WhatsApp, click-to-call and email links.
// Only imports the dependency-free enquiry-core.mjs, so `npm test` can load it directly in Node.
export { normalisePhone, enquiryText } from './enquiry-core.mjs';
export type { EnquiryFields } from './enquiry-core.mjs';

/** Client-confirmed WhatsApp number (international digits only, no plus sign). Every wa.me link uses it. */
export const WHATSAPP_NUMBER = '919711161009';
/** Client-confirmed click-to-call number; intentionally differs from WhatsApp. Every tel: link uses it. */
export const CALL_NUMBER = '919911156199';
/** Business Gmail address, shown as contact information. */
export const EMAIL = 'jssdriversindia@gmail.com';
/** Business mailbox (Zoho). Shown as contact information and receives emailed form enquiries. */
export const INFO_EMAIL = 'info@jsseliteservices.com';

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
