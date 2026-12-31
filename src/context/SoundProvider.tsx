import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { nexusAudio } from '../lib/audio';
import { SoundContext } from './sound';

const STORAGE_KEY = 'nexus-sound';

/**
 * Provides the ambient sound toggle. Sound starts off (respecting autoplay policies);
 * a saved preference resumes on the first user gesture.
 */
export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const enabledRef = useRef(false);

  // Resume a previously enabled soundscape after the first interaction.
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      stored = null;
    }
    if (stored !== 'on') return;

    const start = () => {
      if (enabledRef.current) return;
      enabledRef.current = true;
      setEnabled(true);
      void nexusAudio.enable();
      cleanup();
    };
    const cleanup = () => {
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
    };

    window.addEventListener('pointerdown', start);
    window.addEventListener('keydown', start);
    return cleanup;
  }, []);

  // Subtle UI ticks for every interactive element while sound is enabled.
  useEffect(() => {
    if (!enabled) return;

    const onOver = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (target?.closest?.('a, button, [data-sound]')) nexusAudio.hover();
    };
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (target?.closest?.('a, button, [data-sound]')) nexusAudio.click();
    };

    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('click', onClick, { passive: true });
    return () => {
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('click', onClick);
    };
  }, [enabled]);

  const toggle = useCallback(() => {
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);
    if (next) void nexusAudio.enable();
    else nexusAudio.disable();
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
    } catch {
      /* storage unavailable — preference simply won't persist */
    }
  }, []);

  const value = useMemo(() => ({ enabled, toggle }), [enabled, toggle]);

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}
