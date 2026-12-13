import { lazy, Suspense } from 'react';
import { useInView } from '@/hooks/useInView';
import { Reveal, SectionHeading } from './Reveal';

// three.js clock, fetched once the section is near
const Clock3D = lazy(() => import('./Clock3D'));

const PRINCIPLES = [
  {
    n: 'I',
    title: 'Make time to think',
    text: 'Before the first line of code, I give an idea room to breathe — who it is for, what problem it solves, and what “done” really looks like.',
  },
  {
    n: 'II',
    title: 'Build in focused hours',
    text: 'Big ideas become small, shippable steps: one focused session, one honest commit at a time. Progress compounds quietly.',
  },
  {
    n: 'III',
    title: 'Let it mature',
    text: 'I come back with fresh eyes to refactor, test and polish. Good software is rarely rushed — it is revisited until it feels right.',
  },
];

/** "Time builds ideas": a live three-tier 3D clock beside a short note on how time shapes the work. */
export default function TimeSection() {
  const [ref, near] = useInView<HTMLElement>({ rootMargin: '600px 0px', once: true });

  return (
    <section ref={ref} id="time" aria-labelledby="time-title" className="section-pad overflow-x-clip py-[clamp(5rem,12vw,10rem)] text-ink">
      <div className="container-wide grid items-center gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:items-start lg:gap-[5vw]">
        {/* desktop: the clock stays pinned mid-screen while the text beside it scrolls, then leaves with it */}
        <div className="order-last w-full lg:sticky lg:top-[max(6rem,calc(50vh-18.5rem))] lg:order-first">
          <Reveal y={40} x={-60} scale={0.94}>
            <div className="clock-3d mx-auto aspect-square w-full max-w-[34rem]">
              {near && (
                <Suspense fallback={null}>
                  <Clock3D className="h-full w-full" />
                </Suspense>
              )}
            </div>
            <p className="eyebrow mt-2 flex items-center justify-center gap-2">
              <span aria-hidden="true" className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
              Live · your local time
            </p>
          </Reveal>
        </div>

        {/* the extra bottom room keeps the clock pinned until the closing line has reached mid-screen */}
        <div className="lg:pb-[28vh]">
          <SectionHeading
            id="time-title"
            index="07"
            eyebrow="Time"
            title={
              <>
                Time builds
                <br />
                <span className="serif-italic normal-case text-accent">ideas.</span>
              </>
            }
            intro="Every idea starts as a rough sketch. What turns it into something real is time — hours spent reading docs, breaking things and trying again until it finally clicks."
          />

          <ol className="mt-10 grid gap-6 border-t border-line pt-8">
            {PRINCIPLES.map((p, i) => (
              <Reveal as="li" key={p.n} delay={0.08 * i} x={40} y={20} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-4">
                <span className="serif-italic pt-0.5 text-[1.6rem] leading-none text-accent">{p.n}</span>
                <div>
                  <h3 className="text-[1.15rem] font-semibold tracking-[-0.01em] text-ink">{p.title}</h3>
                  <p className="mt-1.5 max-w-xl leading-relaxed text-ink-2">{p.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>

          <Reveal delay={0.2} className="mt-10">
            <p className="serif-italic max-w-xl text-[clamp(1.3rem,2vw,1.6rem)] leading-snug text-ink">
              “The clock never stops — so I make every hour count, and give every idea the time it deserves.”
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
