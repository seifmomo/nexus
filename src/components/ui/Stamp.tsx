import { useId } from 'react';
import { cn } from '../../lib/utils';

interface StampProps {
  /** Circular text set along the outer path. */
  text?: string;
  /** Secondary line set on the inner ring (optional). */
  innerText?: string;
  spin?: boolean;
  reverse?: boolean;
  className?: string;
}

/**
 * Rotating atelier seal: circular mono text on a path with a four-point star
 * at its centre. Inherits `currentColor`, so it works on ink, bone and signal.
 */
export function Stamp({
  text = 'INDEPENDENT DEVELOPER & CREATIVE TECHNOLOGIST • SEIF ELDIN • ',
  innerText,
  spin = true,
  reverse = false,
  className,
}: StampProps) {
  const rawId = useId();
  const pathId = `stamp-path-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const innerId = `stamp-inner-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <svg
      viewBox="0 0 120 120"
      className={cn('block', className)}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <path
          id={pathId}
          d="M 60,60 m -45,0 a 45,45 0 1,1 90,0 a 45,45 0 1,1 -90,0"
          fill="none"
        />
        {innerText ? (
          <path
            id={innerId}
            d="M 60,60 m -33,0 a 33,33 0 1,0 66,0 a 33,33 0 1,0 -66,0"
            fill="none"
          />
        ) : null}
      </defs>

      <g
        className={cn(spin && (reverse ? 'stamp-spin-reverse' : 'stamp-spin'))}
        style={{ transformOrigin: '60px 60px' }}
      >
        <text
          fill="currentColor"
          fontSize="8.4"
          fontWeight="600"
          letterSpacing="1.35"
          style={{ fontFamily: "'JetBrains Mono Variable', monospace" }}
        >
          <textPath href={`#${pathId}`} startOffset="0">
            {text}
          </textPath>
        </text>
        {innerText ? (
          <text
            fill="currentColor"
            fontSize="7"
            fontWeight="500"
            letterSpacing="1.7"
            style={{ fontFamily: "'JetBrains Mono Variable', monospace" }}
          >
            <textPath href={`#${innerId}`} startOffset="0">
              {innerText}
            </textPath>
          </text>
        ) : null}
      </g>

      <g transform="translate(60 60)">
        <path
          d="M0 -11c.5 6.3 4.2 10 11 11-6.8 1-10.5 4.7-11 11-.5-6.3-4.2-10-11-11 6.8-1 10.5-4.7 11-11Z"
          fill="currentColor"
        />
      </g>
    </svg>
  );
}
