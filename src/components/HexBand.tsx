import { lazy, Suspense } from 'react';
import { useInView } from '@/hooks/useInView';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { HEX_UNIT } from '@/utils/hex';

// three.js is heavy: it only downloads once the band is close to the viewport
const HexWall = lazy(() => import('./HexWall'));

/**
 * A touchable 3D hexagon wall between sections; its edges dissolve into the page. On large screens it tucks up into
 * the space just below the last Journey step (Journey is transparent and stacked above it, so its text stays on top)
 * and ends where the eye section begins, so it never runs into the eye artwork.
 */
export default function HexBand() {
  const [ref, near] = useInView<HTMLElement>({ rootMargin: '600px 0px', once: true });
  // the short strip on small screens gets finer tiles, so a whole row of hexagons fits in it
  const unit = useMediaQuery('(min-width: 1024px)') ? HEX_UNIT : HEX_UNIT * 0.55;

  return (
    <section
      ref={ref}
      aria-label="Interactive hexagon wall"
      // small screens: only a short strip of tiles peeks out after the last step; large screens get the full band
      className="relative z-0 h-[clamp(7rem,28vw,13rem)] overflow-hidden lg:h-[clamp(18rem,36vh,26rem)] lg:overflow-visible"
    >
      {near && (
        <Suspense fallback={null}>
          <HexWall key={unit} glow="#e8641e" unit={unit} className="hex-wall absolute inset-0 h-full w-full lg:bottom-0 lg:top-[-8rem] lg:h-auto" />
        </Suspense>
      )}
    </section>
  );
}
