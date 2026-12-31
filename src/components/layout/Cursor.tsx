import { useEffect, useRef, useState } from 'react';
import { gsap } from '../../lib/gsap';
import { cn } from '../../lib/utils';

type CursorMode = 'default' | 'link' | 'label';

/**
 * Desktop cursor: a dual-tone trailing ring with a bone core that follows the pointer
 * and flips into a labelled ink badge over controls that declare `data-cursor-label`.
 * The ring pairs a bone stroke with ink hairlines so it stays legible on ink, bone,
 * and signal grounds without relying on blend modes. Touch / coarse pointers never mount it.
 */
export function Cursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled] = useState<boolean>(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches,
  );
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [label, setLabel] = useState('');

  useEffect(() => {
    if (!enabled) return;

    document.documentElement.dataset.cursor = 'true';

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ringX = gsap.quickTo(ring, 'x', { duration: reduced ? 0.01 : 0.55, ease: 'power3.out' });
    const ringY = gsap.quickTo(ring, 'y', { duration: reduced ? 0.01 : 0.55, ease: 'power3.out' });
    const dotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power2.out' });
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power2.out' });

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      ringX(event.clientX);
      ringY(event.clientY);
      dotX(event.clientX);
      dotY(event.clientY);
      setVisible(true);
    };

    const onOver = (event: PointerEvent) => {
      const target = (event.target as Element | null)?.closest<HTMLElement>(
        'a, button, [role="button"], [data-cursor-label]',
      );
      if (!target) {
        setMode('default');
        setLabel('');
        return;
      }
      const text = target.dataset.cursorLabel?.trim();
      if (text) {
        setLabel(text.toUpperCase());
        setMode('label');
      } else {
        setLabel('');
        setMode('link');
      }
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    document.documentElement.addEventListener('pointerenter', onEnter);

    return () => {
      delete document.documentElement.dataset.cursor;
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.documentElement.removeEventListener('pointerenter', onEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isLabel = mode === 'label';

  return (
    <>
      {/* Trailing ring / label badge */}
      <div
        ref={ringRef}
        aria-hidden="true"
        style={{ opacity: visible ? 1 : 0 }}
        className="pointer-events-none fixed left-0 top-0 z-[200] transition-opacity duration-200"
      >
        <div
          className={cn(
            'absolute left-0 top-0 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-[width,height,background-color,border-color,box-shadow,scale] duration-300 ease-out',
            pressed && 'scale-[0.88]',
            mode === 'default' &&
              'size-8 border border-bone/85 bg-transparent shadow-[0_0_0_1px_rgba(10,10,9,0.55),inset_0_0_0_1px_rgba(10,10,9,0.55)]',
            mode === 'link' &&
              'size-[52px] border border-bone bg-transparent shadow-[0_0_0_1px_rgba(10,10,9,0.55),inset_0_0_0_1px_rgba(10,10,9,0.55)]',
            isLabel && 'size-[84px] border border-ink/20 bg-ink text-bone shadow-[0_10px_30px_rgba(10,10,9,0.25)]',
          )}
        >
          <span
            className={cn(
              'select-none whitespace-nowrap font-mono text-[9px] font-medium uppercase leading-none tracking-[0.14em] transition-opacity duration-200',
              isLabel ? 'opacity-100' : 'opacity-0',
            )}
          >
            {label}
          </span>
        </div>
      </div>

      {/* Leading core dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        style={{ opacity: visible && !isLabel ? 1 : 0 }}
        className="pointer-events-none fixed left-0 top-0 z-[201] transition-opacity duration-200"
      >
        <div
          className={cn(
            'absolute left-0 top-0 size-[6px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal shadow-[0_0_0_1px_rgba(10,10,9,0.65)] transition-transform duration-200',
            pressed && 'scale-75',
          )}
        />
      </div>
    </>
  );
}
