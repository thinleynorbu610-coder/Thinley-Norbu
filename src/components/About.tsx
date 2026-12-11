import { ArrowUpRight } from 'lucide-react';
import { profile } from '@/data/profile';
import EngineeringScene from './EngineeringScene';
import { Reveal, ScrollWords, SectionHeading } from './Reveal';

export default function About() {
  const { about } = profile;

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
                  className="rounded-full border border-ink/15 bg-paper/50 px-4 py-2 text-sm text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                >
                  {x}
                </Reveal>
              ))}
            </ul>
          </div>
        </div>

        {/* engineering illustration: blueprint, circuits and meshing 3D gears (no card, fades into the page) */}
        <div className="lg:col-span-5">
          <Reveal className="lg:sticky lg:top-24" scale={0.92} y={60}>
            <EngineeringScene className="relative h-[min(78svh,38rem)] min-h-[28rem] w-full lg:h-[min(82svh,46rem)]" />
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
                <img src={v.logo} alt={`${v.name} logo`} loading="lazy" className="brand-logo h-14 w-auto max-w-[70%] object-contain object-left" />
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
          const card = 'group flex h-full flex-col rounded-[1.75rem] bg-paper/60 p-6 ring-1 ring-ink/10 transition-[box-shadow,translate] duration-500 sm:p-7';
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
