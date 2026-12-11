import { useId, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, CircleAlert, LoaderCircle, Mail, Send } from 'lucide-react';
import { github } from '@/data/github';
import { profile } from '@/data/profile';
import { cn } from '@/utils/cn';
import { isPlaceholder, mailto } from '@/utils/links';
import { LIMITS, validateContact, type ContactErrors, type ContactValues } from '@/utils/validators';
import { FacebookIcon, GithubIcon, LinkedinIcon, WhatsappIcon } from './icons';
import { Reveal, SectionHeading } from './Reveal';

const ENDPOINT = (import.meta.env.VITE_CONTACT_ENDPOINT ?? '').trim();
const EMAIL_OK = !isPlaceholder(profile.contact.email);

/**
 *  api         – a backend / form service is configured (VITE_CONTACT_ENDPOINT): the message is POSTed to it
 *  mailto      – no backend, but a real email address is set: the form opens the visitor's mail app (honest fallback)
 *  unavailable – nothing is configured: the form says so instead of pretending to send
 */
type Mode = 'api' | 'mailto' | 'unavailable';
const MODE: Mode = ENDPOINT ? 'api' : EMAIL_OK ? 'mailto' : 'unavailable';

type Phase =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'success'; via: 'api' | 'mailto' }
  | { kind: 'error'; message: string };

const EMPTY: ContactValues = { name: '', email: '', message: '' };

export default function Contact() {
  const [values, setValues] = useState<ContactValues>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactValues, boolean>>>({});
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' });
  const honeypot = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const uid = useId();

  const set = (k: keyof ContactValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...values, [k]: e.target.value };
    setValues(next);
    if (touched[k] || errors[k]) setErrors((prev) => ({ ...prev, [k]: validateContact(next)[k] }));
  };
  const blur = (k: keyof ContactValues) => () => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors((prev) => ({ ...prev, [k]: validateContact(values)[k] }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (phase.kind === 'sending') return;

    const found = validateContact(values);
    setErrors(found);
    setTouched({ name: true, email: true, message: true });
    const first = (['name', 'email', 'message'] as const).find((k) => found[k]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    // Bots fill hidden fields; humans never see this one. Pretend nothing happened.
    if (honeypot.current?.value) {
      setPhase({ kind: 'success', via: 'api' });
      return;
    }

    const clean = { name: values.name.trim(), email: values.email.trim(), message: values.message.trim() };

    if (MODE === 'mailto') {
      const body = `${clean.message}\n\n— ${clean.name} (${clean.email})`;
      window.location.href = mailto(profile.contact.email, `Portfolio message from ${clean.name}`, body);
      setPhase({ kind: 'success', via: 'mailto' });
      return;
    }
    if (MODE === 'unavailable') return;

    setPhase({ kind: 'sending' });
    const ctrl = new AbortController();
    const timeout = window.setTimeout(() => ctrl.abort(), 15_000);
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...clean, website: '' }),
        signal: ctrl.signal,
      });
      if (res.ok) {
        setPhase({ kind: 'success', via: 'api' });
        setValues(EMPTY);
        setTouched({});
        return;
      }
      let detail = '';
      try {
        const data = (await res.json()) as { error?: string; message?: string; errors?: Record<string, string> };
        detail = data.error ?? data.message ?? '';
        if (data.errors) setErrors(data.errors as ContactErrors);
      } catch {
        /* non-JSON error body */
      }
      const generic =
        res.status === 429
          ? 'Too many messages in a short time — please wait a few minutes and try again.'
          : res.status === 503
            ? 'The contact service is not set up on the server yet.'
            : 'The message could not be sent.';
      setPhase({ kind: 'error', message: detail && res.status < 500 ? detail : generic });
    } catch (err) {
      setPhase({
        kind: 'error',
        message: (err as Error).name === 'AbortError' ? 'The request timed out. Please try again.' : 'Network error — check your connection and try again.',
      });
    } finally {
      window.clearTimeout(timeout);
    }
  }

  const sending = phase.kind === 'sending';
  const fieldId = (k: string) => `${uid}-${k}`;

  return (
    <section id="contact" aria-labelledby="contact-title" className="section-pad bg-paper pb-[clamp(4rem,8vw,7rem)] pt-[clamp(5rem,12vw,11rem)] text-ink transition-colors duration-300">
      <div className="container-wide grid gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <SectionHeading
            id="contact-title"
            index="06"
            eyebrow="Contact"
            tone="light"
            title={
              <>
                Let’s build
                <br />
                <span className="serif-italic normal-case text-accent">something.</span>
              </>
            }
            intro="Open to internships, collaborations and conversations about the web. Write me a few lines — I read everything."
          />

          <Reveal delay={0.1} x={-120} y={20} className="mt-12 max-w-md">
            <ul className="border-t border-line">
              <ContactRow Icon={Mail} label="Email" value={profile.contact.email} href={EMAIL_OK ? mailto(profile.contact.email) : undefined} />
              <ContactRow
                Icon={GithubIcon}
                label="GitHub"
                value={isPlaceholder(github.username) ? '' : `@${github.username}`}
                href={isPlaceholder(github.username) ? undefined : `https://github.com/${github.username}`}
              />
              <ContactRow
                Icon={LinkedinIcon}
                label="LinkedIn"
                value={isPlaceholder(profile.contact.linkedin) ? '' : 'View profile'}
                href={isPlaceholder(profile.contact.linkedin) ? undefined : profile.contact.linkedin}
              />
              <ContactRow Icon={WhatsappIcon} label="WhatsApp" value="+975 17979616" href={`https://wa.me/${profile.contact.whatsapp}`} />
              <ContactRow Icon={FacebookIcon} label="Facebook" value="driming.norbu" href={profile.contact.facebook} />
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.12} x={160} y={30} rotate={3} className="lg:col-span-6">
          <form
            ref={formRef}
            onSubmit={onSubmit}
            noValidate
            className="rounded-[2rem] bg-paper-2 p-6 text-ink shadow-[0_40px_90px_-40px_rgba(0,0,0,0.22)] ring-1 ring-ink/10 sm:p-9"
            aria-describedby={`${uid}-status`}
          >
            <h3 className="display text-4xl">Send a message</h3>

            {/* honeypot — hidden from people and assistive tech */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Leave this empty
                <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <div className="mt-8 grid gap-6">
              <Field id={fieldId('name')} label="Name" error={errors.name} counter={`${values.name.length}/${LIMITS.name}`}>
                <input
                  id={fieldId('name')}
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={LIMITS.name + 20}
                  value={values.name}
                  onChange={set('name')}
                  onBlur={blur('name')}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? `${fieldId('name')}-err` : undefined}
                  disabled={sending}
                  className={inputCls(!!errors.name)}
                  placeholder="Your name"
                />
              </Field>
              <Field id={fieldId('email')} label="Email" error={errors.email}>
                <input
                  id={fieldId('email')}
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={set('email')}
                  onBlur={blur('email')}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? `${fieldId('email')}-err` : undefined}
                  disabled={sending}
                  className={inputCls(!!errors.email)}
                  placeholder="you@example.com"
                />
              </Field>
              <Field id={fieldId('message')} label="Message" error={errors.message} counter={`${values.message.length}/${LIMITS.message}`}>
                <textarea
                  id={fieldId('message')}
                  name="message"
                  rows={6}
                  value={values.message}
                  onChange={set('message')}
                  onBlur={blur('message')}
                  aria-invalid={!!errors.message}
                  aria-describedby={errors.message ? `${fieldId('message')}-err` : undefined}
                  disabled={sending}
                  className={cn(inputCls(!!errors.message), 'resize-y')}
                  placeholder="What would you like to talk about?"
                />
              </Field>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={sending || MODE === 'unavailable'}
                className="inline-flex h-14 items-center gap-3 rounded-full bg-ink px-8 font-mono text-xs uppercase tracking-[0.16em] text-paper transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:bg-ink/35"
              >
                {sending ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> Sending…
                  </>
                ) : (
                  <>
                    {MODE === 'mailto' ? 'Open in email app' : 'Send message'} <Send size={16} aria-hidden="true" />
                  </>
                )}
              </button>
              {MODE === 'mailto' && <p className="max-w-[16rem] text-xs leading-snug text-mute">Opens your email app with this message filled in — nothing is sent from this page.</p>}
            </div>

            <div id={`${uid}-status`} aria-live="polite" className="mt-6 min-h-6">
              <AnimatePresence mode="wait">
                {MODE === 'unavailable' && phase.kind === 'idle' && (
                  <Status key="na" tone="warn" Icon={CircleAlert}>
                    The contact form is not connected yet, so it can’t send messages. Please check back soon.
                  </Status>
                )}
                {phase.kind === 'success' && (
                  <Status key="ok" tone="ok" Icon={Check}>
                    {phase.via === 'mailto'
                      ? 'Your email app should now be open with the message ready — press send there to deliver it.'
                      : 'Thank you — your message has been sent. I’ll get back to you soon.'}
                  </Status>
                )}
                {phase.kind === 'error' && (
                  <Status key="err" tone="error" Icon={CircleAlert}>
                    {phase.message}
                  </Status>
                )}
              </AnimatePresence>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

const inputCls = (invalid: boolean) =>
  cn(
    'w-full rounded-2xl border bg-paper-2 px-4 py-3.5 text-[1rem] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-ink/35 disabled:opacity-60',
    invalid ? 'border-red-600/70 focus:border-red-600 focus:shadow-[0_0_0_4px_rgba(220,38,38,0.12)]' : 'border-ink/15 focus:border-ink focus:shadow-[0_0_0_4px_rgba(232,100,30,0.2)]',
  );

function Field({ id, label, error, counter, children }: { id: string; label: string; error?: string; counter?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <label htmlFor={id} className="eyebrow text-ink">
          {label}
        </label>
        {counter && <span className="font-mono text-[0.65rem] text-mute">{counter}</span>}
      </div>
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

function Status({ tone, Icon, children }: { tone: 'ok' | 'error' | 'warn'; Icon: typeof Check; children: React.ReactNode }) {
  return (
    <motion.p
      role={tone === 'error' ? 'alert' : 'status'}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className={cn(
        'flex items-start gap-3 rounded-2xl px-4 py-3 text-sm leading-snug',
        tone === 'ok' && 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-600/25',
        tone === 'error' && 'bg-red-50 text-red-900 ring-1 ring-red-600/25',
        tone === 'warn' && 'bg-amber-50 text-amber-900 ring-1 ring-amber-600/25',
      )}
    >
      <Icon size={18} className="mt-px shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </motion.p>
  );
}

function ContactRow({ Icon, label, value, href }: { Icon: React.ComponentType<{ size?: number }>; label: string; value: string; href?: string }) {
  const inner = (
    <>
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink/5 ring-1 ring-ink/15 transition-colors group-hover/row:bg-accent group-hover/row:ring-accent">
        <Icon size={19} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="eyebrow block">{label}</span>
        <span className={cn('mt-0.5 block truncate text-lg', href ? 'text-ink' : 'text-mute')}>{href ? value : 'Not set yet'}</span>
      </span>
      {href && <ArrowUpRight size={20} className="shrink-0 text-mute transition-transform group-hover/row:-translate-y-0.5 group-hover/row:translate-x-0.5 group-hover/row:text-accent" aria-hidden="true" />}
    </>
  );
  const cls = 'group/row flex items-center gap-4 border-b border-line py-4';
  return (
    <li>
      {href ? (
        <a
          href={href}
          className={cls}
          {...(/^https?:/i.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {inner}
          <span className="sr-only-text">{/^https?:/i.test(href) ? ' (opens in a new tab)' : ''}</span>
        </a>
      ) : (
        <div className={cn(cls, 'cursor-default')} aria-disabled="true">
          {inner}
        </div>
      )}
    </li>
  );
}
