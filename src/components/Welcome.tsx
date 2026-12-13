import { useRef } from 'react';
import { profile } from '@/data/profile';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { gsap, useGSAP } from '@/lib/gsap';

const TITLE = ['My personal', 'portfolio'];
/** The line about me, with its key phrases picked out in italics (it writes itself in word by word). */
const LINE: { text: string; className?: string }[] = [
  { text: "I'm" },
  { text: `${profile.name},`, className: 'serif-italic text-accent' },
  { text: 'a Computer Science student from' },
  { text: profile.college.country, className: 'serif-italic text-accent' },
  { text: 'who turns curious ideas into' },
  { text: 'thoughtful, full-stack experiences.', className: 'serif-italic text-ink' },
  // non-breaking spaces keep the invitation together on one line
  { text: 'Come on in.' },
];

/**
 * The bridge from the National Day screen into the portfolio: while it is pinned, scrolling writes a welcome in,
 * piece by piece (a thank-you, "Welcome to", the title letter by letter, a line about me word by word, a cue to step
 * inside), then it lets go and the hero begins. It wears the page's own colours, so it flows into the hero.
 */
export default function Welcome() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      if (reduced) return;
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: () => `+=${Math.round(window.innerHeight * 1.4)}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            // above the pinned hero: measure this one first
            refreshPriority: 1,
          },
        })
        .fromTo('.wb-thanks', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.08 }, 0)
        .fromTo('.wb-hello', { opacity: 0, y: 40, rotate: -4 }, { opacity: 1, y: 0, rotate: 0, duration: 0.1 }, 0.08)
        .fromTo('.wb-ch', { yPercent: 115 }, { yPercent: 0, duration: 0.06, stagger: 0.012 }, 0.18)
        .fromTo('.wb-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.08 }, 0.42)
        .fromTo('.wb-word', { opacity: 0, y: 14, filter: 'blur(4px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.04, stagger: 0.012 }, 0.48)
        .fromTo('.wb-enter', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.06 }, 0.86)
        // a short hold before the hero takes over
        .to({}, { duration: 0.1 });
    },
    { scope: sectionRef, dependencies: [reduced] },
  );

  return (
    <section
      ref={sectionRef}
      id="welcome"
      aria-labelledby="welcome-title"
      className="section-pad relative flex h-svh min-h-[560px] w-full items-center justify-center overflow-hidden text-center"
      style={{ background: 'var(--nd-page-edge)' }}
    >
      {/* a faint warm glow, echoing the hero's portrait circle that comes next */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, var(--color-accent), transparent 70%)' }}
      />

      <div className="relative max-w-4xl">
        <p className="wb-thanks flex items-center justify-center gap-2.5 font-mono text-[0.7rem] uppercase tracking-[0.22em] text-accent">
          <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-accent" />
          Tashi Delek · thank you for celebrating with us
          <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-accent" />
        </p>

        <h2 id="welcome-title" aria-label="Welcome to my personal portfolio" className="mt-6">
          <span aria-hidden="true" className="wb-hello script block text-[clamp(2.8rem,6vw,5rem)] leading-none text-accent">
            Welcome to
          </span>
          {TITLE.map((line, li) => (
            <span
              key={line}
              aria-hidden="true"
              className={`display mt-2 block overflow-hidden pb-[0.06em] text-[clamp(3rem,9vw,8.5rem)] leading-none ${li === 1 ? 'text-accent' : 'text-ink'}`}
            >
              {line.toUpperCase().split('').map((ch, i) => (
                <span key={i} className="wb-ch inline-block whitespace-pre">
                  {ch}
                </span>
              ))}
            </span>
          ))}
        </h2>

        <span aria-hidden="true" className="wb-rule mx-auto mt-6 block h-px w-28 origin-center bg-accent" />

        <p className="mx-auto mt-6 max-w-3xl font-serif text-[clamp(1.4rem,2.3vw,2rem)] leading-snug text-ink-2">
          {LINE.flatMap(({ text, className }, s) =>
            text.split(' ').map((word, i) => (
              <span key={`${s}-${i}`} className={`wb-word inline-block whitespace-pre ${className ?? ''}`}>
                {word}{' '}
              </span>
            )),
          )}
        </p>

        <p className="wb-enter mt-8 flex flex-col items-center gap-2 font-mono text-[0.66rem] uppercase tracking-[0.24em] text-mute">
          Step inside
          <span aria-hidden="true" className="block h-8 w-px bg-gradient-to-b from-accent to-transparent" />
        </p>
      </div>
    </section>
  );
}
