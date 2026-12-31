import { cn } from '../../lib/utils';

/**
 * NEXUS lockup: a vermilion square holding the N + Anton wordmark.
 * Scales with the inherited font-size, so wrap it in any text-size utility.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 leading-none', className)}>
      <span
        aria-hidden="true"
        className="grid size-[1.55em] shrink-0 place-items-center bg-signal pt-[0.08em] font-display text-[0.95em] leading-none text-ink"
      >
        N
      </span>
      <span className="font-display text-[1.38em] uppercase leading-none tracking-[0.035em]">
        NEXUS
      </span>
    </span>
  );
}
