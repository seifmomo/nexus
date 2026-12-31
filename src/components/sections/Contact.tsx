import { ArrowDown, ArrowUpRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import { siteConfig } from '../../config/site';
import { useReveal } from '../../lib/reveal';
import { LinkedInIcon, StarMark } from '../ui/icons';
import { Stamp } from '../ui/Stamp';

/* ------------------------------------------------------------------ */
/*  Concentric orbit artwork                                           */
/* ------------------------------------------------------------------ */

function OrbitLines() {
  return (
    <svg
      viewBox="0 0 800 800"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="h-full w-full"
    >
      <circle cx="400" cy="400" r="392" stroke="rgba(10,10,9,0.2)" />
      <circle cx="400" cy="400" r="326" stroke="rgba(10,10,9,0.26)" />
      <circle cx="400" cy="400" r="258" stroke="rgba(10,10,9,0.34)" strokeDasharray="2 10" />
      <circle cx="400" cy="400" r="186" stroke="rgba(10,10,9,0.24)" />
      <circle cx="400" cy="400" r="116" stroke="rgba(10,10,9,0.4)" />
      <circle cx="400" cy="400" r="54" fill="#0a0a09" />

      {/* Slow orbital traffic */}
      <g className="contact-orbit">
        <circle
          cx="400"
          cy="400"
          r="326"
          stroke="#0a0a09"
          strokeWidth="2"
          strokeDasharray="70 1978"
        />
        <circle cx="400" cy="74" r="11" fill="#0a0a09" />
        <circle cx="400" cy="142" r="4" fill="#0a0a09" />
      </g>
      <g className="contact-orbit-reverse">
        <circle cx="142" cy="400" r="6" fill="#0a0a09" />
        <circle cx="400" cy="592" r="3.5" fill="#0a0a09" />
      </g>

      {/* Crosshair registration */}
      <line x1="8" y1="400" x2="792" y2="400" stroke="rgba(10,10,9,0.14)" />
      <line x1="400" y1="8" x2="400" y2="792" stroke="rgba(10,10,9,0.14)" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Section                                                            */
/* ------------------------------------------------------------------ */

export function Contact() {
  const scope = useReveal<HTMLElement>();

  return (
    <section
      ref={scope}
      id="contact"
      data-theme="light"
      data-header-surface="signal"
      aria-labelledby="contact-title"
      className="section-signal relative isolate overflow-hidden bg-signal text-ink"
    >
      {/* Concentric orbits — sit behind the headline, partially cropped */}
      <div
        data-spin-in
        aria-hidden="true"
        className="pointer-events-none absolute -right-[58%] top-[21%] aspect-square w-[124%] sm:-right-[32%] sm:top-[22%] sm:w-[86%] lg:right-[-7%] lg:top-1/2 lg:w-[64%] lg:-translate-y-[54%] xl:right-[-3%] xl:w-[58%]"
      >
        <OrbitLines />
      </div>

      <div
        data-reveal-group
        className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1800px] flex-col px-5 pb-10 pt-24 sm:px-8 sm:pb-12 sm:pt-28 md:px-10 lg:pb-14"
      >
        {/* Index row */}
        <div
          data-rule
          className="flex items-center justify-between gap-4 border-b border-ink/30 pb-4 font-mono text-[10px] uppercase tracking-[0.22em]"
        >
          <span className="inline-flex items-center gap-2">
            <span className="size-1.5 bg-ink" aria-hidden="true" />
            04 — Contact
          </span>
          <span className="hidden md:inline">Open a channel</span>
          <span>NX.04 / End of issue</span>
        </div>

        {/* Rotating seal */}
        <div
          data-spin-in
          className="pointer-events-none absolute right-5 top-36 hidden md:block sm:right-8 lg:right-10 lg:top-40"
        >
          <Stamp
            className="size-28 text-ink lg:size-36 xl:size-40"
            text="LET'S GO BEYOND • SEIF ELDIN • NEXUS • 2026 • OPEN FOR PROJECTS • "
          />
        </div>

        {/* Masthead */}
        <div className="flex flex-1 flex-col justify-center pt-10 sm:pt-12 lg:pt-10">
          <h2
            id="contact-title"
            aria-label="Let's go beyond."
            className="font-display text-[clamp(4.4rem,16.4vw,16.4rem)] uppercase leading-[0.8] tracking-[-0.025em]"
          >
            <span className="-mb-[0.04em] block overflow-hidden pb-[0.05em]">
              <span data-mask-inner className="flex items-baseline gap-[0.05em]">
                <span>LET&rsquo;S</span>
                <span className="font-serif text-[0.86em] font-normal normal-case italic leading-[0.8] tracking-[-0.02em]">
                  go
                </span>
              </span>
            </span>
            <span className="-mb-[0.04em] block overflow-hidden pb-[0.04em]">
              <span data-mask-inner className="flex items-baseline">
                BEYOND<span>.</span>
              </span>
            </span>
          </h2>

          {/* Copy + LinkedIn block */}
          <div className="mt-10 grid gap-8 sm:mt-12 lg:mt-14 lg:grid-cols-12 lg:items-end lg:gap-6">
            <div data-fade className="lg:col-span-5">
              <p className="max-w-[420px] text-[16px] leading-relaxed text-ink/80 sm:text-[17px]">
                Have an idea worth building properly? I take on a small number of projects each
                season — bring the ambition, and I&rsquo;ll bring the craft.
              </p>
              <p className="mt-5 inline-flex items-center gap-2.5 border-b border-ink/40 pb-1.5 font-mono text-[10px] uppercase tracking-[0.2em]">
                <span className="blink-dot size-1.5 bg-ink" aria-hidden="true" />
                {siteConfig.creator.availability}
              </p>
            </div>

            <div data-fade className="lg:col-span-6 lg:col-start-7 xl:col-span-5 xl:col-start-8">
              <a
                href={siteConfig.creator.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor-label="Say hello"
                aria-label="Connect with Seif Eldin on LinkedIn (opens in a new tab)"
                className="group relative block overflow-hidden bg-ink p-5 text-bone transition-colors duration-500 hover:bg-coal focus-ink sm:p-7 lg:ml-auto lg:max-w-[460px]"
              >
                <span className="flex items-center justify-between gap-4 font-mono text-[9px] uppercase tracking-[0.22em] text-bone/55">
                  <span className="inline-flex items-center gap-2">
                    <span className="size-1.5 bg-signal" aria-hidden="true" />
                    Direct line — no forms
                  </span>
                  <span className="hidden sm:inline">New tab ↗</span>
                </span>

                <p className="mt-6 font-display text-[clamp(2rem,3.2vw,2.9rem)] uppercase leading-[0.92]">
                  Connect on
                  <br />
                  <span className="text-signal">LinkedIn.</span>
                </p>

                <p className="mt-4 max-w-[330px] text-[14px] leading-relaxed text-bone/65">
                  The fastest way to reach me. Real projects, real conversations — tell me what
                  you want to push beyond.
                </p>

                <span className="mt-6 flex items-center justify-between gap-4 border-t border-bone/15 pt-5">
                  <span className="inline-flex min-w-0 items-center gap-3 font-mono text-[10px] uppercase tracking-[0.16em] sm:text-[11px]">
                    <LinkedInIcon size={18} className="shrink-0 text-signal" />
                    <span className="truncate">Seif Eldin — LinkedIn</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="grid size-11 shrink-0 place-items-center bg-signal text-ink transition-[transform,background-color,color] duration-500 ease-out group-hover:rotate-45 group-hover:bg-bone"
                  >
                    <ArrowUpRight size={20} strokeWidth={1.8} />
                  </span>
                </span>
              </a>
            </div>
          </div>

          {/* Instrument sign-off */}
          <div
            data-fade
            className="mt-12 flex items-center justify-between gap-4 border-t border-ink/30 pt-4 font-mono text-[9px] uppercase tracking-[0.22em] sm:text-[10px] lg:mt-16"
          >
            <span>End of transmission — {siteConfig.issue}</span>
            <span className="inline-flex items-center gap-2.5">
              <span className="hidden sm:inline">Colophon follows</span>
              <ArrowDown size={14} strokeWidth={1.7} className="drift-y" aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>

      {/* Marquee hand-off into the footer */}
      <div
        aria-hidden="true"
        className="marquee relative z-10 border-t border-ink bg-ink py-3.5 text-bone"
      >
        <div className="marquee-track" style={{ '--marquee-duration': '30s' } as CSSProperties}>
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {[0, 1, 2].map((item) => (
                <span
                  key={item}
                  className="flex items-center gap-7 whitespace-nowrap pr-7 font-serif text-[clamp(1.5rem,2.8vw,2.4rem)] italic leading-none"
                >
                  Let&rsquo;s build something extraordinary
                  <StarMark size={18} className="not-italic text-signal" />
                  <span className="font-display text-[0.82em] uppercase not-italic tracking-[0.02em] text-bone/90">
                    Start a conversation
                  </span>
                  <StarMark size={18} className="not-italic text-signal" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
