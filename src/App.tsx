import { MotionConfig } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { Cursor } from './components/layout/Cursor';
import { Footer } from './components/layout/Footer';
import { Grain } from './components/layout/Grain';
import { Header } from './components/layout/Header';
import { MenuOverlay } from './components/layout/MenuOverlay';
import { Preloader } from './components/layout/Preloader';
import { ScrollRail } from './components/layout/ScrollRail';
import { About } from './components/sections/About';
import { Contact } from './components/sections/Contact';
import { Experience } from './components/sections/Experience';
import { Hero } from './components/sections/Hero';
import { Technology } from './components/sections/Technology';
import { SoundProvider } from './context/SoundProvider';
import { ScrollTrigger } from './lib/gsap';
import { initSmoothScroll, scrollToSection, setScrollLocked } from './lib/scroll';

export default function App() {
  const [entered, setEntered] = useState(false);
  const [showPreloader, setShowPreloader] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  // Always open on the masthead; deep links are restored once the curtain lifts.
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, []);

  // Lock scrolling while the preloader curtain is on screen.
  useEffect(() => {
    if (!showPreloader) return;
    setScrollLocked(true);
    return () => setScrollLocked(false);
  }, [showPreloader]);

  // Start Lenis smooth scrolling once the curtain is gone.
  useEffect(() => {
    if (showPreloader) return;
    return initSmoothScroll();
  }, [showPreloader]);

  // Honour deep links (e.g. /#technology) as soon as the hero is revealed.
  useEffect(() => {
    if (!entered) return;
    const hash = decodeURIComponent(window.location.hash.replace('#', ''));
    if (!hash) return;
    const timer = window.setTimeout(() => {
      scrollToSection(hash, 'auto');
      ScrollTrigger.refresh();
    }, 140);
    return () => window.clearTimeout(timer);
  }, [entered]);

  // Re-measure triggers when fonts finish loading and once the preloader is gone.
  useEffect(() => {
    if (showPreloader) return;
    let cancelled = false;
    void document.fonts?.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    return () => {
      cancelled = true;
      window.removeEventListener('load', onLoad);
    };
  }, [showPreloader]);

  const handleReveal = useCallback(() => setEntered(true), []);
  const handleDone = useCallback(() => setShowPreloader(false), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const toggleMenu = useCallback(() => setMenuOpen((open) => !open), []);

  return (
    <SoundProvider>
      <MotionConfig reducedMotion="user">
        <a href="#main" className="skip-link">
          Skip to content
        </a>

        <Header ready={entered} menuOpen={menuOpen} onToggleMenu={toggleMenu} />
        <MenuOverlay open={menuOpen} onClose={closeMenu} />

        <main id="main" tabIndex={-1} className="relative outline-none">
          <Hero ready={entered} paused={menuOpen} />
          <Experience paused={menuOpen} />
          <Technology />
          <About />
          <Contact />
        </main>

        <Footer />

        <ScrollRail />
        <Grain />
        <Cursor />

        {showPreloader ? <Preloader onReveal={handleReveal} onDone={handleDone} /> : null}
      </MotionConfig>
    </SoundProvider>
  );
}
