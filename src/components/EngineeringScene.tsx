import { useEffect, useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';

/*
 * "Engineering meets design" illustration for the About section: a blueprint grid, circuit traces with
 * flowing signals, and white 3D gears that really mesh. Three depth layers (grid → traces → gears) sit in
 * a 3D stage that tilts toward the cursor and separates as the section scrolls. Original artwork, drawn in
 * a 400 × 700 viewBox. Colours come from CSS variables (--scene-*) so it works in light and dark mode.
 */

const W = 400;
const H = 700;
const rad = (a: number) => (a * Math.PI) / 180;

/** A spur gear outline centred on (0,0): `teeth` trapezoid teeth between rRoot and rOuter. */
function gearPath(teeth: number, rOuter: number, rRoot: number) {
  const step = 360 / teeth;
  const p = (r: number, a: number) => `${(r * Math.cos(rad(a))).toFixed(2)} ${(r * Math.sin(rad(a))).toFixed(2)}`;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    // root → flank up → tooth top → flank down
    d += `${i === 0 ? 'M' : 'L'}${p(rRoot, a)}L${p(rOuter, a + step * 0.16)}L${p(rOuter, a + step * 0.42)}L${p(rRoot, a + step * 0.58)}`;
  }
  return `${d}Z`;
}

type GearSpec = { x: number; y: number; teeth: number; rOuter: number; rRoot: number; hole: number; period: number; reverse?: boolean; phase?: number };

// Meshing train: equal tooth size (module), pitch radii add up to the centre distance, and periods scale
// with the tooth count so the teeth stay in step.
const MODULE = 10.3;
const pitch = (t: number) => (t * MODULE) / 2;
const A = { x: 128, y: 588 };
const B = { x: A.x + (pitch(20) + pitch(12)) * Math.cos(rad(-52)), y: A.y + (pitch(20) + pitch(12)) * Math.sin(rad(-52)) };
const C = { x: B.x + (pitch(12) + pitch(8)) * Math.cos(rad(-148)), y: B.y + (pitch(12) + pitch(8)) * Math.sin(rad(-148)) };
const BASE = 46; // seconds per turn of gear A

const SOLID_GEARS: GearSpec[] = [
  { x: A.x, y: A.y, teeth: 20, rOuter: pitch(20) + 7, rRoot: pitch(20) - 7, hole: 34, period: BASE },
  { x: B.x, y: B.y, teeth: 12, rOuter: pitch(12) + 7, rRoot: pitch(12) - 7, hole: 20, period: (BASE * 12) / 20, reverse: true, phase: 15 },
  { x: C.x, y: C.y, teeth: 8, rOuter: pitch(8) + 7, rRoot: pitch(8) - 7, hole: 12, period: (BASE * 8) / 20, phase: 22 },
];

const OUTLINE_GEARS: GearSpec[] = [
  { x: 352, y: 540, teeth: 18, rOuter: 96, rRoot: 86, hole: 52, period: 80, reverse: true },
  { x: 58, y: 448, teeth: 10, rOuter: 27, rRoot: 21, hole: 9, period: 18 },
  { x: 100, y: 404, teeth: 9, rOuter: 19, rRoot: 14, hole: 6, period: 14, reverse: true },
];

function Gear({ g, solid }: { g: GearSpec; solid: boolean }) {
  const d = gearPath(g.teeth, g.rOuter, g.rRoot);
  const spin = { animationDuration: `${g.period}s`, animationDirection: g.reverse ? 'reverse' : 'normal', transformBox: 'fill-box', transformOrigin: 'center' } as const;
  const face = <path d={d} transform={`rotate(${g.phase ?? 0})`} />;
  if (!solid) {
    return (
      <g transform={`translate(${g.x} ${g.y})`}>
        <g className="gear-spin" style={spin} fill="none" stroke="var(--scene-ink)" strokeOpacity="0.35" strokeWidth="1.2">
          {face}
          <circle r={g.hole} />
          <circle r={g.hole * 0.45} />
        </g>
      </g>
    );
  }
  return (
    <g transform={`translate(${g.x} ${g.y})`}>
      {/* extrusion: the same gear, darker, a few units lower = visible thickness */}
      <g transform="translate(0 7)">
        <g className="gear-spin" style={spin} fill="var(--gear-side)">
          {face}
        </g>
      </g>
      <g className="gear-spin" style={spin}>
        <g fill="url(#gear-face)" stroke="var(--gear-edge)" strokeWidth="0.8">
          {face}
        </g>
        {/* bevelled hub: raised ring, recessed hole, dashed pitch line */}
        <circle r={g.hole + 10} fill="url(#gear-hub)" stroke="var(--gear-edge)" strokeWidth="0.8" />
        <circle r={g.hole} fill="var(--gear-side)" />
        <circle r={g.hole - 3} fill="url(#gear-hole)" />
        <circle r={(g.rRoot + g.hole) / 2 + 4} fill="none" stroke="var(--scene-line)" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="5 6" />
      </g>
    </g>
  );
}

/** Stacked chevrons pointing up. */
function Chevrons({ x, y, n, size, color }: { x: number; y: number; n: number; size: number; color: string }) {
  return (
    <g fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round">
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={`M${x - size} ${y + i * size * 0.75 + size}L${x} ${y + i * size * 0.75}L${x + size} ${y + i * size * 0.75 + size}`} />
      ))}
    </g>
  );
}

const TRACES = [
  'M120 40V300L205 385',
  'M188 20V215L262 289V700',
  'M232 90V262',
  'M60 300H158L222 364',
  'M352 170V402L384 434',
  'M24 360H96L120 384',
  'M260 120H352',
  'M150 150L240 240',
];
const BUS = 'M300 0V430L332 494V700';
const FLOWING = [BUS, 'M188 20V215L262 289V700', 'M120 40V300L205 385'];
const NODES: [number, number, number][] = [
  [300, 168, 6], [300, 244, 7], [232, 262, 5], [120, 300, 5], [262, 289, 5], [352, 402, 5],
  [158, 300, 4], [188, 215, 4], [222, 364, 6], [96, 360, 4], [352, 170, 4], [150, 150, 4],
];
const ORANGE: [number, number][] = [
  [120, 376], [316, 640], [384, 470], [205, 385],
];

function Layer({ z, children, y }: { z: number; children: ReactNode; y?: MotionValue<number> }) {
  return (
    <motion.div className="absolute inset-0" style={{ z, y }}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="h-full w-full overflow-visible">
        {children}
      </svg>
    </motion.div>
  );
}

export default function EngineeringScene({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotX = useSpring(useTransform(my, [-1, 1], [9, -5]), { stiffness: 70, damping: 18 });
  const rotY = useSpring(useTransform(mx, [-1, 1], [-12, 8]), { stiffness: 70, damping: 18 });

  // layers drift apart with the scroll (parallax), both directions
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const yBack = useTransform(scrollYProgress, [0, 1], [30, -30]);
  const yMid = useTransform(scrollYProgress, [0, 1], [10, -10]);
  const yFront = useTransform(scrollYProgress, [0, 1], [-25, 25]);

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
    <div ref={ref} aria-hidden="true" className={`engineering-scene ${className ?? ''}`} style={{ perspective: '1200px' }}>
      <motion.div
        className="relative h-full w-full"
        style={{ transformStyle: 'preserve-3d', rotateX: reduced ? 4 : rotX, rotateY: reduced ? -6 : rotY }}
      >
        {/* back: blueprint grid */}
        <Layer z={-60} y={reduced ? undefined : yBack}>
          <defs>
            <pattern id="bp-grid-s" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M20 0H0V20" fill="none" stroke="var(--scene-grid)" strokeWidth="0.6" />
            </pattern>
            <pattern id="bp-grid" width="100" height="100" patternUnits="userSpaceOnUse">
              <rect width="100" height="100" fill="url(#bp-grid-s)" />
              <path d="M100 0H0V100" fill="none" stroke="var(--scene-grid)" strokeWidth="1.2" />
            </pattern>
          </defs>
          <rect x="-60" y="-60" width={W + 120} height={H + 120} fill="url(#bp-grid)" />
        </Layer>

        {/* middle: circuit traces, nodes, arrows, flowing signals */}
        <Layer z={-10} y={reduced ? undefined : yMid}>
          <g fill="none" stroke="var(--scene-line)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.85">
            {TRACES.map((d) => (
              <path key={d} d={d} />
            ))}
            {/* the thick main bus */}
            <path d={BUS} strokeWidth="5" opacity="0.55" />
            {/* curved arrow paths around the gears */}
            <path d="M40 470C70 360 160 300 270 300" strokeDasharray="2 5" />
            <path d="M130 740C160 640 250 580 340 560" stroke="var(--scene-ink)" strokeOpacity="0.55" />
          </g>
          {!reduced && (
            <g fill="none" stroke="var(--scene-pulse)" strokeWidth="3" strokeLinecap="round">
              {FLOWING.map((d, i) => (
                <path key={d} d={d} className="scene-flow" pathLength={100} strokeDasharray="6 94" style={{ animationDelay: `${-i * 1.4}s` }} />
              ))}
            </g>
          )}
          <Chevrons x={300} y={22} n={3} size={12} color="var(--scene-line)" />
          <Chevrons x={300} y={118} n={3} size={14} color="var(--scene-line)" />
          <Chevrons x={120} y={254} n={3} size={8} color="var(--scene-line)" />
          <g fill="var(--scene-ink)" opacity="0.7">
            <path d="M366 312l6 10h-12Z" />
            <path d="M366 296l6 10h-12Z" />
            <path d="M366 280l6 10h-12Z" />
          </g>
          {NODES.map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="var(--scene-bg)" stroke="var(--scene-line)" strokeWidth="1.6" />
          ))}
          {/* ringed junction on the bus */}
          <circle cx="300" cy="330" r="13" fill="var(--scene-bg)" stroke="var(--scene-line)" strokeWidth="3" />
          <circle cx="300" cy="330" r="5" fill="var(--scene-line)" />
          <circle cx="368" cy="660" r="15" fill="none" stroke="var(--scene-ink)" strokeOpacity="0.75" strokeWidth="2.5" />
          <circle cx="368" cy="660" r="6" fill="var(--scene-ink)" fillOpacity="0.85" />
          {ORANGE.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="5.5" className="fill-accent scene-pulse" />
          ))}
          <circle cx="58" cy="650" r="7" fill="#4da3e0" opacity="0.85" />
        </Layer>

        {/* front: gears */}
        <Layer z={40} y={reduced ? undefined : yFront}>
          <defs>
            <linearGradient id="gear-face" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="var(--gear-face-1)" />
              <stop offset="1" stopColor="var(--gear-face-2)" />
            </linearGradient>
            <radialGradient id="gear-hub" cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor="var(--gear-face-1)" />
              <stop offset="1" stopColor="var(--gear-face-2)" />
            </radialGradient>
            <radialGradient id="gear-hole" cx="0.5" cy="0.35" r="0.7">
              <stop offset="0" stopColor="var(--gear-side)" />
              <stop offset="1" stopColor="var(--scene-bg)" />
            </radialGradient>
          </defs>
          {OUTLINE_GEARS.map((g) => (
            <Gear key={`${g.x}-${g.y}`} g={g} solid={false} />
          ))}
          <g className="scene-gear-shadow">
            {SOLID_GEARS.map((g) => (
              <Gear key={`${g.x}-${g.y}`} g={g} solid />
            ))}
          </g>
        </Layer>
      </motion.div>
    </div>
  );
}
