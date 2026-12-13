import { lazy, Suspense, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { journey } from '@/data/journey';
import { useInView } from '@/hooks/useInView';
import { useMediaQuery, usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { gsap, useGSAP } from '@/lib/gsap';
import { cn } from '@/utils/cn';
import { HEX_UNIT } from '@/utils/hex';
import { Reveal, SectionHeading } from './Reveal';

// three.js scenes, fetched only on wide screens once they are near
const Construction = lazy(() => import('./Construction'));
const HexWall = lazy(() => import('./HexWall'));

/**
 * The hexagon wall in the empty column opposite a timeline step (two-column layout only). It is created when the
 * step nears the screen and destroyed again once it is far away, so only a couple of GL scenes ever run at once.
 */
function StepHex({ side, seed, unit }: { side: 'left' | 'right'; seed: number; unit: number }) {
  const [ref, near] = useInView<HTMLDivElement>({ rootMargin: '250px 0px' });
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        'journey-hex pointer-events-auto absolute -top-8 bottom-4 hidden md:block',
        side === 'left' ? 'left-[-4vw] right-[calc(50%+3rem)]' : 'left-[calc(50%+3rem)] right-[-4vw]',
      )}
    >
      {near && (
        <Suspense fallback={null}>
          <HexWall key={unit} glow="#e8641e" unit={unit} seed={seed} className="hex-wall-cell block h-full w-full" />
        </Suspense>
      )}
    </div>
  );
}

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
  const wide = useMediaQuery('(min-width: 1024px)');
  const twoCol = useMediaQuery('(min-width: 768px)');
  // same tile size as the band below Journey: finer tiles below desktop width
  const hexUnit = wide ? HEX_UNIT : HEX_UNIT * 0.55;
  const [sectionRef, near] = useInView<HTMLElement>({ rootMargin: '600px 0px', once: true });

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
    <section ref={sectionRef} id="journey" aria-labelledby="journey-title" className="section-pad relative z-[1] overflow-x-clip py-[clamp(5rem,12vw,11rem)] lg:pointer-events-none">
      <div className="container-wide relative">
        {/* 3D construction beside the heading (desktop): the pieces that built the path so far */}
        {wide && near && (
          <Suspense fallback={null}>
            <Construction className="journey-construction pointer-events-auto absolute -top-[clamp(2rem,4vw,4rem)] right-0 aspect-[550/835] w-[min(30vw,24rem)]" />
          </Suspense>
        )}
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
                {i > 0 && twoCol && <StepHex side={right ? 'left' : 'right'} seed={i} unit={hexUnit} />}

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
