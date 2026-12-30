import { LEAD_FROM, LEAD_TO, SMTP_HOST, SMTP_PASS, SMTP_PORT, SMTP_USER } from 'astro:env/server';
import nodemailer from 'nodemailer';
import { site } from './site';

export const mailReady = Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS);

// Port 465 is encrypted from the start. Any other port must upgrade, so the password never travels in the clear.
const transport = nodemailer.createTransport({
  host: SMTP_HOST, port: SMTP_PORT, secure: SMTP_PORT === 465, requireTLS: true,
  auth: { user: SMTP_USER, pass: SMTP_PASS },
  connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 15_000,
});

type Lead = { request: string; name: string; email: string; phone: string; residence: string; message: string; page: string };

/** Mails an enquiry to the team. Replying to it answers the person who wrote. */
export const sendLead = (l: Lead) =>
  transport.sendMail({
    from: { name: `${site.name} website`, address: LEAD_FROM || SMTP_USER! },
    to: LEAD_TO || site.email!,
    replyTo: { name: l.name, address: l.email },
    subject: `Enquiry from ${l.name}: ${l.residence}`,
    text: [
      l.request, '',
      `Name: ${l.name}`, `Email: ${l.email}`, `Phone: ${l.phone}`, `Residence: ${l.residence}`, '',
      l.message || '(No message)', '',
      `Sent from ${site.domain}${l.page}. The person agreed to be contacted about this enquiry.`,
    ].join('\n'),
  });
