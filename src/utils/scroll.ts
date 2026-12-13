import { gsap } from '@/lib/gsap';

/** Smoothly scroll to a section by id (works with the pinned hero because it measures the live layout). */
export function scrollToSection(id: string, opts: { instant?: boolean } = {}) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = id === 'home' ? null : document.getElementById(id);
  // the pinned hero is measured by its pin spacer, which stays in flow (a seasonal screen may sit above it)
  const hero = document.getElementById('home');
  const heroBox = hero?.parentElement?.classList.contains('pin-spacer') ? hero.parentElement : hero;
  const box = el ?? heroBox;
  const targetY = () => (box ? box.getBoundingClientRect().top + window.scrollY : 0);
  const y = targetY();
  const distance = Math.abs(window.scrollY - y);
  if (opts.instant || reduced) {
    window.scrollTo(0, y);
  } else {
    gsap.to(window, {
      scrollTo: { y, autoKill: true },
      duration: Math.min(2.2, 0.7 + distance / 3500),
      ease: 'power3.inOut',
      overwrite: true,
      // Content below can change height while we travel (repos loading, fonts, images): land exactly on the section.
      onComplete: () => {
        const drift = targetY() - window.scrollY;
        if (Math.abs(drift) > 2) gsap.to(window, { scrollTo: { y: targetY(), autoKill: true }, duration: 0.5, ease: 'power2.out', overwrite: true });
      },
    });
  }
  if (el) {
    // keep keyboard / screen-reader focus in sync with the visual jump
    const prev = el.getAttribute('tabindex');
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
    if (prev === null) el.removeAttribute('tabindex');
  }
}
