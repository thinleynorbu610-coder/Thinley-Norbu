import { useRef } from 'react';
import { ArrowDown, ArrowUpRight, Mail } from 'lucide-react';
import { github } from '@/data/github';
import { profile } from '@/data/profile';
import { useIsMobile, usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { gsap, useGSAP } from '@/lib/gsap';
import { introStore } from '@/utils/intro';
import { isPlaceholder, mailto } from '@/utils/links';
import { scrollToSection } from '@/utils/scroll';
import { FacebookIcon, GithubIcon, LinkedinIcon, WhatsappIcon } from './icons';
import PortraitImage from './PortraitImage';

/** The oversized word behind the portrait. */
const WORD = 'Full-Stack';
const GREETING = 'Kuzu Zangpo la!';

/**
 * Hero in two acts:
 *  1. on load only the portrait (cut-out, warm circle) and the oversized word are visible;
 *  2. a pinned, scrubbed scroll story then introduces me step by step — the word breaks apart, the portrait
 *     moves aside, "Kuzu Zangpo la!", my name letter by letter, then role, place, tagline and links one by one.
 * Because the story is scrubbed, scrolling back up plays every step in reverse.
 *
 * Two animation layers never touch the same element: the load intro animates the `*-in` inner elements,
 * the scroll story animates the outer ones.
 */
export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const mobile = useIsMobile();
  const reduced = usePrefersReducedMotion();
  const introStarted = introStore.use((s) => s.introStarted);

  // ── load intro: portrait and word only ─────────────────────────────────────
  useGSAP(
    () => {
      if (!introStarted || reduced) return;
      // waits until the hero is on screen: a seasonal screen (National Day) may open the page above it
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' }, paused: true });
      const io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          tl.play();
          io.disconnect();
        },
        { threshold: 0.3 },
      );
      if (sectionRef.current) io.observe(sectionRef.current);
      tl.from('.hero-letter-in', { yPercent: 115, duration: 1.2, stagger: (i) => (i % WORD.length) * 0.045 }, 0.15)
        .from('.hero-circle-in', { scale: 0.4, opacity: 0, duration: 1.4, ease: 'expo.out' }, 0.35)
        .from('.hero-photo-in', { yPercent: 22, opacity: 0, duration: 1.4 }, 0.55)
        .from('.hero-hint-in', { opacity: 0, y: 12, duration: 0.8 }, 1.3);
      return () => io.disconnect();
    },
    { scope: sectionRef, dependencies: [introStarted, reduced] },
  );

  // ── scroll story ────────────────────────────────────────────────────────────
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const letters = gsap.utils.toArray<HTMLElement>('.hero-letter');
      const mid = (WORD.length - 1) / 2;
      const vw = () => window.innerWidth;
      const vh = () => window.innerHeight;

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        paused: reduced,
        scrollTrigger: reduced
          ? undefined
          : {
              trigger: section,
              start: 'top top',
              end: () => `+=${Math.round(vh() * (mobile ? 2.8 : 3.4))}`,
              pin: true,
              scrub: 0.7,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
      });

      // act 1 → 2: the word breaks apart from its centre, the portrait steps aside
      tl.to('.hero-hint', { opacity: 0, y: 16, duration: 0.04 }, 0)
        .to(letters, { x: (i) => ((i % WORD.length) - mid) * (mobile ? 30 : 80), opacity: 0, duration: 0.12, stagger: (i) => Math.abs((i % WORD.length) - mid) * 0.006 }, 0.01)
        .to(
          '.hero-figure',
          mobile
            ? { y: () => -vh() * 0.33, scale: 0.5, duration: 0.16, ease: 'power1.inOut' }
            : { x: () => -vw() * 0.23, y: () => -vh() * 0.07, scale: 0.86, duration: 0.16, ease: 'power1.inOut' },
          0.08,
        )
        // the greeting writes itself in, letter by letter
        .fromTo('.hero-hi-ch', { opacity: 0, y: 30, rotate: -12 }, { opacity: 1, y: 0, rotate: 0, duration: 0.05, stagger: 0.007 }, 0.22)
        .fromTo('.hero-myname', { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.05 }, 0.33)
        // the name rises out of its line, one letter at a time
        .fromTo('.hero-name-ch', { yPercent: 115 }, { yPercent: 0, duration: 0.06, stagger: 0.008 }, 0.37)
        // details, one by one, each sliding in from the right
        .fromTo('.hero-step', { opacity: 0, x: 70 }, { opacity: 1, x: 0, duration: 0.06, stagger: 0.07 }, 0.52)
        // hold, then hand over to About
        .to(['.hero-figure', '.hero-copy'], { yPercent: -14, opacity: 0, duration: 0.1 }, 0.9)
        .fromTo('.hero-next', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.05 }, 0.95);

      // reduced motion: no pin, no scrub — show the finished introduction
      if (reduced) tl.progress(0.88);
    },
    { scope: sectionRef, dependencies: [reduced, mobile] },
  );

  const email = isPlaceholder(profile.contact.email) ? null : profile.contact.email;
  const socials = [
    { label: 'GitHub', Icon: GithubIcon, href: isPlaceholder(github.username) ? undefined : `https://github.com/${github.username}` },
    { label: 'LinkedIn', Icon: LinkedinIcon, href: isPlaceholder(profile.contact.linkedin) ? undefined : profile.contact.linkedin },
    { label: 'WhatsApp', Icon: WhatsappIcon, href: `https://wa.me/${profile.contact.whatsapp}` },
    { label: 'Facebook', Icon: FacebookIcon, href: profile.contact.facebook },
    { label: 'Email', Icon: Mail, href: email ? mailto(email) : undefined },
  ];

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="Introduction"
      className="hero-stage relative h-svh min-h-[600px] w-full overflow-hidden"
    >
      {/* act 1: the big word behind the portrait */}
      <BigWord className="text-ink" />

      <div className="hero-figure absolute inset-0">
        <div aria-hidden="true" className="hero-circle">
          <div className="hero-circle-in h-full w-full rounded-full bg-[radial-gradient(circle_at_32%_26%,#f6a468_0%,#e8641e_52%,#bf4b0e_100%)] shadow-[0_40px_90px_-40px_rgba(184,74,18,0.7)]" />
          <div className="absolute -inset-[5%] rounded-full border border-dashed border-ink/20" />
        </div>
        {/* portrait: clipped by the circle below, free above it */}
        <div className="hero-cutout">
          <div className="hero-photo-in absolute inset-0">
            <PortraitImage
              src={profile.photo}
              alt={`Portrait of ${profile.name}`}
              width={525}
              height={890}
              fetchPriority="high"
              draggable={false}
              className="portrait-photo portrait-photo-hero absolute bottom-0 left-[11%] w-[78%] select-none"
            />
          </div>
        </div>
      </div>

      {/* outline copy of the word in front of the portrait: letters hidden by the head stay readable */}
      <BigWord className="hero-word-outline pointer-events-none text-transparent" />

      {/* act 2: who I am, revealed step by step */}
      <div className="hero-copy pointer-events-none absolute z-10">
        <p aria-hidden="true" className="script text-[clamp(2.6rem,6vw,4.6rem)] leading-none text-accent">
          {GREETING.split('').map((ch, i) => (
            <span key={i} className="hero-hi-ch inline-block whitespace-pre">
              {ch}
            </span>
          ))}
        </p>
        <p className="hero-myname eyebrow mt-4">My name is</p>
        <h1 aria-label={`${profile.name} — ${profile.role}, ${profile.college.short}, ${profile.college.country}`} className="display mt-2 overflow-hidden pb-[0.04em] text-[clamp(3rem,7.4vw,7.4rem)] leading-[0.88] text-ink">
          {profile.name.toUpperCase().split(' ').map((word, wi) => (
            <span key={wi} className="mr-[0.22em] inline-block whitespace-nowrap last:mr-0" aria-hidden="true">
              {word.split('').map((ch, i) => (
                <span key={i} className="hero-name-ch inline-block">
                  {ch}
                </span>
              ))}
            </span>
          ))}
        </h1>

        <p className="hero-step mt-5 font-mono text-[0.78rem] uppercase tracking-[0.14em] text-ink">
          Computer Science student <span className="text-accent">·</span> AI &amp; Full-Stack Development
        </p>
        <p className="hero-step mt-2 flex items-center gap-2 text-sm text-mute">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          <span className="md:hidden">
            {profile.college.short}, {profile.college.country}
          </span>
          <span className="hidden md:inline">
            {profile.college.name} ({profile.college.short}), {profile.college.country}
          </span>
        </p>
        <p className="hero-step mt-2 flex items-center gap-2 text-sm text-mute">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          <span>
            Founder of <b className="font-semibold text-ink">NDesigns</b> · co-member of <b className="font-semibold text-ink">Nexora</b> &amp;{' '}
            <b className="font-semibold text-ink">Lop-Rig</b>
          </span>
        </p>
        <p className="hero-step hero-tagline mt-4 max-w-md font-serif text-[1.15rem] leading-snug text-ink-2 md:mt-5 md:text-[clamp(1.3rem,2vw,1.7rem)]">{profile.headline}</p>

        <div className="hero-step pointer-events-auto mt-5 flex md:mt-7 flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => scrollToSection('projects')}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 font-mono text-xs uppercase tracking-[0.14em] text-paper transition-colors hover:bg-accent"
          >
            View my work <ArrowUpRight size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('contact')}
            className="inline-flex h-11 items-center rounded-full px-5 font-mono text-xs uppercase tracking-[0.14em] text-ink ring-1 ring-ink/20 transition-colors hover:bg-ink hover:text-paper"
          >
            Let&rsquo;s connect
          </button>
          <ul className="ml-1 flex gap-1.5" aria-label="Social links">
            {socials.map(({ label, Icon, href }) => (
              <li key={label}>
                {href ? (
                  <a
                    href={href}
                    aria-label={label}
                    {...(/^https?:/i.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="grid h-11 w-11 place-items-center rounded-full text-ink ring-1 ring-ink/15 transition-colors hover:bg-ink hover:text-paper"
                  >
                    <Icon size={17} />
                  </a>
                ) : (
                  <span role="img" aria-label={`${label} (not set yet)`} title={`${label}: not set yet`} className="grid h-11 w-11 cursor-not-allowed place-items-center rounded-full text-ink/30 ring-1 ring-ink/10">
                    <Icon size={17} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* scroll hint (act 1 only) */}
      <div className="hero-hint pointer-events-none absolute bottom-7 left-1/2 z-10 -translate-x-1/2">
        <p className="hero-hint-in flex flex-col items-center gap-2">
          <span className="eyebrow">Scroll</span>
          <ArrowDown size={16} strokeWidth={1.5} className="scroll-cue text-ink" aria-hidden="true" />
        </p>
      </div>

      <div className="hero-next pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center opacity-0">
        <span className="eyebrow rounded-t-2xl bg-paper px-6 pb-3 pt-4">01 — About ↓</span>
      </div>
    </section>
  );
}

function BigWord({ className }: { className: string }) {
  return (
    <p aria-hidden="true" className={`hero-word display flex select-none justify-center overflow-hidden whitespace-nowrap py-[0.06em] text-center leading-[0.86] ${className}`}>
      {WORD.split('').map((ch, i) => (
        <span key={i} className="hero-letter inline-block">
          <span className="hero-letter-in inline-block">{ch}</span>
        </span>
      ))}
    </p>
  );
}
