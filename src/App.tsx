import { useCallback, useEffect, useState } from 'react';
import { MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import About from './components/About';
import Contact from './components/Contact';
import EyeDetail from './components/EyeDetail';
import TimeSection from './components/TimeSection';
import Footer from './components/Footer';
import GitHub from './components/GitHub';
import Hero from './components/Hero';
import Journey from './components/Journey';
import HexBand from './components/HexBand';
import Loader from './components/Loader';
import Navbar from './components/Navbar';
import NationalDay from './components/NationalDay';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Welcome from './components/Welcome';
import { ScrollTrigger } from './lib/gsap';
import { introStore } from './utils/intro';
import { isNationalDaySeason } from './utils/nationalDay';
import { scrollToSection } from './utils/scroll';

type Theme = 'light' | 'dark';

/** Thin accent bar at the very top that follows reading progress (both directions). */
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-accent" style={{ scaleX }} />;
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'));
  const onLeave = useCallback(() => introStore.set({ introStarted: true }), []);
  // until National Day is over the page opens on its countdown, with the hero one scroll below
  const [showNationalDay] = useState(isNationalDaySeason);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0e0e10' : '#f5f3ee');
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch {
      // The selected theme still works for this visit when browser storage is unavailable.
    }
    // the band below the National Day screen depends on the theme, and it sits above the pinned hero
    if (showNationalDay) requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [theme, showNationalDay]);

  // Layout above the pinned hero never changes, but fonts/images below do: re-measure the scroll triggers.
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh).catch(() => undefined);
    window.addEventListener('load', refresh);
    return () => window.removeEventListener('load', refresh);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#about"
        onClick={(e) => {
          e.preventDefault();
          scrollToSection('about');
        }}
        className="fixed left-3 top-3 z-[100] -translate-y-24 rounded-full bg-ink px-5 py-3 font-mono text-xs uppercase tracking-[0.14em] text-paper focus:translate-y-0"
      >
        Skip to content
      </a>
      <Loader onLeave={onLeave} />
      <ScrollProgress />
      <Navbar theme={theme} onToggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))} />
      <main>
        {showNationalDay && (
          <>
            <NationalDay />
            <Welcome />
          </>
        )}
        <Hero />
        <About />
        <Skills />
        <Projects />
        <GitHub />
        <Journey />
        <HexBand />
        <EyeDetail />
        <TimeSection />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  );
}
