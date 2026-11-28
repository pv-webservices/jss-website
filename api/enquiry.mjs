// Vercel Function: POST /api/enquiry
// Emails a website enquiry to the business mailbox through Zoho Mail SMTP.
// Configure these in Vercel → Project → Settings → Environment Variables (never in Git):
//   SMTP_HOST      smtp.zoho.in (India data centre) — smtp.zoho.com / smtp.zoho.eu for other regions
//   SMTP_PORT      465
//   SMTP_USER      info@jsseliteservices.com
//   SMTP_PASS      Zoho app-specific password for that mailbox
//   ENQUIRY_TO     optional; defaults to SMTP_USER
import nodemailer from 'nodemailer';
import { createEnquiryHandler } from './_lib/enquiry-handler.mjs';

const CANONICAL_ORIGIN = 'https://jsseliteservices.com';
const env = () => ({
  host: process.env.SMTP_HOST?.trim(),
  port: Number(process.env.SMTP_PORT || 465),
  user: process.env.SMTP_USER?.trim(),
  pass: process.env.SMTP_PASS,
  to: process.env.ENQUIRY_TO?.trim() || process.env.SMTP_USER?.trim(),
});

let transport;
let transportKey = '';
function getTransport(config) {
  const key = `${config.host}:${config.port}:${config.user}`;
  if (!transport || key !== transportKey) {
    transport = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.port === 465,
      requireTLS: config.port !== 465,
      auth: { user: config.user, pass: config.pass },
      connectionTimeout: 7000,
      greetingTimeout: 7000,
      socketTimeout: 9000,
      disableFileAccess: true,
      disableUrlAccess: true,
    });
    transportKey = key;
  }
  return transport;
}

export const POST = createEnquiryHandler({
  canonicalOrigin: CANONICAL_ORIGIN,
  isConfigured: () => { const c = env(); return Boolean(c.host && c.user && c.pass && c.to && Number.isInteger(c.port)); },
  send: async mail => {
    const config = env();
    await getTransport(config).sendMail({
      from: { name: 'JSS Website Enquiry', address: config.user },
      to: config.to,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
    });
  },
});
