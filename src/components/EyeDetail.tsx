import { ArrowDownRight } from 'lucide-react';
import { scrollToSection } from '@/utils/scroll';
import EyeArtwork from './EyeArtwork';
import { Reveal, SectionHeading } from './Reveal';

/** "An eye for detail": the interactive eye artwork beside a short standfirst, just before Contact. */
export default function EyeDetail() {
  return (
    <section id="detail" aria-labelledby="detail-title" className="section-pad relative z-[1] overflow-x-clip py-[clamp(5rem,12vw,10rem)] text-ink lg:pointer-events-none">
      <div className="container-wide grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-[4vw]">
        <div className="pointer-events-auto">
          <SectionHeading
            id="detail-title"
            index="06"
            eyebrow="Detail"
            tone="light"
            title={
              <>
                An eye for
                <br />
                <span className="serif-italic normal-case text-accent">detail.</span>
              </>
            }
            intro="Spacing, motion, contrast, how a page answers your cursor — I sweat the small things so the whole feels right. Move yours around; it is watching."
          />
          <Reveal delay={0.15} className="mt-10">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('contact');
              }}
              className="inline-flex h-14 items-center gap-3 rounded-full bg-accent px-8 font-mono text-xs uppercase tracking-[0.16em] text-white transition-colors hover:bg-ink hover:text-paper"
            >
              Let’s work together <ArrowDownRight size={16} aria-hidden="true" />
            </a>
          </Reveal>
        </div>
        <Reveal y={40} x={60} scale={0.94} className="pointer-events-auto w-full justify-self-center lg:justify-self-end">
          <EyeArtwork />
        </Reveal>
      </div>
    </section>
  );
}
