import { animate, useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';

interface CounterProps {
  value: number;
  duration?: number;
  className?: string;
}

/** Animated number that counts up once when scrolled into view. */
export function Counter({ value, duration = 1.7, className }: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const reduced = useReducedMotion() ?? false;

  useEffect(() => {
    const node = ref.current;
    if (!node || !inView) return;

    if (reduced || value === 0) {
      node.textContent = String(value);
      return;
    }

    const controls = animate(0, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        node.textContent = String(Math.round(latest));
      },
      onComplete: () => {
        node.textContent = String(value);
      },
    });

    return () => controls.stop();
  }, [duration, inView, reduced, value]);

  return (
    <span ref={ref} className={className} aria-hidden="true">
      0
    </span>
  );
}
