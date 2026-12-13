import { lazy, Suspense, useId, useState } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { projects, type Project } from '@/data/projects';
import { useInView } from '@/hooks/useInView';
import { isPlaceholder } from '@/utils/links';
import { cn } from '@/utils/cn';
import { GithubIcon } from './icons';
import { Reveal, SectionHeading } from './Reveal';

// three.js scene beside the heading, fetched once it is near
const TumblingCubes = lazy(() => import('./TumblingCubes'));

/** Bento-style spans on large screens; the pattern repeats if more projects are added. */
const SPANS = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-12'];
// portrait-ish on phones so the revealed text has room; landscape from sm up
const ASPECTS = [
  'aspect-[4/5] sm:aspect-[4/3]',
  'aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto lg:h-full',
  'aspect-[4/5] sm:aspect-[16/10] lg:aspect-[21/8]',
];

export default function Projects() {
  const hasSamples = projects.some((p) => p.placeholder);
  const [artRef, near] = useInView<HTMLDivElement>({ rootMargin: '600px 0px', once: true });
  return (
    <section id="projects" aria-labelledby="projects-title" className="section-pad bg-paper py-[clamp(5rem,12vw,11rem)]">
      <div className="container-wide">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.58fr)] lg:items-center">
          <div>
            <SectionHeading
              id="projects-title"
              index="03"
              eyebrow="Projects"
              title={
                <>
                  Selected
                  <br />
                  <span className="serif-italic normal-case text-accent">work.</span>
                </>
              }
              intro="Things I have built and shipped. Hover, focus or tap a card to see what it does, what it is built with, and open the code or the live site."
            />
            {hasSamples && (
              <Reveal className="mt-8">
                <p className="max-w-xs rounded-2xl border border-dashed border-ink/25 px-4 py-3 text-sm leading-snug text-mute">
                  <span className="eyebrow mr-2 text-accent-ink">Heads-up</span>
                  Cards marked <b className="font-semibold text-ink">Sample</b> are placeholders — my real projects will replace them.
                </p>
              </Reveal>
            )}
          </div>
          <Reveal y={28} x={36} className="w-full max-w-[24rem] justify-self-center">
            <div ref={artRef} className="tumbling-cubes aspect-[768/940] w-full">
              {near && (
                <Suspense fallback={null}>
                  <TumblingCubes className="h-full w-full" />
                </Suspense>
              )}
            </div>
          </Reveal>
        </div>

        <ul className="mt-16 grid gap-5 lg:grid-cols-12 lg:gap-6">
          {projects.map((p, i) => (
            <li key={p.id} className={cn('flex', SPANS[i % SPANS.length])}>
              <ProjectCard project={p} index={i} aspect={ASPECTS[i % ASPECTS.length]} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ProjectCard({ project: p, index, aspect }: { project: Project; index: number; aspect: string }) {
  const [open, setOpen] = useState(false);
  const [broken, setBroken] = useState(false);
  const panelId = useId();

  const repoOk = !isPlaceholder(p.repo);
  const demoOk = !isPlaceholder(p.demo);

  return (
    <Reveal
      as="article"
      className="group/card relative flex w-full flex-col"
      delay={(index % 3) * 0.14}
      // half-width cards slide in sideways (left column from the left, right from the right) with a wipe;
      // full-width cards wipe up from the bottom and grow
      {...(index % 3 === 2
        ? { y: 60, scale: 0.92, clip: 'bottom' as const }
        : index % 3 === 0
          ? { y: 30, x: -160, rotate: -3, clip: 'left' as const }
          : { y: 30, x: 160, rotate: 3, clip: 'right' as const })}
      data-open={open}
    >
      <div
        className={cn(
          'relative isolate flex-1 overflow-hidden rounded-[1.75rem] bg-ink ring-1 ring-ink/10 transition-shadow duration-700 group-hover/card:shadow-[0_40px_80px_-40px_rgba(14,14,16,0.6)]',
          aspect,
        )}
      >
        {broken || !p.image ? (
          <div className="project-placeholder absolute inset-0 grid place-items-center p-8">
            <p className="display text-center text-[clamp(2.5rem,6vw,5rem)] text-ink">{p.title}</p>
          </div>
        ) : (
          <img
            src={p.image}
            alt={p.imageAlt}
            loading="lazy"
            decoding="async"
            width={1200}
            height={900}
            onError={() => setBroken(true)}
            className="absolute inset-0 h-full w-full origin-top-left scale-[1.02] object-cover object-left-top transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/card:scale-[1.07] group-data-[open=true]/card:scale-[1.07]"
            draggable={false}
          />
        )}

        {/* the whole image area is the (tap / keyboard) toggle */}
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="absolute inset-0 z-10 cursor-pointer rounded-[1.75rem] focus-visible:outline-offset-[-4px]"
        >
          <span className="sr-only-text">
            {open ? 'Hide' : 'Show'} details for {p.title}
          </span>
        </button>

        {p.placeholder && (
          <span className="pointer-events-none absolute left-4 top-4 z-20 rounded-full bg-paper px-3 py-1 font-mono text-[0.65rem] font-medium uppercase tracking-[0.14em] text-ink shadow-[0_2px_10px_rgba(14,14,16,0.25)] ring-1 ring-ink/15">
            Sample
          </span>
        )}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-full bg-paper text-ink shadow-[0_2px_10px_rgba(14,14,16,0.25)] ring-1 ring-ink/15 transition-transform duration-500 group-hover/card:rotate-90 group-data-[open=true]/card:rotate-45"
        >
          <Plus size={18} strokeWidth={1.75} />
        </span>

        {/* reveal panel */}
        <div
          id={panelId}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 translate-y-6 bg-gradient-to-t from-ink via-ink/92 to-transparent px-5 pb-5 pt-24 opacity-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/card:translate-y-0 group-hover/card:opacity-100 group-has-[:focus-visible]/card:translate-y-0 group-has-[:focus-visible]/card:opacity-100 group-data-[open=true]/card:translate-y-0 group-data-[open=true]/card:opacity-100 sm:px-7 sm:pb-7"
        >
          <p className="max-w-xl text-[0.95rem] leading-relaxed text-paper/85">{p.description}</p>
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
            {p.tech.map((t) => (
              <li key={t} className="rounded-full bg-paper/12 px-3 py-1 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-paper ring-1 ring-paper/15">
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2.5 group-hover/card:pointer-events-auto group-has-[:focus-visible]/card:pointer-events-auto group-data-[open=true]/card:pointer-events-auto">
            <ProjectLink href={repoOk ? p.repo : undefined} label="Code" Icon={GithubIcon} project={p.title} />
            <ProjectLink href={demoOk ? p.demo : undefined} label="Live demo" Icon={ArrowUpRight} project={p.title} />
          </div>
        </div>
      </div>

      <div className="flex items-end justify-between gap-4 px-1 pb-1 pt-4">
        <div>
          <p className="eyebrow">
            {String(index + 1).padStart(2, '0')} · {p.kind}
          </p>
          <h3 className="display mt-2 text-[clamp(2rem,4vw,3.4rem)]">{p.title}</h3>
        </div>
        <p className="hidden shrink-0 text-right font-mono text-[0.68rem] uppercase leading-relaxed tracking-[0.1em] text-mute sm:block">
          {p.tech.slice(0, 3).join(' · ')}
        </p>
      </div>
    </Reveal>
  );
}

function ProjectLink({
  href,
  label,
  Icon,
  project,
}: {
  href?: string;
  label: string;
  Icon: React.ComponentType<{ size?: number; className?: string }>;
  project: string;
}) {
  const base = 'inline-flex h-10 items-center gap-2 rounded-full px-4 font-mono text-[0.68rem] uppercase tracking-[0.12em]';
  if (!href) {
    return (
      <span
        aria-disabled="true"
        title="No link yet"
        className={cn(base, 'cursor-not-allowed bg-paper/8 text-paper/45 ring-1 ring-paper/15')}
      >
        <Icon size={15} />
        {label}
        <span className="sr-only-text"> for {project}: not available yet</span>
      </span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(base, 'bg-paper text-ink transition-colors hover:bg-accent hover:text-white')}
    >
      <Icon size={15} />
      {label}
      <span className="sr-only-text"> for {project} (opens in a new tab)</span>
    </a>
  );
}
