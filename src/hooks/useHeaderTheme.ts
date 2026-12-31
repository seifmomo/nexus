import { useEffect, useState } from 'react';

export type HeaderTheme = 'dark' | 'light';
/** Physical colour of the section currently sitting under the header bar. */
export type HeaderSurface = 'ink' | 'bone' | 'signal';

const PROBE_Y = 46;

function activeSectionAtProbe(): HTMLElement | null {
  let current: HTMLElement | null = null;
  const sections = document.querySelectorAll<HTMLElement>('[data-theme]');
  for (const section of sections) {
    const rect = section.getBoundingClientRect();
    if (rect.top <= PROBE_Y && rect.bottom > PROBE_Y) current = section;
  }
  return current;
}

function useProbeValue<T>(resolve: (section: HTMLElement | null) => T, initial: T): T {
  const [value, setValue] = useState<T>(initial);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const next = resolve(activeSectionAtProbe());
      setValue((prev) => (prev === next ? prev : next));
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
    // resolve is a module-level pure mapper; the effect only needs to run once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return value;
}

const themeOf = (section: HTMLElement | null): HeaderTheme =>
  section?.dataset.theme === 'light' ? 'light' : 'dark';

const surfaceOf = (section: HTMLElement | null): HeaderSurface => {
  if (section?.dataset.headerSurface === 'signal') return 'signal';
  return section?.dataset.theme === 'light' ? 'bone' : 'ink';
};

/**
 * Chooses bone (dark theme) or ink (light theme) for the fixed header by looking at
 * whichever `[data-theme]` section currently sits underneath the header bar.
 */
export function useHeaderTheme(): HeaderTheme {
  return useProbeValue<HeaderTheme>(themeOf, 'dark');
}

/**
 * Same probe, but resolves the section's actual surface colour so the solid header
 * bar can blend into signal-orange, bone or ink sections while scrolling.
 */
export function useHeaderSurface(): HeaderSurface {
  return useProbeValue<HeaderSurface>(surfaceOf, 'ink');
}
