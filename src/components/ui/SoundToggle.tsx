import { useSound } from '../../context/sound';
import { cn } from '../../lib/utils';

const BARS = [0.45, 0.95, 0.7, 0.35];

/** Text-first sound control: four live equaliser bars + readable state. */
export function SoundToggle({ className }: { className?: string }) {
  const { enabled, toggle } = useSound();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Mute ambient sound' : 'Enable ambient sound'}
      data-cursor-label={enabled ? 'Mute' : 'Listen'}
      className={cn(
        'group inline-flex items-center gap-2.5 py-2 font-mono text-[10px] uppercase leading-none tracking-[0.2em] text-current transition-opacity duration-300 hover:opacity-70',
        className,
      )}
    >
      <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
        {BARS.map((height, index) => (
          <span
            key={index}
            className={cn(
              'w-[2px] origin-bottom bg-current transition-all duration-300',
              enabled && 'eq-bar bg-signal',
            )}
            style={{
              height: `${Math.round(height * 14)}px`,
              animationDelay: `${index * 0.13}s`,
              animationDuration: `${0.7 + index * 0.11}s`,
            }}
          />
        ))}
      </span>
      <span>
        Sound <span className={cn('text-signal', !enabled && 'text-current opacity-55')}>{enabled ? 'On' : 'Off'}</span>
      </span>
    </button>
  );
}
