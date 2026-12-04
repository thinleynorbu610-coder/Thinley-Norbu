import { Database, LayoutTemplate, Server, Wrench, type LucideIcon } from 'lucide-react';
import { skillGroups, type SkillIcon } from '@/data/skills';
import { Reveal, SectionHeading } from './Reveal';

const ICONS: Record<SkillIcon, LucideIcon> = {
  layout: LayoutTemplate,
  server: Server,
  database: Database,
  wrench: Wrench,
};

export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="section-pad bg-paper-2 py-[clamp(5rem,12vw,11rem)]">
      <div className="container-wide">
        <SectionHeading
          id="skills-title"
          index="02"
          eyebrow="Skills"
          title={
            <>
              The stack
              <br />I <span className="serif-italic normal-case text-accent">work with.</span>
            </>
          }
          intro="Grouped by where they sit in a product. No percentage bars — just the tools I actually use and what I use them for."
        />

        <ul className="mt-16 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {skillGroups.map((group, gi) => {
            const Icon = ICONS[group.icon];
            return (
              <Reveal
                as="li"
                key={group.id}
                delay={gi * 0.12}
                y={40}
                x={gi % 2 === 0 ? -140 : 140}
                rotate={gi % 2 === 0 ? -5 : 5}
                className="group relative flex flex-col rounded-[1.75rem] bg-paper p-6 ring-1 ring-ink/10 transition-[box-shadow,translate] duration-500 hover:-translate-y-1.5 hover:shadow-[0_28px_60px_-34px_rgba(14,14,16,0.5)] sm:p-7"
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ink text-paper transition-colors duration-500 group-hover:bg-accent">
                    <Icon size={22} strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <span className="eyebrow">
                    {String(gi + 1).padStart(2, '0')} / {String(skillGroups.length).padStart(2, '0')}
                  </span>
                </div>

                <h3 className="display mt-8 text-5xl">{group.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-mute">{group.blurb}</p>

                <ul className="mt-8 border-t border-line">
                  {group.skills.map((s, si) => (
                    <Reveal as="li" key={s.name} delay={gi * 0.06 + si * 0.08} y={16} x={-12} className="group/skill flex items-start gap-3 border-b border-line py-3.5">
                      <span aria-hidden="true" className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-ink/30 transition-colors group-hover/skill:bg-accent" />
                      <div>
                        <p className="text-[1.05rem] font-medium leading-tight text-ink">{s.name}</p>
                        {s.note && <p className="mt-1 text-[0.8rem] leading-snug text-mute">{s.note}</p>}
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
