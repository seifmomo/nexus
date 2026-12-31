import { useRef, type RefObject } from 'react';
import { gsap, useGSAP } from './gsap';

/**
 * Declarative scroll-reveal choreography.
 *
 * Mark a container with `data-reveal-group`; inside it:
 *  - `[data-rule]`      hairline rules that draw from left to right
 *  - `[data-wipe]`      blocks revealed with a bottom-up clip-path wipe
 *  - `[data-mask-inner]`display lines that lift out of an overflow-hidden mask
 *  - `[data-spin-in]`   diagrams that rotate + scale into place
 *  - `[data-fade]`      supporting copy that fades and rises
 *
 * Reduced-motion users skip the setup entirely and see the final composition.
 */
export function setupReveals(scope: HTMLElement | null): void {
  if (!scope) return;

  const groups = Array.from(scope.querySelectorAll<HTMLElement>('[data-reveal-group]'));

  groups.forEach((group) => {
    const rules = Array.from(group.querySelectorAll<HTMLElement>('[data-rule]'));
    const wipes = Array.from(group.querySelectorAll<HTMLElement>('[data-wipe]'));
    const masks = Array.from(group.querySelectorAll<HTMLElement>('[data-mask-inner]'));
    const spins = Array.from(group.querySelectorAll<HTMLElement>('[data-spin-in]'));
    const fades = Array.from(group.querySelectorAll<HTMLElement>('[data-fade]'));

    if (!rules.length && !wipes.length && !masks.length && !spins.length && !fades.length) {
      return;
    }

    const timeline = gsap.timeline({
      defaults: { ease: 'expo.out' },
      scrollTrigger: {
        trigger: group,
        start: 'top 86%',
        once: true,
      },
    });

    if (rules.length) {
      timeline.fromTo(
        rules,
        { scaleX: 0 },
        { scaleX: 1, duration: 1.25, stagger: 0.07, transformOrigin: 'left center' },
        0,
      );
    }
    if (wipes.length) {
      timeline.fromTo(
        wipes,
        { clipPath: 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.35, stagger: 0.1 },
        0.05,
      );
    }
    if (spins.length) {
      timeline.fromTo(
        spins,
        { rotate: -18, scale: 0.88, autoAlpha: 0 },
        { rotate: 0, scale: 1, autoAlpha: 1, duration: 1.5, stagger: 0.1 },
        0.05,
      );
    }
    if (masks.length) {
      timeline.fromTo(
        masks,
        { yPercent: 118 },
        { yPercent: 0, duration: 1.25, stagger: 0.085 },
        rules.length || wipes.length ? 0.08 : 0,
      );
    }
    if (fades.length) {
      timeline.fromTo(
        fades,
        { autoAlpha: 0, y: 26 },
        { autoAlpha: 1, y: 0, duration: 1.05, stagger: 0.085 },
        0.16,
      );
    }
  });
}

/** Runs `setupReveals` for a section (unless the visitor prefers reduced motion). */
export function useReveal<T extends HTMLElement>(): RefObject<T | null> {
  const scope = useRef<T | null>(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      setupReveals(scope.current);
    },
    { scope },
  );

  return scope;
}
