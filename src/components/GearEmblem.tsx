import { useEffect, useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';

/*
 * The mechanical gear emblem, redrawn as vector layers (viewBox -100…100, angles in degrees,
 * 0° = right, clockwise). Each layer is its own <svg> at a different depth, so the stack is a real
 * 3D object: the rings spin at their own speeds, the whole emblem tilts toward the cursor and turns
 * with the scroll.
 */

const rad = (a: number) => (a * Math.PI) / 180;
const pt = (r: number, a: number) => `${(r * Math.cos(rad(a))).toFixed(2)} ${(r * Math.sin(rad(a))).toFixed(2)}`;

/** A ring segment between radii r1 < r2 from angle a0 to a1 (clockwise). */
function sector(r1: number, r2: number, a0: number, a1: number) {
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M${pt(r2, a0)}A${r2} ${r2} 0 ${large} 1 ${pt(r2, a1)}L${pt(r1, a1)}A${r1} ${r1} 0 ${large} 0 ${pt(r1, a0)}Z`;
}

/** Square teeth along an arc: one tooth `width`° wide every `step`°. */
function teeth(r1: number, r2: number, a0: number, a1: number, step: number, width: number) {
  let d = '';
  for (let a = a0 + (step - width) / 2; a + width <= a1 + 0.01; a += step) d += sector(r1, r2, a, a + width);
  return d;
}

/** A straight bar from radius r1 to r2 along angle a, `w` units thick. */
function bar(r1: number, r2: number, a: number, w: number) {
  const n = a + 90;
  const o = (r: number, s: number) => `${(r * Math.cos(rad(a)) + s * (w / 2) * Math.cos(rad(n))).toFixed(2)} ${(r * Math.sin(rad(a)) + s * (w / 2) * Math.sin(rad(n))).toFixed(2)}`;
  return `M${o(r1, 1)}L${o(r2, 1)}L${o(r2, -1)}L${o(r1, -1)}Z`;
}

/** A spear tip (diamond) centred at radius r on angle a. */
function spear(r: number, a: number, len: number, w: number) {
  const c = (rr: number, s = 0) => {
    const x = rr * Math.cos(rad(a)) + s * Math.cos(rad(a + 90));
    const y = rr * Math.sin(rad(a)) + s * Math.sin(rad(a + 90));
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  };
  return `M${c(r + len)}L${c(r, w)}L${c(r - len * 0.55)}L${c(r, -w)}Z`;
}

// ── layer geometry ────────────────────────────────────────────────────────────
const OUTER =
  sector(58, 70, 188, 292) + teeth(70, 79, 188, 292, 13, 7) + sector(58, 70, 8, 112) + teeth(70, 79, 8, 112, 13, 7);

const COMB = [
  [-38, 38],
  [52, 128],
  [142, 218],
  [232, 308],
]
  .map(([a0, a1]) => sector(36, 40, a0, a1) + teeth(40, 47, a0, a1, 7, 3.2))
  .join('');

// full ring drawn as two halves (a single 0→360° arc has identical end points and would not render)
const CORE = sector(19, 28, 0, 180) + sector(19, 28, 180, 360) + bar(27, 60, 125, 7) + bar(27, 60, 305, 7);

const NEEDLE = bar(30, 86, 318, 2.6) + bar(30, 86, 138, 2.6);
const NEEDLE_TIPS = spear(88, 318, 9, 4.2) + spear(88, 138, 9, 4.2) + sector(48, 52, 305, 316);
const THIN = bar(28, 98, 197, 0.7);

function Layer({ z, spin, reverse, children }: { z: number; spin?: number; reverse?: boolean; children: ReactNode }) {
  return (
    <div className="absolute inset-0" style={{ transform: `translateZ(${z}px)`, transformStyle: 'preserve-3d' }}>
      <svg
        viewBox="-100 -100 200 200"
        className="gear-spin h-full w-full overflow-visible"
        style={spin ? { animationDuration: `${spin}s`, animationDirection: reverse ? 'reverse' : 'normal' } : { animation: 'none' }}
      >
        {children}
      </svg>
    </div>
  );
}

export default function GearEmblem({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  // tilt toward the cursor (springy), resting at a three-quarter view so the depth always reads
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotX = useSpring(useTransform(my, [-1, 1], [22, 6]), { stiffness: 80, damping: 18 });
  const rotY = useSpring(useTransform(mx, [-1, 1], [-26, -6]), { stiffness: 80, damping: 18 });

  // the whole emblem turns as the section scrolls past (both directions)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const rotZ = useTransform(scrollYProgress, [0, 1], [-40, 80]);

  useEffect(() => {
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1);
      my.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [mx, my, reduced]);

  return (
    <div ref={ref} aria-hidden="true" className={className} style={{ perspective: '1100px' }}>
      <motion.div
        className="relative h-full w-full"
        style={{ transformStyle: 'preserve-3d', rotateX: reduced ? 18 : rotX, rotateY: reduced ? -20 : rotY, rotateZ: reduced ? 0 : rotZ }}
      >
        {/* soft contact shadow far behind the object */}
        <div className="absolute inset-[14%] rounded-full bg-ink/10 blur-2xl" style={{ transform: 'translateZ(-60px)' }} />

        <Layer z={-26} spin={reduced ? undefined : 70}>
          <path d={OUTER} fill="currentColor" />
        </Layer>
        <Layer z={-8} spin={reduced ? undefined : 34} reverse>
          <path d={COMB} fill="currentColor" />
        </Layer>
        <Layer z={10} spin={reduced ? undefined : 22}>
          <path d={CORE} fill="currentColor" />
          <path d={THIN} fill="currentColor" opacity={0.75} />
        </Layer>
        <Layer z={24} spin={reduced ? undefined : 110} reverse>
          <path d={NEEDLE} fill="currentColor" />
          <path d={NEEDLE_TIPS} className="fill-accent" />
        </Layer>
        <Layer z={32}>
          <circle r="11" className="fill-accent" />
          <circle r="4" fill="var(--color-paper)" opacity={0.9} />
        </Layer>
      </motion.div>
    </div>
  );
}
