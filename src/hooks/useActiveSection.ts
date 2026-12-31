import { useEffect, useState } from 'react';

/**
 * Tracks which page section currently owns the reading position.
 * Uses a rAF-throttled scroll listener for accuracy across long sections.
 */
export function useActiveSection(ids: readonly string[]): string {
  const [active, setActive] = useState(ids[0] ?? '');

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const probe = window.innerHeight * 0.35;
      let current = ids[0] ?? '';

      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= probe) current = id;
      }

      const bottomReached =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 6;
      if (bottomReached && ids.length > 0) current = ids[ids.length - 1];

      setActive((prev) => (prev === current ? prev : current));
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
  }, [ids]);

  return active;
}
