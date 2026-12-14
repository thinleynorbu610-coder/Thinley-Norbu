import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { introStore } from '@/utils/intro';
import { NATIONAL_DAY } from '@/utils/nationalDay';

const DATE = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const TIME = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
const pad = (n: number) => String(n).padStart(2, '0');
/** Confetti for the day, in the prayer-flag (lungta) colours and the site's orange; placed once, at load. */
const CONFETTI_COLORS = ['#1f5fbf', '#ffffff', '#d62828', '#2a9d55', '#ffc21a', '#e8641e'];
const CONFETTI = Array.from({ length: 70 }, (_, i) => ({
  left: Math.random() * 100,
  delay: Math.random() * 4,
  duration: 4.5 + Math.random() * 3.5,
  drift: (Math.random() - 0.5) * 160,
  spin: 360 + Math.random() * 720,
  width: 6 + Math.random() * 6,
  height: 10 + Math.random() * 8,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
}));

/** The greeting, with its key phrases picked out (each phrase is split into words for the word-by-word entrance). */
const MESSAGE: { text: string; className?: string }[] = [
  { text: 'On this auspicious' },
  { text: 'December 17,', className: 'font-semibold text-accent' },
  { text: 'we join the nation in celebrating the' },
  { text: 'unity, peace, and enduring spirit', className: 'serif-italic text-[1.18em] leading-none text-ink' },
  { text: 'of' },
  { text: 'Druk Yul.', className: 'font-semibold text-[var(--dz-gold)]' },
  { text: 'Wishing our valued visitors, partners, and community a' },
  { text: 'joyous and blessed National Day.', className: 'serif-italic text-[1.18em] leading-none text-ink' },
];

/** The build-up before the day, with its key phrases picked out (it writes itself in word by word). */
const TEASER: { text: string; className?: string }[] = [
  { text: 'The mountains stand tall,' },
  { text: 'the flags whisper with pride,', className: 'serif-italic text-[var(--dz-gold)]' },
  { text: 'and the spirit of' },
  { text: 'Bhutan', className: 'serif-italic text-accent' },
  { text: 'shines brighter than ever. Celebrating' },
  { text: '119 years of unity, peace, prosperity, and happiness!', className: 'serif-italic text-ink' },
];
/** Once every line is showing, how long the whole build-up stays before it fades and plays again. */
const BUILDUP_HOLD = 4;

/** Splits picked-out phrases into words for the word-by-word entrance. */
function Words({ parts, wordClass = 'nd-word' }: { parts: { text: string; className?: string }[]; wordClass?: string }) {
  return parts.flatMap(({ text, className }, s) =>
    text.split(' ').map((word, i) => (
      <span key={`${s}-${i}`} className={`${wordClass} inline-block whitespace-pre ${className ?? ''}`}>
        {word}{' '}
      </span>
    )),
  );
}

/** The visitor's clock, updated on every whole second. */
function useSecond() {
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000) * 1000);
  useEffect(() => {
    const id = window.setInterval(() => {
      const sec = Math.floor(Date.now() / 1000) * 1000;
      setNow((prev) => (prev === sec ? prev : sec));
    }, 250);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

/** countdown → (at midnight) erasing → revealed; anyone arriving on the day starts at revealed. */
type Phase = 'countdown' | 'erasing' | 'revealed';

/**
 * Opening screen for Bhutan's 119th National Day, over the national flag. Until the day it only builds anticipation:
 * "National Day is coming!" and a large countdown in the middle. At the stroke of midnight the countdown dissolves,
 * then the greeting and the five Kings (with "119 · National Day" in Dzongkha) are revealed, with confetti in the
 * prayer-flag colours, a warm glow and fireworks. Scrolling on leads to the hero.
 */
export default function NationalDay() {
  const sectionRef = useRef<HTMLElement>(null);
  const now = useSecond();
  const reduced = usePrefersReducedMotion();
  const introStarted = introStore.use((s) => s.introStarted);
  const [phase, setPhase] = useState<Phase>(() => (Date.now() >= NATIONAL_DAY ? 'revealed' : 'countdown'));

  const left = Math.max(0, NATIONAL_DAY - now);
  const units = [
    { label: 'Days', value: Math.floor(left / 86_400_000) },
    { label: 'Hours', value: Math.floor(left / 3_600_000) % 24 },
    { label: 'Minutes', value: Math.floor(left / 60_000) % 60 },
    { label: 'Seconds', value: Math.floor(left / 1000) % 60 },
  ];
  const finalSeconds = left > 0 && left <= 10_000;
  // each stage has its own elements: only animate the ones on screen
  const has = (selector: string) => !!sectionRef.current?.querySelector(selector);

  // the stroke of midnight: erase the countdown (or, with reduced motion, simply reveal)
  useEffect(() => {
    if (phase === 'countdown' && left === 0) setPhase(reduced ? 'revealed' : 'erasing');
  }, [phase, left, reduced]);

  // the countdown dissolves unit by unit, then the celebration is revealed
  useGSAP(
    () => {
      if (phase !== 'erasing') return;
      gsap
        .timeline({ onComplete: () => setPhase('revealed') })
        .to('.nd-erase', { opacity: 0, scale: 0.6, y: -24, filter: 'blur(14px)', duration: 0.7, stagger: 0.12, ease: 'power2.in' })
        .to('.nd-erase-rest', { opacity: 0, y: -16, filter: 'blur(8px)', duration: 0.6, stagger: 0.06, ease: 'power2.in' }, 0.2);
    },
    { scope: sectionRef, dependencies: [phase] },
  );

  // Entrance: once the loader leaves, and again when the celebration is revealed. It animates the `nd-in` inner
  // elements; the scrubbed scroll story animates the outer `nd-out` ones, so the two never touch the same element.
  useGSAP(
    () => {
      if (reduced || !introStarted || phase === 'erasing') return;
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      if (has('.nd-portrait-in')) {
        tl.from('.nd-portrait-in', { opacity: 0, y: 60, scale: 0.92, duration: 1.5, ease: 'expo.out' }, 0.1).from(
          '.nd-dz',
          { opacity: 0, y: 18, duration: 0.8, stagger: 0.14 },
          0.8,
        );
      }
      tl.from('.nd-in', { opacity: 0, y: 28, duration: 0.8, stagger: 0.09 }, 0.2);
      if (has('.nd-word')) tl.from('.nd-word', { opacity: 0, y: 14, filter: 'blur(4px)', duration: 0.6, stagger: 0.035 }, 0.7);
    },
    { scope: sectionRef, dependencies: [introStarted, reduced, phase] },
  );
  // the flag fades in once, with the page
  useGSAP(
    () => {
      if (reduced || !introStarted) return;
      gsap.from('.nd-flag-in', { opacity: 0, scale: 1.08, duration: 2, ease: 'power2.out' });
    },
    { scope: sectionRef, dependencies: [introStarted, reduced] },
  );
  // The build-up plays by itself once the countdown has been seen: each line appears in its place and stays
  // (the message word by word), until the whole build-up is showing; it holds, fades out together, and plays again.
  useGSAP(
    () => {
      if (reduced || !introStarted || phase !== 'countdown') return;
      const lines = gsap.utils.toArray<HTMLElement>('.nd-seq');
      const words = gsap.utils.toArray<HTMLElement>('.nd-seq-word');
      const all = [...lines, ...words];
      const tl = gsap.timeline({ repeat: -1, delay: 1.4, repeatDelay: 0.5 });
      tl.set(all, { opacity: 0 });
      lines.forEach((line, i) => {
        // the message (words) plays between the title and the Dzongkha cheer
        if (i === lines.length - 1) {
          tl.fromTo(words, { opacity: 0, y: 12, filter: 'blur(4px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.5, stagger: 0.09, ease: 'power2.out' }, '+=0.2');
        }
        tl.fromTo(
          line,
          { opacity: 0, y: 26, scale: 0.97, filter: 'blur(8px)' },
          { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out' },
          i === 0 ? 0 : '+=0.35',
        );
      });
      tl.to(all, { opacity: 0, y: -12, filter: 'blur(6px)', duration: 0.8, ease: 'power2.in' }, `+=${BUILDUP_HOLD}`);
    },
    { scope: sectionRef, dependencies: [introStarted, reduced, phase] },
  );
  // scroll story: the screen drifts away as the reader scrolls on to the hero
  useGSAP(
    () => {
      if (reduced || phase === 'erasing') return;
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true },
      });
      if (has('.nd-portrait-out')) tl.to('.nd-portrait-out', { yPercent: -8, scale: 0.94, opacity: 0, duration: 0.55 }, 0);
      tl.to('.nd-flag-out', { yPercent: 12, opacity: 0, duration: 0.8 }, 0.05).to('.nd-out', { y: -50, opacity: 0, duration: 0.22, stagger: 0.06 }, 0.06);
    },
    { scope: sectionRef, dependencies: [reduced, phase] },
  );

  const revealed = phase === 'revealed';
  // the build-up starts hidden and plays in by itself (with reduced motion it simply shows)
  const hidden = reduced ? '' : 'opacity-0';

  // the reveal changes the layout (and the band below) above the pinned hero: re-measure the scroll triggers
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [revealed]);

  return (
    <>
    <section
      ref={sectionRef}
      id="national-day"
      aria-labelledby="national-day-title"
      // dark while it counts down, light (the Kings blend into white) once the celebration is revealed
      className={`${revealed ? 'nd-light' : 'nd-dark'} relative w-full overflow-hidden lg:h-svh lg:min-h-[640px]`}
      style={{ background: 'var(--nd-background)' }}
    >
      {/* Bhutan's flag behind everything: folds ripple across it, and a veil in the page colour keeps the centre calm */}
      <div aria-hidden="true" className="nd-flag-out pointer-events-none absolute inset-0">
        <div className="nd-flag-in absolute inset-0">
          <img src="/images/bhutan-flag.webp" alt="" width={976} height={652} className="bhutan-flag-bg absolute inset-0 h-full w-full object-cover" />
          <div className="bhutan-flag-folds absolute inset-0" />
          <div className="bhutan-flag-veil absolute inset-0" />
        </div>
      </div>
      {/* a fixed fade at the foot, outside the scroll-animated flag, into the screen's own edge colour */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40"
        style={{ background: 'linear-gradient(to bottom, transparent, var(--nd-edge))' }}
      />

      {revealed ? (
        <>
          {/* the day itself: a warm glow blooms behind the Kings, fireworks open and confetti in the prayer-flag colours falls */}
          <div aria-hidden="true" className="nd-glow pointer-events-none absolute inset-0 top-24 md:top-28" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 pt-24 md:pt-28">
            {CONFETTI.map((c, i) => (
              <span
                key={i}
                className="nd-confetti"
                style={
                  {
                    left: `${c.left}%`,
                    width: c.width,
                    height: c.height,
                    background: c.color,
                    animationDelay: `${c.delay}s`,
                    animationDuration: `${c.duration}s`,
                    '--drift': `${c.drift}px`,
                    '--spin': `${c.spin}deg`,
                  } as CSSProperties
                }
              />
            ))}
            <span className="nd-firework left-[6%] top-[14%] [--fw:var(--color-accent)] [animation-delay:0.15s]" />
            <span className="nd-firework right-[6%] top-[18%] [--fw:#ffc21a] [animation-delay:0.7s]" />
            <span className="nd-firework left-[30%] top-[46%] [--fw:#ffc21a] [animation-delay:1.25s]" />
            <span className="nd-firework right-[16%] bottom-[12%] [--fw:var(--color-accent)] [animation-delay:1.8s]" />
            <span className="nd-firework left-[48%] top-[2%] [--fw:var(--color-ink)] [animation-delay:2.3s]" />
          </div>

          {/* the greeting on the left, the five Kings in the middle of the right half; phones stack them */}
          <div className="section-pad relative z-10 grid min-h-svh items-center gap-8 pb-12 pt-24 md:pt-28 lg:h-full lg:min-h-0 lg:grid-cols-[minmax(0,32rem)_auto] lg:justify-center lg:gap-0 lg:pb-8">
            <div className="nd-wash order-2 -mx-4 px-4 py-6 text-center lg:order-1 lg:text-left">
              <div className="nd-out">
                <h2 id="national-day-title" aria-label="Happy 119th National Day, Bhutan!" className="nd-in">
                  <span aria-hidden="true" className="flex items-end justify-center gap-3 lg:justify-start">
                    <span className="script text-[clamp(2.8rem,4vw,4.2rem)] leading-[0.9] text-accent">Happy</span>
                    <span className="display text-[clamp(3.2rem,4.8vw,5rem)] leading-[0.82] text-[var(--dz-gold)]">
                      119<sup className="ml-0.5 text-[0.36em] leading-none">TH</sup>
                    </span>
                  </span>
                  <span aria-hidden="true" className="display mt-2 block text-[clamp(2.2rem,3.4vw,3.4rem)] leading-[0.95] tracking-[0.01em] text-ink">
                    National Day, <span className="text-accent">Bhutan!</span>
                  </span>
                </h2>
              </div>
              {/* the message writes itself in word by word */}
              <div className="nd-out">
                <p className="mx-auto mt-5 max-w-md text-[1rem] leading-relaxed text-ink-2 lg:mx-0">
                  <Words parts={MESSAGE} />
                </p>
              </div>
              <div className="nd-out">
                <div className="nd-in mt-6 flex items-center justify-center gap-3 lg:justify-start">
                  <span aria-hidden="true" className="royal-rule !m-0 !w-10 shrink-0" />
                  <div className="flex flex-col items-center">
                    <p className="display whitespace-nowrap text-[clamp(1.35rem,1.75vw,1.8rem)] tracking-[0.05em] text-accent">Pelden Drukpa Gyalo!</p>
                    <p lang="dz" className="nd-in dz-motto mt-1">
                      དཔལ་ལྡན་འབྲུག་པ་རྒྱལ་ལོ།
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* the five Kings of Bhutan, with "119 · National Day" in Dzongkha at the foot of the artwork */}
            {/* pulled in to sit right beside the greeting; its faded left edge tucks under the end of the text column */}
            <div className="nd-portrait-out order-1 mx-auto lg:order-2 lg:-ml-10">
              <figure className="nd-portrait-in flex flex-col items-center">
                <img
                  src="/images/five-kings.webp"
                  alt="The five Kings of Bhutan, with His Majesty Jigme Khesar Namgyel Wangchuck, the fifth King, at the centre"
                  width={1782}
                  height={1150}
                  className="royal-portrait h-auto w-[min(92vw,36rem)] lg:w-[min(50vw,48rem)]"
                />
                <figcaption className="relative -mt-14 text-center md:-mt-20">
                  <span lang="dz" className="nd-dz dz-numeral block">
                    ༡༡༩
                  </span>
                  <span aria-hidden="true" className="nd-dz royal-rule" />
                  <span lang="dz" className="nd-dz dz-title block">
                    རྒྱལ་ཡོངས་དུས་ཆེན།
                  </span>
                  <span className="nd-dz mt-1 block font-mono text-[0.62rem] uppercase tracking-[0.22em] text-mute md:text-[0.68rem]">
                    119th National Day · 17 December
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </>
      ) : (
        /* before the day: the build-up plays in above the countdown, line after line */
        <div className="section-pad relative z-10 flex min-h-svh flex-col items-center justify-center pb-12 pt-10 text-center md:pt-12 lg:h-full lg:min-h-0">
          <div className="nd-wash -mx-6 w-full max-w-4xl px-6 py-4">
            <div className="nd-out nd-erase-rest">
              <p className="nd-in flex items-center justify-center gap-2 whitespace-nowrap font-mono text-[0.58rem] uppercase tracking-[0.16em] text-[var(--dz-gold)] sm:gap-2.5 sm:text-[0.7rem] sm:tracking-[0.22em]">
                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rotate-45 bg-[var(--dz-gold)]" />
                Kingdom of Bhutan · 17 December 2026
                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rotate-45 bg-[var(--dz-gold)]" />
              </p>
            </div>

            {/* the full build-up for screen readers; the animated lines below are decorative */}
            <h2 id="national-day-title" className="sr-only">
              Get ready, Bhutan: the 119th National Day is coming!
            </h2>
            <p className="sr-only">
              The mountains stand tall, the flags whisper with pride, and the spirit of Bhutan shines brighter than ever. Celebrating 119
              years of unity, peace, prosperity, and happiness! Pelden Drukpa Gyalo!
            </p>

            {/* every line keeps its place; they appear one after another and stay, then the whole build-up replays */}
            <div aria-hidden="true" className="nd-out nd-erase-rest">
              <p className={`nd-seq script mt-4 text-[clamp(2.4rem,4.4vw,4rem)] leading-[0.95] text-accent ${hidden}`}>Get ready, Bhutan…</p>
              <p className={`nd-seq display mt-3 text-[clamp(2.4rem,5.4vw,4.8rem)] leading-[1.05] tracking-[0.02em] text-ink ${hidden}`}>
                The <span className="text-[var(--dz-gold)]">119<sup className="ml-0.5 text-[0.42em] leading-none">th</sup></span>
                {/* phones: "National Day" moves to its own line instead of leaving "Day" alone */}
                <br className="sm:hidden" /> National Day
              </p>
              <p className={`nd-seq display mt-2 text-[clamp(2.4rem,5.4vw,4.8rem)] leading-[1.05] tracking-[0.02em] text-accent md:mt-3 ${hidden}`}>
                is coming!
              </p>
              <p className="mx-auto mt-4 max-w-2xl font-serif text-[clamp(1.3rem,2vw,1.65rem)] leading-snug text-ink-2">
                <Words parts={TEASER} wordClass={`nd-seq-word ${hidden}`} />
              </p>
              <p lang="dz" className={`nd-seq dz-cheer mt-3 ${hidden}`}>
                དཔལ་ལྡན་འབྲུག་པ་རྒྱལ་ལོ།
              </p>
            </div>

            <div role="timer" aria-label="Time left until National Day" className="mx-auto mt-8 flex max-w-[40rem] justify-center">
              {units.map((u, i) => (
                <div key={u.label} className="nd-unit nd-out nd-erase flex-1">
                  <p className="nd-in flex flex-col items-center px-2 md:px-4">
                    <span
                      key={finalSeconds && i === 3 ? u.value : undefined}
                      className={`display inline-block text-[clamp(3rem,6.4vw,5.6rem)] leading-none tabular-nums ${i === 0 ? 'text-accent' : 'text-ink'} ${finalSeconds && i === 3 ? 'nd-tick text-accent' : ''}`}
                    >
                      {pad(u.value)}
                    </span>
                    <span className="mt-2 font-mono text-[0.62rem] uppercase tracking-[0.22em] text-[var(--dz-gold)] md:text-[0.7rem]">{u.label}</span>
                  </p>
                </div>
              ))}
            </div>

            <div className="nd-out nd-erase-rest">
              <p className="nd-in eyebrow mt-7">
                {DATE.format(now)} <span className="text-accent">·</span> <time className="tabular-nums text-ink">{TIME.format(now)}</time>
              </p>
            </div>
            <div className="nd-out nd-erase-rest">
              <p className="nd-in mt-3 font-mono text-[0.66rem] uppercase tracking-[0.22em] text-accent">The celebration opens at midnight, Bhutan time · stay tuned</p>
            </div>
          </div>
        </div>
      )}
    </section>
    {/* fades from the screen's foot into the hero's top, only when their colours differ (see .nd-band in the CSS) */}
    <div aria-hidden="true" className={`nd-band ${revealed ? 'nd-band-light' : 'nd-band-dark'}`} />
    </>
  );
}
