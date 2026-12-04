import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { profile } from '@/data/profile';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { gsap, useGSAP } from '@/lib/gsap';
import { Reveal, ScrollWords, SectionHeading } from './Reveal';

export default function About() {
  const cardRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const { about } = profile;

  // Gentle scrubbed parallax on the portrait card: follows the scroll in both directions.
  useGSAP(
    () => {
      if (reduced || !cardRef.current) return;
      gsap.fromTo(
        '.about-photo',
        { yPercent: 8, scale: 1.04 },
        { yPercent: -4, scale: 1, ease: 'none', scrollTrigger: { trigger: cardRef.current, start: 'top bottom', end: 'bottom top', scrub: 0.6 } },
      );
      gsap.fromTo(
        '.about-mono',
        { yPercent: 10 },
        { yPercent: 0, ease: 'none', scrollTrigger: { trigger: cardRef.current, start: 'top bottom', end: 'center center', scrub: 0.6 } },
      );
    },
    { scope: cardRef, dependencies: [reduced] },
  );

  return (
    <section id="about" aria-labelledby="about-title" className="section-pad relative scroll-mt-0 bg-paper py-[clamp(5rem,12vw,11rem)]">
      <div className="container-wide grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <SectionHeading
            id="about-title"
            index="01"
            eyebrow="About"
            title={
              <>
                Engineering <span className="serif-italic normal-case text-accent">meets</span>
                <br />
                design.
              </>
            }
          />

          <div className="mt-10 max-w-2xl">
            <ScrollWords text={about.lead} className="font-serif text-[clamp(1.7rem,3.2vw,2.6rem)] leading-[1.12] text-ink" />
          </div>

          <div className="mt-8 grid max-w-2xl gap-5 text-[1.05rem] leading-[1.7] text-ink-2">
            {about.paragraphs.map((p, i) => (
              <Reveal key={i} delay={0.05 * i} y={30} x={-50}>
                <p>{p}</p>
              </Reveal>
            ))}
          </div>

          <div className="mt-12 max-w-2xl">
            <dl className="grid grid-cols-1 gap-x-8 border-t border-line sm:grid-cols-2">
              {about.facts.map((f, i) => (
                <Reveal key={f.label} delay={i * 0.08} y={10} x={i % 2 === 0 ? -80 : 80} className="flex items-baseline justify-between gap-4 border-b border-line py-4">
                  <dt className="eyebrow">{f.label}</dt>
                  <dd className="text-right text-sm font-medium text-ink">{f.value}</dd>
                </Reveal>
              ))}
            </dl>
          </div>

          <div className="mt-10 max-w-2xl">
            <Reveal y={16} x={-40}>
              <h3 className="eyebrow">Interests</h3>
            </Reveal>
            <ul className="mt-4 flex flex-wrap gap-2">
              {about.interests.map((x, i) => (
                <Reveal
                  as="li"
                  key={x}
                  delay={0.035 * i}
                  y={20}
                  x={i % 2 === 0 ? -40 : 40}
                  scale={0.6}
                  className="rounded-full border border-ink/15 bg-white/50 px-4 py-2 text-sm text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                >
                  {x}
                </Reveal>
              ))}
            </ul>
          </div>
        </div>

        {/* portrait card */}
        <div className="lg:col-span-5">
          <Reveal className="lg:sticky lg:top-24" clip="bottom" scale={0.9} y={60}>
            <div
              ref={cardRef}
              className="relative isolate h-[min(78svh,38rem)] min-h-[28rem] overflow-hidden rounded-[2rem] bg-[radial-gradient(90%_70%_at_50%_80%,#ffffff_0%,#efece4_62%,#e5e1d7_100%)] shadow-[0_30px_80px_-40px_rgba(14,14,16,0.45)] ring-1 ring-ink/10 lg:h-[min(80svh,44rem)]"
            >
              {/* warm arch behind the portrait */}
              <div aria-hidden="true" className="about-mono absolute inset-x-[10%] bottom-0 top-[30%] -z-10 rounded-t-full bg-[radial-gradient(circle_at_35%_20%,#f6a468_0%,#e8641e_55%,#bf4b0e_100%)]" />

              <img
                src={profile.photo}
                alt={`${profile.name} at ${profile.college.short}`}
                width={525}
                height={890}
                loading="lazy"
                draggable={false}
                className="about-photo absolute bottom-0 left-[8%] h-[80%] w-[84%] origin-bottom select-none object-contain object-bottom drop-shadow-[0_24px_40px_rgba(14,14,16,0.3)]"
              />

              <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-5">
                <span className="script text-[2rem] leading-none text-ink">Hello!</span>
                <span className="eyebrow">
                  {profile.college.short} · {profile.college.country}
                </span>
              </div>

              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-2xl bg-paper/85 px-4 py-3 ring-1 ring-ink/10 backdrop-blur-md">
                <div>
                  <p className="text-sm font-semibold text-ink">{profile.name}</p>
                  <p className="text-xs text-mute">{profile.role}</p>
                </div>
                <span className="flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-ink">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Available
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      <Ventures />
    </section>
  );
}

/** Founder & teams: the studio I started and the teams I build with — cards sweep in from the sides. */
function Ventures() {
  const motions = [
    { x: -160, rotate: -4 },
    { y: 90, scale: 0.85 },
    { x: 160, rotate: 4 },
  ];
  return (
    <div className="container-wide mt-24 lg:mt-32">
      <Reveal y={20} x={-30}>
        <p className="eyebrow flex items-center gap-3">
          <span aria-hidden="true" className="h-px w-10 bg-ink/25" />
          Founder &amp; teams
        </p>
      </Reveal>
      <ul className="mt-8 grid gap-4 md:grid-cols-3">
        {profile.ventures.map((v, i) => {
          const body = (
            <>
              <div className="flex items-start justify-between gap-4">
                <img src={v.logo} alt={`${v.name} logo`} loading="lazy" className="h-14 w-auto max-w-[70%] object-contain object-left" />
                <span className={`shrink-0 rounded-full px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.14em] ${v.role === 'Founder' ? 'bg-accent text-white' : 'bg-ink text-paper'}`}>
                  {v.role}
                </span>
              </div>
              <h3 className="display mt-8 text-4xl">{v.name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-mute">{v.blurb}</p>
              {v.url && (
                <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-ink transition-colors group-hover:text-accent">
                  Visit {v.name} <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              )}
            </>
          );
          const card = 'group flex h-full flex-col rounded-[1.75rem] bg-white/60 p-6 ring-1 ring-ink/10 transition-[box-shadow,translate] duration-500 sm:p-7';
          return (
            <Reveal as="li" key={v.name} delay={i * 0.12} {...motions[i % 3]} className="flex">
              {v.url ? (
                <a href={v.url} target="_blank" rel="noopener noreferrer" className={`${card} w-full hover:-translate-y-1.5 hover:shadow-[0_28px_60px_-34px_rgba(14,14,16,0.5)]`}>
                  {body}
                  <span className="sr-only-text">(opens in a new tab)</span>
                </a>
              ) : (
                <div className={`${card} w-full`}>{body}</div>
              )}
            </Reveal>
          );
        })}
      </ul>
    </div>
  );
}
