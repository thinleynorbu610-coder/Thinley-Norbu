import { Database, LayoutTemplate, Server, Wrench, type LucideIcon } from 'lucide-react';
import { skillGroups, type SkillIcon } from '@/data/skills';
import GearEmblem from './GearEmblem';
import { Reveal, SectionHeading } from './Reveal';

const ICONS: Record<SkillIcon, LucideIcon> = {
  layout: LayoutTemplate,
  server: Server,
  database: Database,
  wrench: Wrench,
};

export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="stack-section section-pad relative isolate overflow-hidden bg-paper py-[clamp(5rem,12vw,11rem)] text-ink transition-colors duration-300">
      {/* rotating 3D gear emblem: large beside the heading on desktop, a faint corner mark on smaller screens */}
      <GearEmblem className="pointer-events-none absolute -right-28 -top-16 z-0 aspect-square w-[22rem] text-ink opacity-[0.12] sm:w-[28rem] lg:right-[4%] lg:top-[clamp(6rem,11vw,10rem)] lg:w-[min(32vw,28rem)] lg:opacity-100" />
      <div className="container-wide relative z-10">
        <SectionHeading
          id="skills-title"
          index="02"
          eyebrow="Skills"
          tone="light"
          title={
            <>
              The stack
              <br />I <span className="serif-italic normal-case text-accent">work with.</span>
            </>
          }
          intro="The tools behind the interfaces, services and products I build."
        />

        <ul className="mt-16 grid gap-x-8 sm:grid-cols-2 xl:grid-cols-4">
          {skillGroups.map((group, gi) => {
            const Icon = ICONS[group.icon];
            return (
              <Reveal
                as="li"
                key={group.id}
                delay={gi * 0.12}
                y={24}
                className="group relative flex flex-col border-t border-line py-6 sm:py-7"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="eyebrow text-ink/55">
                    {String(gi + 1).padStart(2, '0')} / {String(skillGroups.length).padStart(2, '0')}
                  </span>
                  <Icon className="text-accent" size={20} strokeWidth={1.6} aria-hidden="true" />
                </div>

                <h3 className="display mt-5 text-4xl sm:text-5xl">{group.title}</h3>
                <p className="mt-3 min-h-12 text-sm leading-relaxed text-ink-2">{group.blurb}</p>

                <ul className="mt-5">
                  {group.skills.map((s, si) => (
                    <Reveal as="li" key={s.name} delay={gi * 0.06 + si * 0.08} y={12} className="group/skill border-b border-line py-3">
                      <div className="flex items-start gap-2.5">
                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink/35 transition-colors group-hover/skill:bg-accent" />
                        <div>
                          <p className="text-[0.95rem] font-medium leading-snug text-ink">{s.name}</p>
                          {s.note && <p className="mt-1 text-xs leading-relaxed text-mute">{s.note}</p>}
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </ul>
              </Reveal>
            );
          })}
        </ul>

        <Reveal className="mt-10">
          <p className="eyebrow">Still learning · still building</p>
        </Reveal>
      </div>
    </section>
  );
}
