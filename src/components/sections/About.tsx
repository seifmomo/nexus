import { ArrowUpRight } from 'lucide-react';
import { siteConfig } from '../../config/site';
import { CAPABILITIES } from '../../data/content';
import { useReveal } from '../../lib/reveal';
import { createRandom } from '../../lib/utils';
import { LinkedInIcon } from '../ui/icons';
import { Stamp } from '../ui/Stamp';

/** Deterministic barcode bars for the poster plate. */
const BARCODE = (() => {
  const random = createRandom(431);
  return Array.from({ length: 36 }, () => 1 + Math.floor(random() * 3));
})();

const FACTS: Array<[string, string]> = [
  ['Discipline', 'Real-time 3D / Interface / Motion'],
  ['Mode', 'Independent — worldwide'],
  ['Status', siteConfig.creator.availability],
  ['Issue', siteConfig.issue],
];

function Poster() {
  return (
    <div data-reveal-group className="lg:sticky lg:top-24 lg:self-start">
      <div data-wipe>
        <div className="relative isolate aspect-[4/5] overflow-hidden bg-signal text-ink sm:aspect-[4/4.3] lg:aspect-[3/4.15]">
          {/* Orbit motif */}
          <svg
            aria-hidden="true"
            fill="none"
            viewBox="0 0 200 200"
            className="pointer-events-none absolute -right-[24%] -top-[16%] h-[76%] w-[76%]"
          >
            <circle cx="100" cy="100" r="94" stroke="rgba(10,10,9,0.3)" />
            <circle cx="100" cy="100" r="68" stroke="rgba(10,10,9,0.22)" strokeDasharray="2 6" />
            <circle cx="100" cy="100" r="42" stroke="rgba(10,10,9,0.3)" />
            <circle cx="100" cy="100" r="16" fill="rgba(10,10,9,0.92)" />
            <circle cx="100" cy="6" r="3.5" fill="#0a0a09" />
          </svg>

          {/* Frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 border border-ink/25 sm:inset-3.5"
          />

          <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-6 lg:p-7">
            {/* Plate header */}
            <div className="flex items-center justify-between gap-4 font-mono text-[9px] font-medium uppercase tracking-[0.2em]">
              <span>NEXUS — Creator Series</span>
              <span>Plate 01 / Vol. 01</span>
            </div>

            {/* Masthead type */}
            <div className="py-4">
              <p className="mb-3 flex items-center gap-2 font-mono text-[9px] font-medium uppercase tracking-[0.24em] sm:mb-5">
                <span className="inline-block h-px w-7 bg-ink" aria-hidden="true" />
                Independent developer
              </p>
              <p
                aria-hidden="true"
                className="font-display text-[clamp(4.8rem,12.2vw,12.5rem)] uppercase leading-[0.78] tracking-[-0.025em]"
              >
                SEIF
              </p>
              <p
                aria-hidden="true"
                className="text-outline-ink-strong -mt-[0.015em] font-display text-[clamp(4.8rem,12.2vw,12.5rem)] uppercase leading-[0.78] tracking-[-0.025em]"
              >
                ELDIN
              </p>
              <span className="sr-only">Seif Eldin</span>
            </div>

            {/* Plate footer */}
            <div className="flex items-end justify-between gap-4">
              <div className="min-w-0">
                <p className="font-mono text-[9px] font-medium uppercase leading-relaxed tracking-[0.2em]">
                  Independent Developer
                  <br />
                  &amp; Creative Technologist
                </p>

                {/* Barcode */}
                <div className="mt-4 flex h-7 items-stretch gap-[2px]" aria-hidden="true">
                  {BARCODE.map((width, index) => (
                    <span
                      key={index}
                      className="block bg-ink"
                      style={{ width: `${width}px` }}
                    />
                  ))}
                </div>
                <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.2em] text-ink/70">
                  NX-01-2026-SE — 001 / 001
                </p>
              </div>

              <Stamp
                className="size-24 shrink-0 text-ink sm:size-28 lg:size-24 xl:size-32"
                text="SEIF ELDIN • CREATOR SERIES • NEXUS • 2026 • INDEPENDENT • "
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-4 font-mono text-[9px] uppercase tracking-[0.22em] text-ink/50">
        <span>Plate 01 — The creator poster</span>
        <span className="hidden sm:inline">Screenprint / 2 colours</span>
      </div>
    </div>
  );
}

export function About() {
  const scope = useReveal<HTMLElement>();

  return (
    <section
      ref={scope}
      id="about"
      data-theme="light"
      aria-labelledby="about-title"
      className="relative isolate overflow-x-clip bg-bone text-ink"
    >
      {/* Paper grain */}
      <div
        aria-hidden="true"
        className="paper-fiber pointer-events-none absolute inset-0 opacity-40"
      />

      <div className="relative mx-auto w-full max-w-[1800px] px-5 py-20 sm:px-8 sm:py-24 md:px-10 lg:py-32">
        {/* Top index row */}
        <div className="flex items-center justify-between gap-4 border-b border-ink/15 pb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-ink/60">
          <span className="inline-flex items-center gap-2">
            <span className="size-1.5 bg-signal" aria-hidden="true" />
            03 — About
          </span>
          <span className="hidden text-ink/40 md:inline">The creator / Behind the issue</span>
          <span className="text-ink/40">NX.03</span>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-y-12 lg:mt-14 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-0">
          {/* ——————————————————— Poster ——————————————————— */}
          <div className="lg:col-span-5 lg:col-start-1 lg:row-start-1">
            <Poster />
          </div>

          {/* ——————————————————— Profile spread ——————————————————— */}
          <div
            data-reveal-group
            className="lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:pl-4 xl:pl-8"
          >
            <p className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.24em] text-ink/50">
              <span className="size-1.5 bg-signal" aria-hidden="true" />
              (The human behind NEXUS)
            </p>

            <h2
              id="about-title"
              aria-label={siteConfig.creator.tagline}
              className="mt-5 font-serif text-[clamp(2.3rem,4.6vw,4.9rem)] leading-[0.98] tracking-[-0.015em] text-ink"
            >
              <span className="-mb-[0.08em] block overflow-hidden pb-[0.08em]">
                <span data-mask-inner className="block">
                  Turning ideas
                </span>
              </span>
              <span className="-mb-[0.08em] block overflow-hidden pb-[0.08em]">
                <span data-mask-inner className="block">
                  into{' '}
                  <em className="font-serif italic text-signal">extraordinary</em>
                </span>
              </span>
              <span className="-mb-[0.08em] block overflow-hidden pb-[0.08em]">
                <span data-mask-inner className="block">
                  digital experiences.
                </span>
              </span>
            </h2>

            {/* Bio + facts */}
            <div className="mt-9 grid gap-8 border-t border-ink/15 pt-7 sm:grid-cols-[1.25fr_0.75fr] sm:gap-10">
              <div data-fade className="space-y-4 text-[15px] leading-relaxed text-ink/72 sm:text-base">
                <p>
                  I&rsquo;m <strong className="font-semibold text-ink">Seif Eldin</strong> — an
                  independent developer and creative technologist working where design, code and
                  motion meet. NEXUS is my working manifesto: a place to test how far a browser
                  can be pushed without losing clarity.
                </p>
                <p>
                  From first concept to final frame, I build the whole picture — real-time 3D,
                  interfaces that answer back, and the systems that keep them fast. One point of
                  view, no hand-offs, no templates.
                </p>
              </div>

              <dl
                data-fade
                className="space-y-3.5 font-mono text-[9px] uppercase tracking-[0.18em] sm:border-l sm:border-ink/15 sm:pl-6 xl:pr-10"
              >
                {FACTS.map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-ink/45">{label}</dt>
                    <dd className="mt-1 leading-relaxed text-ink/85">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Capability register */}
            <div className="mt-11">
              <div className="flex items-center justify-between gap-4 border-b border-ink pb-3 font-mono text-[10px] uppercase tracking-[0.22em]">
                <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.22em]">
                  Capabilities
                </h3>
                <span className="text-ink/45">Register 01 — 04</span>
              </div>

              <ul>
                {CAPABILITIES.map((capability) => (
                  <li key={capability.index} data-fade className="border-b border-ink/15">
                    <div className="group flex items-center gap-4 py-4 sm:gap-6">
                      <span className="w-5 shrink-0 font-mono text-[10px] tracking-[0.18em] text-ink/45 transition-colors duration-300 group-hover:text-signal">
                        {capability.index}
                      </span>
                      <span className="min-w-0 flex-1 font-display text-[clamp(1.45rem,2.5vw,2.25rem)] uppercase leading-[0.95] tracking-[-0.005em] transition-transform duration-500 ease-out group-hover:translate-x-1.5">
                        {capability.label}
                      </span>
                      <span className="hidden shrink-0 font-mono text-[9px] uppercase tracking-[0.18em] text-ink/50 sm:inline">
                        {capability.note}
                      </span>
                      <ArrowUpRight
                        size={16}
                        strokeWidth={1.7}
                        aria-hidden="true"
                        className="shrink-0 text-ink/35 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Signature */}
            <div data-fade className="mt-9 flex items-end justify-between gap-6">
              <div>
                <p className="font-serif text-[2.7rem] italic leading-none tracking-[-0.01em]">
                  Seif Eldin
                </p>
                <p className="mt-2.5 font-mono text-[9px] uppercase tracking-[0.22em] text-ink/50">
                  Author of NEXUS — Vol. 01 / 2026
                </p>
              </div>
              <span
                aria-hidden="true"
                className="mb-1 hidden h-px flex-1 max-w-[140px] bg-ink/20 sm:block"
              />
              <span className="mb-1 hidden font-serif text-2xl italic text-ink/40 sm:block">
                N° 001
              </span>
            </div>

            {/* LinkedIn flip bar */}
            <div data-fade className="mt-8">
              <a
                href={siteConfig.creator.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor-label="LinkedIn"
                aria-label="Connect with Seif Eldin on LinkedIn (opens in a new tab)"
                className="group relative block overflow-hidden border border-ink bg-ink text-bone"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 translate-y-full bg-signal transition-transform duration-[600ms] ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0"
                />
                <span className="relative z-10 flex items-center justify-between gap-4 px-4 py-4 sm:px-6 sm:py-5">
                  <span className="flex min-w-0 items-center gap-4">
                    <LinkedInIcon
                      size={24}
                      className="shrink-0 text-signal transition-colors duration-300 group-hover:text-ink group-focus-visible:text-ink"
                    />
                    <span className="min-w-0">
                      <span className="block truncate font-display text-[1.35rem] uppercase leading-none tracking-[0.01em] transition-colors duration-300 group-hover:text-ink group-focus-visible:text-ink sm:text-[1.75rem]">
                        Connect on LinkedIn
                      </span>
                      <span className="mt-1.5 block truncate font-mono text-[9px] uppercase tracking-[0.2em] text-bone/55 transition-colors duration-300 group-hover:text-ink/75 group-focus-visible:text-ink/75">
                        in/seif-eldin-mohamed — opens in a new tab
                      </span>
                    </span>
                  </span>

                  <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center border border-bone/25 transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-bone group-focus-visible:border-ink group-focus-visible:bg-ink group-focus-visible:text-bone sm:size-12"
                  >
                    <ArrowUpRight
                      size={18}
                      strokeWidth={1.7}
                      className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
