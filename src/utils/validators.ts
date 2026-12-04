export interface ContactValues {
  name: string;
  email: string;
  message: string;
}
export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const LIMITS = { name: 80, email: 120, message: 2000, minMessage: 10 } as const;

export function validateContact(v: ContactValues): ContactErrors {
  const e: ContactErrors = {};
  const name = v.name.trim();
  const email = v.email.trim();
  const message = v.message.trim();
  if (!name) e.name = 'Please tell me your name.';
  else if (name.length > LIMITS.name) e.name = `Keep it under ${LIMITS.name} characters.`;
  if (!email) e.email = 'I need an email address to reply to.';
  else if (!EMAIL_RE.test(email) || email.length > LIMITS.email) e.email = 'That email address does not look right.';
  if (!message) e.message = 'Write a short message first.';
  else if (message.length < LIMITS.minMessage) e.message = `A little more detail, please (min ${LIMITS.minMessage} characters).`;
  else if (message.length > LIMITS.message) e.message = `Keep it under ${LIMITS.message} characters.`;
  return e;
}
