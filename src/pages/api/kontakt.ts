import type { APIRoute } from 'astro';
import nodemailer from 'nodemailer';

// Formularz kontaktowy → e-mail przez SMTP (te same zmienne EMAIL_SMTP_* co dla linków logowania EmDash).
const env = (k: string) => process.env[k]?.trim() || '';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const POST: APIRoute = async ({ request, redirect }) => {
  const json = request.headers.get('accept')?.includes('application/json');
  const reply = (status: number, error?: string) =>
    json
      ? new Response(JSON.stringify(error ? { error } : { ok: true }), { status, headers: { 'Content-Type': 'application/json' } })
      : redirect(error ? '/?blad=1#kontakt' : '/?wyslano=1#kontakt', 303);

  const form = await request.formData().catch(() => null);
  if (!form) return reply(400, 'Nieprawidłowe dane formularza.');
  const get = (k: string) => String(form.get(k) ?? '').trim();

  if (get('website')) return reply(200); // honeypot – bot
  const name = get('name').slice(0, 120);
  const email = get('email').slice(0, 200);
  const message = get('message').slice(0, 5000);
  if (!name || !EMAIL_RE.test(email) || message.length < 10) return reply(422, 'Uzupełnij imię, poprawny e-mail i wiadomość (min. 10 znaków).');
  if (get('consent') !== 'tak') return reply(422, 'Zaznacz zgodę na przetwarzanie danych.');

  const host = env('EMAIL_SMTP_HOST');
  const to = env('CONTACT_TO');
  if (!host || !to) {
    console.error('[kontakt] brak EMAIL_SMTP_HOST lub CONTACT_TO w .env');
    return reply(500, 'Formularz jest chwilowo niedostępny. Napisz bezpośrednio na e-mail.');
  }

  const port = Number(env('EMAIL_SMTP_PORT') || 465);
  const transport = nodemailer.createTransport({
    host,
    port,
    secure: env('EMAIL_SMTP_SECURE') ? env('EMAIL_SMTP_SECURE') === 'tls' : port === 465,
    auth: { user: env('EMAIL_SMTP_USER'), pass: env('EMAIL_SMTP_PASS') },
  });

  try {
    await transport.sendMail({
      from: env('EMAIL_SMTP_FROM') || env('EMAIL_SMTP_USER'),
      to,
      replyTo: email,
      subject: `Zapytanie ze strony: ${name}`,
      text: `Imię i nazwisko: ${name}\nE-mail: ${email}\nZgoda RODO: tak (${new Date().toISOString()})\n\n${message}`,
    });
  } catch (err) {
    console.error('[kontakt] błąd SMTP', err);
    return reply(502, 'Nie udało się wysłać wiadomości. Spróbuj ponownie lub napisz na e-mail.');
  }
  return reply(200);
};
