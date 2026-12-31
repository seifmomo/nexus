import { ArrowUpRight } from 'lucide-react';
import type { MouseEvent, ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { Magnetic } from './Magnetic';

type Variant = 'signal' | 'ink' | 'outline-light' | 'outline-dark';
type Size = 'sm' | 'md' | 'lg';

interface ArrowButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  external?: boolean;
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  trailingIcon?: ReactNode;
  magnetic?: boolean;
  fullWidth?: boolean;
  className?: string;
  ariaLabel?: string;
  /** Use a native button without submit behaviour. */
  type?: 'button';
}

const VARIANTS: Record<Variant, string> = {
  signal: 'border-signal bg-signal text-ink hover:border-bone hover:bg-bone',
  ink: 'border-ink bg-ink text-bone hover:border-bone hover:bg-bone hover:text-ink',
  'outline-light': 'border-bone/35 bg-transparent text-bone hover:border-bone hover:bg-bone hover:text-ink',
  'outline-dark': 'border-ink/35 bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-bone',
};

const SIZES: Record<Size, string> = {
  sm: 'gap-4 px-4 py-2.5 text-[10px] tracking-[0.16em]',
  md: 'gap-6 px-5 py-3.5 text-[11px] tracking-[0.16em] sm:px-6 sm:py-4',
  lg: 'gap-8 px-6 py-4 text-[11px] tracking-[0.18em] sm:px-8 sm:py-[1.15rem] sm:text-xs',
};

/**
 * Sharp-edged editorial action: mono label, optional leading glyph and an
 * arrow that leaves the frame on hover. No pills, no rounded corners.
 */
export function ArrowButton({
  children,
  href,
  onClick,
  external = false,
  variant = 'signal',
  size = 'md',
  icon,
  trailingIcon,
  magnetic = true,
  fullWidth = false,
  className,
  ariaLabel,
  type = 'button',
}: ArrowButtonProps) {
  const classes = cn(
    'group relative inline-flex items-center justify-between border font-mono font-medium uppercase leading-none transition-[background-color,border-color,color] duration-300 ease-out',
    VARIANTS[variant],
    SIZES[size],
    fullWidth && 'w-full',
    className,
  );

  const content = (
    <>
      <span className="relative z-10 inline-flex items-center gap-2.5">
        {icon ? <span className="shrink-0">{icon}</span> : null}
        {children}
      </span>
      <span className="relative z-10 inline-flex shrink-0 items-center" aria-hidden="true">
        {trailingIcon ?? (
          <ArrowUpRight
            size={size === 'sm' ? 14 : 16}
            strokeWidth={1.8}
            className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        )}
      </span>
    </>
  );

  const control =
    href !== undefined ? (
      <a
        href={href}
        onClick={onClick}
        aria-label={ariaLabel}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className={classes}
      >
        {content}
      </a>
    ) : (
      <button type={type} onClick={onClick} aria-label={ariaLabel} className={classes}>
        {content}
      </button>
    );

  if (!magnetic) return control;

  return (
    <Magnetic strength={0.16} className={cn('inline-block', fullWidth && 'w-full')}>
      {control}
    </Magnetic>
  );
}
