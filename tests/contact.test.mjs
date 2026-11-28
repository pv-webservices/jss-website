import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  WHATSAPP_NUMBER, CALL_NUMBER, EMAIL, INFO_EMAIL, displayNumber, whatsappUrl, serviceMessage, DEFAULT_MESSAGE, normalisePhone, enquiryText,
} from '../src/data/contact.ts';

test('WhatsApp number is the client-confirmed number in international digits only', () => {
  assert.equal(WHATSAPP_NUMBER, '919711161009');
  assert.equal(CALL_NUMBER, '919911156199');
  assert.equal(EMAIL, 'jssdriversindia@gmail.com');
  assert.equal(INFO_EMAIL, 'info@jsseliteservices.com');
  assert.match(WHATSAPP_NUMBER, /^[1-9]\d{9,14}$/);
  assert.match(CALL_NUMBER, /^[1-9]\d{9,14}$/);
});

test('displayNumber formats Indian numbers for reading', () => {
  assert.equal(displayNumber('919911156199'), '+91 99111 56199');
});

test('whatsappUrl builds a wa.me link with an encoded message', () => {
  const url = new URL(whatsappUrl('Hello & welcome? 50% café 🚗\nLine 2'));
  assert.equal(url.origin + url.pathname, 'https://wa.me/919711161009');
  assert.equal(url.searchParams.get('text'), 'Hello & welcome? 50% café 🚗\nLine 2');
  assert.ok(!url.href.includes('+91'), 'no plus sign in the number');
});

test('whatsappUrl never throws on lone surrogates from pasted text', () => {
  assert.doesNotThrow(() => whatsappUrl('bad \uD800 text'));
  assert.equal(new URL(whatsappUrl('bad \uD800 text')).searchParams.get('text'), 'bad \uFFFD text');
});

test('serviceMessage names the service or falls back to a general enquiry', () => {
  assert.equal(serviceMessage('Valet Parking Services'), 'Hello JSS Elite Group India, I would like to enquire about Valet Parking Services. Please share more information.');
  assert.equal(serviceMessage(), DEFAULT_MESSAGE);
});

test('normalisePhone accepts 10-digit Indian mobiles and 10–15 digit international numbers', () => {
  assert.equal(normalisePhone('98100 12345'), '+919810012345');
  assert.equal(normalisePhone('098100-12345'), '+919810012345');
  assert.equal(normalisePhone('+91 (98100) 12345'), '+919810012345');
  assert.equal(normalisePhone('919810012345'), '+919810012345');
  assert.equal(normalisePhone('+44 7700 900000'), '+447700900000');
  assert.equal(normalisePhone(' +1 202 555 0143 '), '+12025550143');
});

test('normalisePhone rejects short, long, non-numeric and non-mobile input', () => {
  for (const bad of ['123', '+44 12345', '+1234567890123456', '12345abcde', '5810012345', '', '   ', '+91 5810012345']) {
    assert.equal(normalisePhone(bad), '', bad);
  }
});

test('enquiryText includes supplied fields, omits a blank message and keeps text literal', () => {
  const text = enquiryText({ name: ' Asha <b> ', phone: '9810012345', service: 'Monthly Driver', location: 'Noida', message: '  ' }, 'https://jsseliteservices.com/contact-us/');
  assert.equal(text, [
    'Hello JSS Elite Group India, I would like to enquire about a service.',
    'Name: Asha <b>', 'Phone: +919810012345', 'Service: Monthly Driver', 'Location: Noida',
    'Source page: https://jsseliteservices.com/contact-us/',
  ].join('\n'));
  assert.ok(!/email|@/i.test(text));
});
