/**
 * Values in the data files that still contain these markers are treated as "not set yet".
 * The UI then renders them as inactive (never as a fake working link).
 */
const PLACEHOLDER_MARKERS = ['your-', 'your.', 'example.com', 'YOUR_'];

export function isPlaceholder(value?: string | null): boolean {
  if (!value) return true;
  return PLACEHOLDER_MARKERS.some((m) => value.includes(m));
}

export const mailto = (email: string, subject?: string, body?: string) => {
  const q = new URLSearchParams();
  if (subject) q.set('subject', subject);
  if (body) q.set('body', body);
  const s = q.toString().replace(/\+/g, '%20');
  return `mailto:${email}${s ? `?${s}` : ''}`;
};

export const isExternal = (href: string) => /^https?:\/\//i.test(href);
