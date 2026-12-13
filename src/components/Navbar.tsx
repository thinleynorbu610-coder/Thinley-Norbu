import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { navItems, sectionAliases } from '@/data/navigation';
import { profile } from '@/data/profile';
import { cn } from '@/utils/cn';
import { introStore } from '@/utils/intro';
import { scrollToSection } from '@/utils/scroll';

/** Every section id that can become "active" (nav items + aliased sections such as #github). */
const TRACKED = [...navItems.map((n) => n.id), ...Object.keys(sectionAliases)];

/**
 * Which section is the reader in? The last section whose top has crossed 40 % of the viewport height.
 * A scroll listener (rAF-throttled) rather than IntersectionObserver because the hero is pinned,
 * and tall sections would never reach a fixed intersection ratio.
 */
function useActiveSection() {
  const [active, setActive] = useState('home');
  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      let current = 'home';
      let best = -Infinity;
      for (const id of TRACKED) {
        if (id === 'home') continue;
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        // the section that crossed the line most recently = the one nearest to it from above
        if (top !== undefined && top <= line && top > best) {
          best = top;
          current = id;
        }
      }
      // reached the bottom of the page: the last section wins even if it is short
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = navItems[navItems.length - 1].id;
      setActive(sectionAliases[current] ?? current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return active;
}

/**
 * Is a seasonal opening screen (National Day) taking up the view? The navbar stays out of the way until the reader
 * has scrolled most of it away; `present` says whether such a screen exists at all.
 */
function useOverLanding() {
  const [state, setState] = useState({ over: false, present: false });
  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;
      // the National Day screen and the welcome after it (pinned while it writes itself in)
      const el = document.getElementById('national-day');
      const welcome = document.getElementById('welcome');
      const over = [el, welcome].some((s) => !!s && s.getBoundingClientRect().bottom > window.innerHeight * 0.45);
      setState((s) => (s.over === over && s.present === !!el ? s : { over, present: !!el }));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return state;
}

export default function Navbar({ theme, onToggleTheme }: { theme: 'light' | 'dark'; onToggleTheme: () => void }) {
  const introStarted = introStore.use((s) => s.introStarted);
  const landing = useOverLanding();
  const visible = introStarted && !landing.over;
  // the first appearance follows the loader with a pause; after an opening screen it should answer the scroll at once
  const delay = visible && !landing.present ? 0.9 : 0;
  const active = useActiveSection();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  const go = useCallback((id: string) => {
    setOpen(false);
    // let the menu start closing (and release the scroll lock) before the page scrolls
    window.setTimeout(() => scrollToSection(id), open ? 60 : 0);
  }, [open]);

  // mobile menu: lock page scroll, Escape closes, focus moves in and back out
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    firstLinkRef.current?.focus();
    const btn = toggleRef.current;
    return () => {
      html.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
      btn?.focus({ preventScroll: true });
    };
  }, [open]);

  // close the menu if the viewport grows past the mobile breakpoint
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <>
      <motion.header
        className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:pt-5"
        initial={false}
        animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: -28 }}
        transition={{ duration: landing.present ? 0.6 : 1.1, delay, ease: [0.16, 1, 0.3, 1] }}
        aria-hidden={!visible}
        // inert while hidden so the invisible links are not reachable by keyboard
        {...(!visible ? { inert: true } : {})}
      >
        <nav
          aria-label="Primary"
          className="pointer-events-auto flex w-full max-w-[44rem] items-center justify-between gap-2 rounded-full bg-paper/90 py-1.5 pl-2 pr-1.5 shadow-[0_10px_40px_-14px_rgba(14,14,16,0.35),0_1px_0_rgba(255,255,255,0.8)_inset] ring-1 ring-ink/10 backdrop-blur-xl md:w-auto md:max-w-none md:justify-center md:gap-1 md:pl-1.5"
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              go('home');
            }}
            aria-label={`${profile.name} — back to top`}
            className="group flex h-10 items-center gap-2.5 rounded-full pl-3 pr-4 md:mr-2"
          >
            <img src="/images/logo.png" alt="" width={433} height={251} className="brand-logo h-7 w-auto transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-105" />
            <span aria-hidden="true" className="h-5 w-px bg-ink/15" />
            <span className="script translate-y-[0.06em] text-[1.65rem] leading-none text-ink">Portfolio</span>
          </a>

          <ul className="hidden items-center gap-0.5 md:flex">
            {navItems.map((item) => {
              const on = active === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      go(item.id);
                    }}
                    aria-current={on ? 'true' : undefined}
                    className={cn(
                      'relative block rounded-full px-4 py-2.5 font-mono text-[0.7rem] uppercase tracking-[0.14em] transition-colors',
                      on ? 'text-paper' : 'text-ink/70 hover:text-ink',
                    )}
                  >
                    {on && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 -z-10 rounded-full bg-ink"
                        transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                      />
                    )}
                    <span className="relative">{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleTheme}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-ink/10"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              aria-pressed={theme === 'dark'}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>
            <button
              ref={toggleRef}
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full bg-ink text-paper md:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-40 flex flex-col justify-between bg-paper px-6 pb-8 pt-28 md:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul className="flex flex-col">
              {navItems.map((item, i) => {
                const on = active === item.id;
                return (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: 0.18 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] } }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    className="border-b border-line"
                  >
                    <a
                      ref={i === 0 ? firstLinkRef : undefined}
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        go(item.id);
                      }}
                      aria-current={on ? 'true' : undefined}
                      className={cn('flex items-baseline justify-between py-3.5 font-display text-[clamp(2.6rem,13vw,4.2rem)] uppercase leading-none', on ? 'text-accent' : 'text-ink')}
                    >
                      {item.label}
                      <span className="font-mono text-xs tracking-[0.14em] text-mute">{String(i + 1).padStart(2, '0')}</span>
                    </a>
                  </motion.li>
                );
              })}
            </ul>
            <p className="eyebrow">
              {profile.role} · {profile.college.short}, {profile.college.country}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
