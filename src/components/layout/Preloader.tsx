import { useRef } from 'react';
import { siteConfig } from '../../config/site';
import { gsap, useGSAP } from '../../lib/gsap';
import { cn, pad } from '../../lib/utils';
import { Logo } from '../ui/Logo';
import { Stamp } from '../ui/Stamp';

interface PreloaderProps {
  /** Fired as the curtain starts lifting, so the hero can animate underneath. */
  onReveal: () => void;
  /** Fired once the curtain is fully gone. */
  onDone: () => void;
}

const LETTERS = ['N', 'E', 'X', 'U', 'S'];
const PHASES = [
  'INITIALIZING ENGINE',
  'CASTING CHROME',
  'RIGGING LIGHTS',
  'POLISHING TYPE',
  'READY',
];
const SLATS = 5;

export function Preloader({ onReveal, onDone }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const phaseRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const content = contentRef.current;
      if (!root || !content) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const slats = root.querySelectorAll<HTMLElement>('.pre-slat');
      const letters = root.querySelectorAll<HTMLElement>('.pre-letter');
      const fades = root.querySelectorAll<HTMLElement>('.pre-fade');

      const state = { value: 0 };
      let revealed = false;

      const reveal = () => {
        if (revealed) return;
        revealed = true;
        onReveal();
      };

      if (reduced) {
        if (counterRef.current) counterRef.current.textContent = '100';
        if (phaseRef.current) phaseRef.current.textContent = PHASES[PHASES.length - 1];
        if (barRef.current) gsap.set(barRef.current, { scaleX: 1 });
        gsap.set(slats, { display: 'none' });
        const reducedTl = gsap.timeline({
          delay: 0.25,
          onComplete: () => onDone(),
        });
        reducedTl
          .to(content, { opacity: 0, duration: 0.3, ease: 'power1.out', onStart: reveal })
          .to(content, { duration: 0.05 });
        return;
      }

      gsap.set(letters, { yPercent: 112 });
      gsap.set(fades, { autoAlpha: 0, y: 12 });
      gsap.set(barRef.current, { scaleX: 0 });
      gsap.set(slats, { yPercent: 0 });

      const countDuration = 1.8;
      const timeline = gsap.timeline({
        defaults: { ease: 'expo.out' },
      });

      timeline
        .to(letters, { yPercent: 0, duration: 0.95, stagger: 0.055 }, 0.05)
        .to(fades, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.06 }, 0.2)
        .to(
          barRef.current,
          {
            scaleX: 1,
            duration: countDuration,
            ease: 'power2.inOut',
          },
          0.1,
        )
        .to(
          state,
          {
            value: 100,
            duration: countDuration,
            ease: 'power2.inOut',
            onUpdate: () => {
              const value = Math.round(state.value);
              if (counterRef.current) counterRef.current.textContent = pad(value, 3);
              const phaseIndex = Math.min(PHASES.length - 1, Math.floor(value / 22));
              if (phaseRef.current) phaseRef.current.textContent = PHASES[phaseIndex];
            },
          },
          0.1,
        )
        .addLabel('exit', '+=0.12')
        .call(reveal, undefined, 'exit')
        .to(
          content,
          {
            yPercent: -7,
            autoAlpha: 0,
            duration: 0.45,
            ease: 'power2.in',
          },
          'exit',
        )
        .to(
          slats,
          {
            yPercent: -101,
            duration: 0.8,
            stagger: 0.045,
            ease: 'power4.inOut',
          },
          'exit+=0.1',
        )
        .call(onDone, undefined, 'exit+=1.12');
    },
    { scope: rootRef },
  );

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label="Loading NEXUS"
      className="fixed inset-0 z-[100] overflow-hidden"
    >
      {/* Curtain content */}
      <div
        ref={contentRef}
        className="absolute inset-0 z-10 flex flex-col bg-ink px-5 py-5 text-bone sm:px-8 md:px-10 md:py-7"
      >
        {/* Top bar */}
        <div className="pre-fade flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.22em] text-bone/70">
          <span className="text-[13px] text-bone">
            <Logo />
          </span>
          <span className="hidden sm:inline">{siteConfig.issue}</span>
          <span className="hidden md:inline">{siteConfig.creator.name}</span>
        </div>

        {/* Masthead */}
        <div className="relative flex flex-1 items-center">
          <h1
            aria-label="NEXUS"
            className="w-full font-display text-[clamp(4.6rem,22vw,23rem)] uppercase leading-[0.8] tracking-[-0.02em]"
          >
            <span className="flex items-baseline overflow-hidden pb-[0.05em]">
              {LETTERS.map((letter, index) => (
                <span
                  key={letter}
                  aria-hidden="true"
                  className={cn(
                    'pre-letter inline-block will-change-transform',
                    index === 2 && 'text-signal',
                  )}
                >
                  {letter}
                </span>
              ))}
              <span className="pre-fade ml-[0.06em] inline-block size-[0.16em] shrink-0 bg-signal" />
            </span>
          </h1>

          <div className="pre-fade pointer-events-none absolute right-0 top-[6%] sm:top-[2%]">
            <Stamp
              className="size-24 text-bone/70 sm:size-36 md:size-44 xl:size-52"
              text="SEIF ELDIN • INDEPENDENT DEVELOPER • CREATIVE TECHNOLOGIST • 2026 • "
            />
          </div>
        </div>

        {/* Counter + phase log */}
        <div className="pre-fade">
          <div className="flex items-end justify-between gap-6">
            <div className="pb-2 sm:pb-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-bone/45">
                Now loading
              </p>
              <p className="mt-2 flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-bone sm:text-[11px]">
                <span className="blink-dot size-1.5 bg-signal" aria-hidden="true" />
                <span ref={phaseRef}>{PHASES[0]}</span>
              </p>
              <p className="mt-5 hidden max-w-[240px] text-[13px] leading-relaxed text-bone/50 sm:block">
                Rigging the signal relic — chrome, glass and light are being assembled in real
                time.
              </p>
            </div>

            <div className="flex items-start gap-1.5 sm:gap-2">
              <span
                ref={counterRef}
                aria-hidden="true"
                className="font-display text-[clamp(4.6rem,12vw,11.5rem)] leading-[0.76] tracking-[-0.02em] tabular-nums"
              >
                000
              </span>
              <span className="mt-1 font-mono text-xs text-signal sm:mt-1.5" aria-hidden="true">
                %
              </span>
            </div>
          </div>

          <div className="relative mt-4 h-[2px] w-full overflow-hidden bg-bone/15" aria-hidden="true">
            <span
              ref={barRef}
              className="absolute inset-y-0 left-0 block w-full origin-left bg-signal"
            />
          </div>

          <div className="mt-4 flex items-center justify-between gap-4 font-mono text-[9px] uppercase tracking-[0.14em] text-bone/45 sm:text-[10px] sm:tracking-[0.22em]">
            <span className="sm:hidden">Relic — Chrome / Glass</span>
            <span className="hidden sm:inline">Signal Relic — Chrome / Glass / Light</span>
            <span className="shrink-0 whitespace-nowrap">© 2026 NEXUS</span>
          </div>
        </div>
      </div>

      {/* Slat curtain — hidden behind the masthead until it fades, then lifts to reveal the hero */}
      <div className="absolute inset-0 z-0 flex" aria-hidden="true">
        {Array.from({ length: SLATS }).map((_, index) => (
          <span
            key={index}
            className={cn('pre-slat h-full flex-1', index === SLATS - 1 ? 'bg-signal' : 'bg-ink')}
          />
        ))}
      </div>
    </div>
  );
}
