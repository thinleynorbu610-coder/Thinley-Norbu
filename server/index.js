/**
 * Contact-form API for the portfolio.
 *
 *   POST /api/contact   { name, email, message, website? }  →  { ok: true }
 *   GET  /api/health    →  { ok: true, mail: "configured" | "not-configured" }
 *
 * The visitor's message is validated, rate-limited and e-mailed to CONTACT_TO over SMTP.
 * All secrets come from environment variables (server/.env) — nothing secret is ever sent to the browser.
 * If SMTP is not configured the endpoint answers 503 instead of pretending to deliver the message.
 */
import 'dotenv/config';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import rateLimit from 'express-rate-limit';
import nodemailer from 'nodemailer';

const here = dirname(fileURLToPath(import.meta.url));
const env = process.env;

const LIMITS = { name: 80, email: 120, message: 2000, minMessage: 10 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Same rules as src/utils/validators.ts — the server never trusts the browser. */
export function validate(body) {
  const errors = {};
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!name) errors.name = 'Please tell me your name.';
  else if (name.length > LIMITS.name) errors.name = `Keep it under ${LIMITS.name} characters.`;
  if (!email) errors.email = 'I need an email address to reply to.';
  else if (!EMAIL_RE.test(email) || email.length > LIMITS.email) errors.email = 'That email address does not look right.';
  if (!message) errors.message = 'Write a short message first.';
  else if (message.length < LIMITS.minMessage) errors.message = `A little more detail, please (min ${LIMITS.minMessage} characters).`;
  else if (message.length > LIMITS.message) errors.message = `Keep it under ${LIMITS.message} characters.`;
  return { errors, values: { name, email, message } };
}

const mailConfigured = () => Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS && env.CONTACT_TO) && !/example\.com|your-app-password/i.test(`${env.CONTACT_TO}${env.SMTP_PASS}`);

let transporter;
function getTransporter() {
  transporter ??= nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT || 465),
    secure: String(env.SMTP_SECURE ?? 'true') === 'true',
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
  return transporter;
}

const oneLine = (s) => s.replace(/[\r\n]+/g, ' ').trim();

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  if (Number(env.TRUST_PROXY)) app.set('trust proxy', Number(env.TRUST_PROXY));

  // CORS: only the configured website origin(s) may call the API from a browser.
  const allowed = (env.ALLOWED_ORIGIN ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && allowed.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
    }
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  app.use(express.json({ limit: '10kb' }));

  app.get('/api/health', (_req, res) => res.json({ ok: true, mail: mailConfigured() ? 'configured' : 'not-configured' }));

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (_req, res) => res.status(429).json({ error: 'Too many messages in a short time — please wait a few minutes and try again.' }),
  });

  app.post('/api/contact', limiter, async (req, res) => {
    // Honeypot: real visitors never fill the hidden "website" field. Answer "ok" and do nothing.
    if (typeof req.body?.website === 'string' && req.body.website.trim()) return res.json({ ok: true });

    const { errors, values } = validate(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Please check the highlighted fields.', errors });

    if (!mailConfigured()) {
      console.warn('[contact] SMTP is not configured — message NOT delivered. Fill in server/.env (see .env.example).');
      return res.status(503).json({ error: 'The contact service is not set up on the server yet.' });
    }

    try {
      await getTransporter().sendMail({
        from: env.CONTACT_FROM || env.SMTP_USER,
        to: env.CONTACT_TO,
        replyTo: { name: oneLine(values.name), address: values.email },
        subject: `Portfolio message from ${oneLine(values.name)}`.slice(0, 120),
        text: `${values.message}\n\n—\nFrom: ${oneLine(values.name)} <${values.email}>\nSent via the portfolio contact form`,
      });
      return res.json({ ok: true });
    } catch (err) {
      console.error('[contact] sending failed:', err?.message ?? err);
      return res.status(502).json({ error: 'The message could not be delivered. Please try again later.' });
    }
  });

  // Optional single-host deployment: serve the built site too.
  const dist = join(here, '..', 'dist');
  if (String(env.SERVE_STATIC) === 'true' && existsSync(dist)) {
    app.use(express.static(dist, { maxAge: '1h', index: 'index.html' }));
    app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(join(dist, 'index.html')));
  }

  // JSON error handler (malformed JSON, payload too large …)
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    const status = err.status && err.status < 500 ? err.status : 500;
    res.status(status).json({ error: status === 413 ? 'Message too large.' : status === 400 ? 'Malformed request.' : 'Something went wrong.' });
  });

  return app;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(env.PORT || 8787);
  createApp().listen(port, () => {
    console.log(`Contact API listening on http://localhost:${port}  (mail: ${mailConfigured() ? 'configured' : 'NOT configured → /api/contact answers 503'})`);
  });
}
