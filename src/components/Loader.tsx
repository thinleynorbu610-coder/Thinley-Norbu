import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { profile } from '@/data/profile';
import { HERO_IMAGES } from '@/utils/intro';

interface Props {
  /** Called as the loader starts leaving, so the hero intro can begin underneath it. */
  onLeave: () => void;
}

/** Preloads the hero photo, the logo and the fonts, reporting real progress. Never hangs: 8 s failsafe. */
function useAssetProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let alive = true;
    const total = HERO_IMAGES.length + 1;
    let done = 0;
    const tick = () => alive && setProgress(++done / total);
    HERO_IMAGES.forEach((src) => {
      const img = new Image();
      img.onload = img.onerror = () => img.decode().catch(() => undefined).finally(tick);
      img.src = src;
    });
    (document.fonts?.ready ?? Promise.resolve()).then(tick, tick);
    const failsafe = window.setTimeout(() => alive && setProgress(1), 8000);
    return () => {
      alive = false;
      window.clearTimeout(failsafe);
    };
  }, []);
  return progress;
}

/** Clean paper loading screen with real progress. */
export default function Loader({ onLeave }: Props) {
  const target = useAssetProgress();
  const ready = target >= 1;
  const [shown, setShown] = useState(true);
  const [minElapsed, setMinElapsed] = useState(false);
  const [display, setDisplay] = useState(0);
  const targetRef = useRef(0);
  const left = useRef(false);

  targetRef.current = ready ? 1 : Math.min(0.94, Math.max(0.06, target * 0.94));

  useEffect(() => {
    const t = setTimeout(() => setMinElapsed(true), 1000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setDisplay((d) => {
        const next = d + (targetRef.current - d) * 0.09;
        return Math.abs(next - targetRef.current) < 0.002 ? targetRef.current : next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (ready && minElapsed && display > 0.985 && !left.current) {
      left.current = true;
      setShown(false);
      onLeave();
    }
  }, [ready, minElapsed, display, onLeave]);

  const pct = Math.round(display * 100);

  return (
    <AnimatePresence>
      {shown && (
        <motion.div
          key="loader"
          role="status"
          aria-live="polite"
          aria-label="Loading the portfolio"
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-paper px-6 py-6 sm:px-10 sm:py-9"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)', transition: { duration: 0.95, ease: [0.76, 0, 0.24, 1] } }}
        >
          <div className="flex items-start justify-between">
            <span className="eyebrow">Portfolio</span>
            <span className="eyebrow text-right">
              {profile.college.short} · {profile.college.country}
            </span>
          </div>

          <div className="flex select-none flex-col items-center gap-4 text-center">
            <img src="/images/logo.png" alt="" className="brand-logo h-14 w-auto opacity-90 sm:h-16" />
            <p className="display text-[clamp(3rem,13vw,11rem)] text-ink/10">{profile.name}</p>
          </div>

          <div>
            <div className="mb-4 flex items-end justify-between">
              <span className="eyebrow">{ready ? 'Ready' : 'Loading'}</span>
              <span className="display text-[clamp(2.6rem,8vw,6rem)] tabular-nums leading-none">
                {String(pct).padStart(3, '0')}
              </span>
            </div>
            <div className="h-px w-full bg-ink/15">
              <div className="h-px origin-left bg-ink" style={{ transform: `scaleX(${display})` }} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
