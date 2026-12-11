import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { journey } from '@/data/journey';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { gsap, useGSAP } from '@/lib/gsap';
import { cn } from '@/utils/cn';
import { Reveal, SectionHeading } from './Reveal';

/** Timeline marker: grows in and turns orange as it scrolls up to the middle of the screen (and back). */
function TimelineDot() {
  const ref = useRef<HTMLSpanElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 95%', 'start 55%'] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.5, 1]);
  const accentOpacity = useTransform(scrollYProgress, [0.5, 1], [0, 1]);
  return (
    <motion.span
      ref={ref}
      aria-hidden="true"
      className="absolute left-0 top-1.5 z-10 grid h-[1.45rem] w-[1.45rem] place-items-center rounded-full bg-paper ring-1 ring-ink/25 md:left-1/2 md:-ml-[0.725rem]"
      style={{ scale }}
    >
      <motion.span className="relative block h-2.5 w-2.5 rounded-full bg-ink">
        <motion.span className="absolute inset-0 rounded-full bg-accent" style={{ opacity: accentOpacity }} />
      </motion.span>
    </motion.span>
  );
}

export default function Journey() {
  const listRef = useRef<HTMLOListElement>(null);
  const reduced = usePrefersReducedMotion();

  // The accent line "draws" itself as the timeline scrolls through the viewport.
  useGSAP(
    () => {
      const fill = listRef.current?.querySelector<HTMLElement>('.tl-fill');
      if (!fill) return;
      if (reduced) {
        gsap.set(fill, { scaleY: 1 });
        return;
      }
      gsap.fromTo(
        fill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: listRef.current, start: 'top 65%', end: 'bottom 60%', scrub: 0.4, invalidateOnRefresh: true },
        },
      );
    },
    { scope: listRef, dependencies: [reduced] },
  );

  return (
    <section id="journey" aria-labelledby="journey-title" className="section-pad overflow-x-clip bg-paper py-[clamp(5rem,12vw,11rem)]">
      <div className="container-wide relative">
        {/* chain illustration beside the heading (desktop): every link a step that led here */}
        <img
          src="/images/journey-chain.webp"
          alt=""
          aria-hidden="true"
          width={585}
          height={543}
          loading="lazy"
          draggable={false}
          className="journey-chain pointer-events-none absolute -top-[clamp(1rem,3vw,3rem)] right-0 hidden w-[min(40vw,34rem)] select-none lg:block"
        />
        <SectionHeading
          id="journey-title"
          index="05"
          eyebrow="Journey"
          title={
            <>
              How I got
              <br />
              <span className="serif-italic normal-case text-accent">here.</span>
            </>
          }
          intro="Where I started, what I'm learning, and where I'm heading — in order."
        />

        <ol ref={listRef} className="relative mt-20 md:mt-28">
          {/* the rail: grey track + scroll-drawn accent fill */}
          <span aria-hidden="true" className="absolute bottom-2 left-[0.7rem] top-2 w-px bg-ink/15 md:left-1/2 md:-translate-x-1/2" />
          <span
            aria-hidden="true"
            className="tl-fill absolute bottom-2 left-[0.7rem] top-2 w-px origin-top bg-accent md:left-1/2 md:-translate-x-1/2"
            style={{ transform: 'scaleY(0)' }}
          />

          {journey.map((item, i) => {
            const right = i % 2 === 1;
            return (
              <li key={item.title} className={cn('relative pb-14 pl-12 last:pb-0 md:grid md:grid-cols-2 md:gap-24 md:pl-0', 'md:pb-24')}>
                <TimelineDot />

                <Reveal
                  className={cn('md:col-span-1', right ? 'md:col-start-2' : 'md:col-start-1 md:text-right')}
                  y={40}
                  x={right ? 140 : -140}
                  rotate={right ? 3 : -3}
                >
                  <p className={cn('flex items-center gap-3', right ? '' : 'md:justify-end')}>
                    <span className="display text-[3.4rem] leading-none text-ink/12 md:text-[5rem]">{String(i + 1).padStart(2, '0')}</span>
                    <span className="eyebrow rounded-full border border-ink/20 px-3 py-1 text-ink">{item.tag}</span>
                    {item.when && <span className="eyebrow">{item.when}</span>}
                  </p>
                  <h3 className="mt-3 text-[clamp(1.5rem,2.6vw,2.2rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-ink">{item.title}</h3>
                  <p className={cn('mt-4 max-w-xl text-[1.02rem] leading-relaxed text-ink-2', !right && 'md:ml-auto')}>{item.description}</p>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
