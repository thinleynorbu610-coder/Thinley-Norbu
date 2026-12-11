import { ArrowUp, Mail } from 'lucide-react';
import { github } from '@/data/github';
import { navItems } from '@/data/navigation';
import { profile } from '@/data/profile';
import { cn } from '@/utils/cn';
import { isPlaceholder, mailto } from '@/utils/links';
import { scrollToSection } from '@/utils/scroll';
import { FacebookIcon, GithubIcon, LinkedinIcon, WhatsappIcon } from './icons';

function NameLetters({ text }: { text: string }) {
  return (
    <span className="inline-block whitespace-nowrap">
      {text.split('').map((ch, i) => (
        <span key={i} className="footer-letter inline-block">
          {ch}
        </span>
      ))}
    </span>
  );
}

export default function Footer() {
  const socials = [
    { label: 'GitHub', Icon: GithubIcon, href: isPlaceholder(github.username) ? undefined : `https://github.com/${github.username}` },
    { label: 'LinkedIn', Icon: LinkedinIcon, href: isPlaceholder(profile.contact.linkedin) ? undefined : profile.contact.linkedin },
    { label: 'WhatsApp', Icon: WhatsappIcon, href: `https://wa.me/${profile.contact.whatsapp}` },
    { label: 'Facebook', Icon: FacebookIcon, href: profile.contact.facebook },
    { label: 'Email', Icon: Mail, href: isPlaceholder(profile.contact.email) ? undefined : mailto(profile.contact.email) },
  ];

  return (
    <footer className="section-pad overflow-hidden bg-paper pb-8 text-ink transition-colors duration-300">
      <div className="container-wide border-t border-line pt-10">
        {/* Hover (or touch) the name: the whole word turns orange, the letter under the cursor glows brighter
            and lifts, and everything fades back slowly when the cursor leaves. */}
        <p
          aria-hidden="true"
          className="footer-name display group/name cursor-default select-none text-[clamp(4.5rem,19vw,19rem)] leading-[0.84] text-ink/[0.07] sm:whitespace-nowrap sm:text-[clamp(4rem,14.6vw,17rem)]"
        >
          <NameLetters text={profile.firstName} />
          <br className="sm:hidden" /> <NameLetters text={profile.lastName} />
        </p>

        <div className="mt-8 grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-xl font-semibold tracking-[-0.01em]">{profile.name}</p>
            <p className="mt-1 text-ink-2">{profile.role}</p>
            <p className="mt-1 text-ink-2">
              {profile.college.name} ({profile.college.short}), {profile.college.country}
            </p>
          </div>

          <nav aria-label="Footer" className="md:col-span-4">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 font-mono text-xs uppercase tracking-[0.14em] text-ink/70">
              {navItems.map((n) => (
                <li key={n.id}>
                  <a
                    href={`#${n.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(n.id);
                    }}
                    className="inline-block py-1 transition-colors hover:text-accent"
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-start gap-3 md:col-span-3 md:justify-end">
            {socials.map(({ label, Icon, href }) =>
              href ? (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  {...(/^https?:/i.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="grid h-11 w-11 place-items-center rounded-full ring-1 ring-ink/20 transition-colors hover:bg-accent hover:ring-accent"
                >
                  <Icon size={19} />
                </a>
              ) : (
                <span
                  key={label}
                  role="img"
                  aria-label={`${label} (not set yet)`}
                  title={`${label}: not set yet`}
                  className={cn('grid h-11 w-11 cursor-not-allowed place-items-center rounded-full text-mute ring-1 ring-ink/10')}
                >
                  <Icon size={19} />
                </span>
              ),
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col-reverse items-start justify-between gap-6 border-t border-line pt-6 sm:flex-row sm:items-center">
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-mute">
            © {new Date().getFullYear()} {profile.name}. All rights reserved.
          </p>
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-paper px-5 font-mono text-xs uppercase tracking-[0.14em] text-ink transition-colors hover:bg-accent hover:text-white"
          >
            Back to top <ArrowUp size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
