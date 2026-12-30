import type { APIRoute } from 'astro';
import { z } from 'astro:content';
import { mailReady, sendLead } from '@/lib/mail';
import { intents, residenceOptions, type Intent } from '@/lib/site';

export const prerender = false;

const Lead = z.object({
  intent: z.enum(Object.keys(intents) as [Intent, ...Intent[]]),
  name: z.string().trim().min(2, 'Enter your full name.').max(120).transform((v) => v.replace(/\s+/g, ' ')),
  email: z.string().trim().email('Enter a valid email address.').max(200),
  phone: z.string().trim().regex(/^[+0-9][0-9 ()-]{6,39}$/, 'Enter a phone number with its country code.'),
  residence: z.enum(residenceOptions as [string, ...string[]]),
  message: z.string().trim().max(2000).default(''),
  page: z.string().max(200).default(''),
  consent: z.literal('yes', { errorMap: () => ({ message: 'Tick the box so that we may contact you.' }) }),
});

export const POST: APIRoute = async ({ request, redirect }) => {
  const wantsJson = request.headers.get('accept')?.includes('application/json');
  const done = () => (wantsJson ? Response.json({ ok: true }) : redirect('/thank-you', 303));
  const fail = (status: number, error: string) =>
    wantsJson ? Response.json({ error }, { status }) : new Response(`${error} Use your browser’s back button to return to the form.`, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

  let fields: Record<string, FormDataEntryValue>;
  try {
    fields = Object.fromEntries(await request.formData());
  } catch {
    return fail(400, 'The form could not be read.');
  }
  if (fields.website) return done(); // honeypot: answer bots as if it worked

  const parsed = Lead.safeParse(fields);
  if (!parsed.success) return fail(422, parsed.error.issues[0].message);

  const { consent: _consent, ...lead } = parsed.data;

  if (!mailReady) {
    if (import.meta.env.DEV) {
      console.info('[enquiry] SMTP is not set up. Development only:', lead);
      return done();
    }
    console.error('[enquiry] SMTP_HOST, SMTP_USER or SMTP_PASS is not set; an enquiry was refused.');
    return fail(503, 'Your enquiry was not sent because our enquiry service is unavailable. Please try again later.');
  }
  try {
    await sendLead({ ...lead, request: intents[lead.intent] });
  } catch (err) {
    console.error('[enquiry] delivery failed:', err instanceof Error ? err.message : err);
    return fail(502, 'Your enquiry was not sent. Please try again in a few minutes.');
  }
  return done();
};
