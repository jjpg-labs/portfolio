import { Resend } from 'resend';
import { NextResponse } from 'next/server';
import { rateLimitKey, resolveClientIp } from './client-ip';
import {
  bestEffortRateLimit,
  checkOrigin,
  isHoneypotTripped,
  validateContactPayload,
} from './guard';

// Where contact-form submissions land. Server-only (no NEXT_PUBLIC prefix): this
// is a delivery target, not something the browser needs. Defaults to the same
// address the site publicly announces (Footer mailto + JSON-LD) so leads never
// diverge from what a visitor sees.
const TO_EMAIL = process.env.CONTACT_TO_EMAIL ?? 'jose@jjpg.dev';
const FROM_EMAIL = process.env.CONTACT_FROM_EMAIL ?? 'onboarding@resend.dev';

// Cap the raw body before parsing. The largest legit payload is ~2.5KB
// (message up to 2000 chars + the other fields); 10KB leaves generous room.
const MAX_BODY_BYTES = 10_000;

function allowedOrigins(): string[] {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://jjpg.dev';
  return [site, 'http://localhost:3041', 'http://127.0.0.1:3041'];
}

export async function POST(req: Request) {
  // Layer 1 — body size cap, checked before we parse anything.
  const contentLength = Number(req.headers.get('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { success: false, error: 'Cuerpo demasiado grande' },
      { status: 413 },
    );
  }

  // Layer 2 — origin/referer check. Same-origin (candidate host === request
  // Host) always passes, so the form's own POST works from apex/www/Vercel
  // previews; the allowlist is a fallback for deliberate cross-origin origins.
  if (
    !checkOrigin(
      req.headers.get('origin'),
      req.headers.get('referer'),
      allowedOrigins(),
      req.headers.get('host'),
    )
  ) {
    return NextResponse.json(
      { success: false, error: 'Origen no permitido' },
      { status: 403 },
    );
  }

  // Layer 3 — best-effort per-IP rate limit (see guard.ts). Behind Cloudflare
  // the key is CF-Connecting-IP; the log says where the key came from, never
  // the IP itself. IPv6 is keyed by its /64 (see rateLimitKey).
  const { ip, source } = resolveClientIp(req.headers);
  console.info('[contact] rate-limit key source:', source);
  if (!bestEffortRateLimit(rateLimitKey(ip))) {
    return NextResponse.json(
      { success: false, error: 'Demasiadas solicitudes' },
      { status: 429 },
    );
  }

  // Parse the body (guard against malformed JSON).
  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Cuerpo inválido' },
      { status: 400 },
    );
  }

  // Layer 4 — honeypot. If the hidden `company` field is filled, treat as a bot:
  // reply 200 as if it worked but send nothing, so we never reveal the trap.
  if (isHoneypotTripped(payload)) {
    return NextResponse.json({ success: true, message: 'Mensaje enviado' });
  }

  // Layer 5 — strict validation aligned with the client form.
  const result = validateContactPayload(payload);
  if (!result.ok) {
    return NextResponse.json(
      { success: false, error: result.error },
      { status: 400 },
    );
  }
  const { name, email, subject, message } = result.data;

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    // Never crash at module load: only fail here, and only if the form is used
    // without the email service configured. Resend stays instantiated lazily.
    return NextResponse.json(
      { success: false, error: 'Servicio de email no configurado' },
      { status: 503 },
    );
  }

  try {
    const resend = new Resend(apiKey);
    // The SDK does not throw on API errors (e.g. 403 for an unverified sender):
    // it resolves with `error` set. Without this check the visitor sees
    // "Mensaje enviado" while the message is dropped.
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: TO_EMAIL,
      replyTo: email,
      subject: `[Portfolio] ${subject}`,
      text: `De: ${name} <${email}>\n\n${message}`,
    });
    if (error) throw error;
  } catch (err) {
    console.error('[contact] Resend send failed:', err);
    return NextResponse.json(
      { success: false, error: 'No se pudo enviar el mensaje' },
      { status: 502 },
    );
  }

  return NextResponse.json({ success: true, message: 'Mensaje enviado' });
}
