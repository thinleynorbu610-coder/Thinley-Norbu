import { useCallback, useEffect } from 'react';
import { MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import About from './components/About';
import Contact from './components/Contact';
import Footer from './components/Footer';
import GitHub from './components/GitHub';
import Hero from './components/Hero';
import Journey from './components/Journey';
import Loader from './components/Loader';
import Navbar from './components/Navbar';
import Projects from './components/Projects';
import Skills from './components/Skills';
import { ScrollTrigger } from './lib/gsap';
import { introStore } from './utils/intro';
import { scrollToSection } from './utils/scroll';

/** Thin accent bar at the very top that follows reading progress (both directions). */
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-accent" style={{ scaleX }} />;
}

export default function App() {
  const onLeave = useCallback(() => introStore.set({ introStarted: true }), []);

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
      <Navbar />
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <GitHub />
        <Journey />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  );
}
