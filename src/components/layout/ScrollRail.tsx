import { useEffect, useState } from 'react';
import { SECTION_IDS, siteConfig } from '../../config/site';
import { useActiveSection } from '../../hooks/useActiveSection';
import { useHeaderTheme } from '../../hooks/useHeaderTheme';
import { scrollToSection } from '../../lib/scroll';
import { cn, pad } from '../../lib/utils';

/** Instrument-style section rail + scroll percentage, shown on wide viewports. */
export function ScrollRail() {
  const active = useActiveSection(SECTION_IDS);
  const theme = useHeaderTheme();
  const light = theme === 'light';
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0);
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
  }, []);

  return (
    <nav
      aria-label="Page progress"
      className={cn(
        'pointer-events-none fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 transition-colors duration-500 xl:block',
        light ? 'text-ink' : 'text-bone',
      )}
    >
      <ul className="pointer-events-auto flex flex-col items-end gap-3">
        {siteConfig.nav.map((item) => {
          const isActive = active === item.id;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => scrollToSection(item.id)}
                aria-label={`Go to ${item.label}`}
                aria-current={isActive ? 'true' : undefined}
                className="group flex h-5 items-center justify-end pr-1"
              >
                <span
                  className={cn(
                    'block h-px bg-current transition-all duration-500 ease-out',
                    isActive
                      ? 'w-6 opacity-100'
                      : 'w-3 opacity-40 group-hover:w-5 group-hover:opacity-100',
                  )}
                />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-5 text-right font-mono text-[8px] tabular-nums leading-none tracking-[0.14em] opacity-80">
        {pad(progress, 3)}%
      </p>
    </nav>
  );
}
