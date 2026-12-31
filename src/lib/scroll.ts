import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';

let lenis: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Starts Lenis smooth scrolling and wires it into GSAP's ticker + ScrollTrigger.
 * Native scrolling is kept for reduced-motion users. Returns a cleanup function.
 */
export function initSmoothScroll(): () => void {
  if (typeof window === 'undefined' || prefersReducedMotion() || lenis) {
    return () => undefined;
  }

  const instance = new Lenis({
    lerp: 0.09,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.35,
    smoothWheel: true,
  });
  lenis = instance;

  const onScroll = () => ScrollTrigger.update();
  instance.on('scroll', onScroll);

  tickerCallback = (time: number) => instance.raf(time * 1000);
  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);

  return () => {
    instance.off('scroll', onScroll);
    if (tickerCallback) gsap.ticker.remove(tickerCallback);
    tickerCallback = null;
    instance.destroy();
    if (lenis === instance) lenis = null;
  };
}

export function getLenis(): Lenis | null {
  return lenis;
}

const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - 2 ** (-10 * t));

/** Smoothly scrolls to a section id, honouring the fixed header and reduced motion. */
export function scrollToSection(id: string, behavior?: ScrollBehavior): void {
  const el = document.getElementById(id);
  if (!el) return;

  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY);
  const reduced = prefersReducedMotion() || behavior === 'auto';

  if (lenis && !reduced) {
    lenis.scrollTo(top, { duration: 1.35, easing: easeOutExpo });
  } else {
    window.scrollTo({ top, behavior: behavior ?? (reduced ? 'auto' : 'smooth') });
  }

  if (window.location.hash !== `#${id}`) {
    window.history.replaceState(null, '', `#${id}`);
  }
}

export function scrollToTop(behavior?: ScrollBehavior): void {
  const reduced = prefersReducedMotion() || behavior === 'auto';

  if (lenis && !reduced) {
    lenis.scrollTo(0, { duration: 1.35, easing: easeOutExpo });
  } else {
    window.scrollTo({ top: 0, behavior: behavior ?? (reduced ? 'auto' : 'smooth') });
  }

  if (window.location.hash) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
}

/** Locks page scrolling (mobile menu, preloader). Also stops/starts Lenis when present. */
export function setScrollLocked(locked: boolean): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  if (locked) {
    lenis?.stop();
    root.dataset.scrollLock = 'true';
    root.style.overflow = 'hidden';
  } else {
    delete root.dataset.scrollLock;
    root.style.overflow = '';
    lenis?.start();
  }
}
