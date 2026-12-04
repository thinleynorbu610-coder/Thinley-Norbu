import { useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { cn } from '@/utils/cn';

type Tag = 'div' | 'li' | 'article' | 'p' | 'span';

/** Where an element's reveal runs: from its top entering the bottom of the screen to its top at 58 % of it. */
const RANGE: ['start 100%', 'start 58%'] = ['start 100%', 'start 58%'];

/**
 * `delay` (0‥~0.4) becomes a position in the sequence: later items start further into the scroll range,
 * so a group of cards / lines comes in one after another as you scroll.
 */
function useStep(progress: MotionValue<number>, delay: number) {
  const start = Math.min(delay * 1.6, 0.5);
  return useTransform(progress, [start, Math.min(1, start + 0.5)], [0, 1], { clamp: true });
}

/** Wipe direction for a clip-path reveal (the edge the content is uncovered from). */
type Clip = 'left' | 'right' | 'bottom';
const CLIP_FROM: Record<Clip, string> = {
  left: 'inset(0% 100% 0% 0% round 1.75rem)',
  right: 'inset(0% 0% 0% 100% round 1.75rem)',
  bottom: 'inset(100% 0% 0% 0% round 1.75rem)',
};

type RevealProps = {
  children: ReactNode;
  /** Position in a sequence (0 = first). */
  delay?: number;
  y?: number;
  /** Horizontal travel (px): negative = comes in from the left, positive = from the right. */
  x?: number;
  /** Start rotation (deg). */
  rotate?: number;
  /** Start scale. */
  scale?: number;
  /** Wipe the element in with a clip-path from this edge. */
  clip?: Clip;
  className?: string;
  as?: Tag;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'className' | 'style' | 'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'>;

/**
 * Scroll-scrubbed reveal: fade + travel (vertical and/or horizontal) + optional rotate / scale / wipe,
 * driven directly by the scroll position. Nothing moves while the page is still, and scrolling back up
 * plays the steps in reverse.
 */
export function Reveal({ children, delay = 0, y = 48, x = 0, rotate = 0, scale = 1, clip, className, as = 'div', ...rest }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: RANGE });
  const p = useStep(scrollYProgress, delay);
  const opacity = useTransform(p, [0, 0.6], [0, 1]);
  const ty = useTransform(p, [0, 1], [y, 0]);
  const tx = useTransform(p, [0, 1], [x, 0]);
  const rot = useTransform(p, [0, 1], [rotate, 0]);
  const sc = useTransform(p, [0, 1], [scale, 1]);
  const filter = useTransform(p, [0, 1], ['blur(8px)', 'blur(0px)']);
  const clipPath = useTransform(p, [0, 1], [clip ? CLIP_FROM[clip] : 'none', clip ? 'inset(0% 0% 0% 0% round 1.75rem)' : 'none']);
  const M = motion[as] as typeof motion.div;
  const style = clip
    ? { opacity, y: ty, x: tx, rotate: rot, scale: sc, clipPath }
    : { opacity, y: ty, x: tx, rotate: rot, scale: sc, filter };
  return (
    <M ref={ref as never} className={className} style={reduced ? undefined : style} {...rest}>
      {children}
    </M>
  );
}

/** A line that rises out of a mask (for big display titles), scrubbed by scroll. */
function MaskRise({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: RANGE });
  const p = useStep(scrollYProgress, delay);
  const y = useTransform(p, [0, 1], ['105%', '0%']);
  const rotate = useTransform(p, [0, 1], [4, 0]);
  return (
    <div ref={ref} className="overflow-hidden pb-[0.06em] pt-[0.1em]">
      <motion.div className="origin-bottom-left" style={reduced ? undefined : { y, rotate }}>
        {children}
      </motion.div>
    </div>
  );
}

/** Text that lights up word by word as it scrolls through the screen (and dims again when scrolling back). */
export function ScrollWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 88%', 'end 55%'] });
  const words = text.split(' ');
  if (reduced) return <p className={className}>{text}</p>;
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </p>
  );
}

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const y = useTransform(progress, range, [6, 0]);
  return (
    <>
      <motion.span className="inline-block" style={{ opacity, y }}>
        {children}
      </motion.span>{' '}
    </>
  );
}

interface SectionHeadingProps {
  index: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  tone?: 'light' | 'dark';
  id?: string;
  className?: string;
}

/** Editorial section header: "02 — Skills", an oversized display title and an optional standfirst — in sequence. */
export function SectionHeading({ index, eyebrow, title, intro, tone = 'light', id, className }: SectionHeadingProps) {
  const introClass = cn('mt-6 max-w-2xl text-lg leading-relaxed sm:text-xl', tone === 'dark' ? 'text-paper/80' : 'text-ink-2');
  return (
    <header className={cn('max-w-4xl', className)}>
      <Reveal y={20} x={-24}>
        <p className={cn('eyebrow flex items-center gap-3', tone === 'dark' && 'text-paper/60')}>
          <span className="text-accent">{index}</span>
          <span aria-hidden="true" className={cn('h-px w-10', tone === 'dark' ? 'bg-paper/25' : 'bg-ink/25')} />
          <span>{eyebrow}</span>
        </p>
      </Reveal>
      <MaskRise delay={0.1}>
        <h2 id={id} className="display mt-5 text-[clamp(3rem,9vw,8rem)]">
          {title}
        </h2>
      </MaskRise>
      {intro &&
        (typeof intro === 'string' ? (
          <ScrollWords text={intro} className={introClass} />
        ) : (
          <Reveal delay={0.2}>
            <p className={introClass}>{intro}</p>
          </Reveal>
        ))}
    </header>
  );
}
