import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import {
  CONSTELLATION,
  PRINCIPLES,
  TECHNOLOGIES,
  type Technology,
} from '../../data/technologies';
import { useReveal } from '../../lib/reveal';
import { cn } from '../../lib/utils';

const EASE = [0.16, 1, 0.3, 1] as const;

const rad = (degrees: number) => (degrees * Math.PI) / 180;

function polar(radius: number, angle: number) {
  return {
    x: CONSTELLATION.center + radius * Math.cos(rad(angle)),
    y: CONSTELLATION.center + radius * Math.sin(rad(angle)),
  };
}

const nodeRadius = (tech: Technology) =>
  tech.ring === 'inner' ? CONSTELLATION.innerRadius : CONSTELLATION.outerRadius;

/** Graduation marks around the outer instrument ring (every 5°, longer every 30°). */
const TICKS = Array.from({ length: 72 }, (_, index) => {
  const angle = index * 5;
  const major = angle % 30 === 0;
  const from = polar(major ? 291 : 298, angle);
  const to = polar(311, angle);
  return { angle, major, from, to };
});

/* ------------------------------------------------------------------ */
/*  Schematic (decorative SVG under the DOM nodes)                     */
/* ------------------------------------------------------------------ */

function SchematicRings({
  selected,
  reduced,
}: {
  selected: Technology;
  reduced: boolean;
}) {
  const target = polar(nodeRadius(selected), selected.angle);
  const mid = polar(nodeRadius(selected) - 14, selected.angle);

  return (
    <svg
      viewBox={`0 0 ${CONSTELLATION.size} ${CONSTELLATION.size}`}
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        <radialGradient id="tech-core-bloom" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff4a17" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#ff4a17" stopOpacity="0.07" />
          <stop offset="100%" stopColor="#ff4a17" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Crosshair axes */}
      <line x1="10" y1="320" x2="630" y2="320" stroke="rgba(237,232,220,0.09)" />
      <line x1="320" y1="10" x2="320" y2="630" stroke="rgba(237,232,220,0.09)" />
      <line x1="105" y1="105" x2="535" y2="535" stroke="rgba(237,232,220,0.05)" />
      <line x1="535" y1="105" x2="105" y2="535" stroke="rgba(237,232,220,0.05)" />

      {/* Core bloom */}
      <circle cx="320" cy="320" r="132" fill="url(#tech-core-bloom)" />

      {/* Rotating graduation ring */}
      <g className="orbit-spin">
        {TICKS.map((tick) => (
          <line
            key={tick.angle}
            x1={tick.from.x}
            y1={tick.from.y}
            x2={tick.to.x}
            y2={tick.to.y}
            stroke={tick.major ? 'rgba(237,232,220,0.5)' : 'rgba(237,232,220,0.2)'}
            strokeWidth={tick.major ? 1.2 : 0.8}
          />
        ))}
      </g>

      {/* Orbit paths */}
      <circle cx="320" cy="320" r="252" stroke="rgba(237,232,220,0.22)" />
      <circle cx="320" cy="320" r="152" stroke="rgba(237,232,220,0.22)" />

      {/* Live arcs — slow counter-rotation */}
      <g className="orbit-spin-reverse">
        <circle
          cx="320"
          cy="320"
          r="252"
          stroke="#ff4a17"
          strokeWidth="1.6"
          strokeDasharray="116 1467"
        />
        <circle
          cx="320"
          cy="320"
          r="152"
          stroke="rgba(255,74,23,0.65)"
          strokeDasharray="2 9"
          strokeWidth="1.2"
        />
        <circle cx="320" cy="320" r="202" stroke="rgba(237,232,220,0.12)" strokeDasharray="1 7" />
      </g>

      {/* Fixed reference dots on both orbits */}
      {[0, 90, 180, 270].map((angle) => {
        const p = polar(252, angle);
        return (
          <circle key={angle} cx={p.x} cy={p.y} r="2.4" fill="rgba(237,232,220,0.55)" />
        );
      })}

      {/* Connector from core to the selected instrument */}
      <motion.line
        initial={false}
        animate={{ x2: target.x, y2: target.y }}
        transition={reduced ? { duration: 0 } : { duration: 0.55, ease: EASE }}
        x1="320"
        y1="320"
        stroke="#ff4a17"
        strokeWidth="1.1"
        strokeDasharray="5 6"
      />
      <motion.circle
        initial={false}
        animate={{ cx: mid.x, cy: mid.y }}
        transition={reduced ? { duration: 0 } : { duration: 0.55, ease: EASE }}
        r="3.4"
        fill="#ff4a17"
      />

      {/* Core */}
      <circle cx="320" cy="320" r="61" fill="#0a0a09" stroke="rgba(237,232,220,0.3)" />
      <circle
        cx="320"
        cy="320"
        r="53"
        stroke="rgba(237,232,220,0.2)"
        strokeDasharray="1.5 7"
      />
      <circle
        cx="320"
        cy="320"
        r="61"
        stroke="#ff4a17"
        strokeWidth="2.4"
        strokeDasharray="30 353"
        transform="rotate(-108 320 320)"
      />
      <text
        x="320"
        y="333"
        textAnchor="middle"
        fill="#ede8dc"
        fontSize="35"
        letterSpacing="1"
        style={{ fontFamily: "'Anton', 'Arial Narrow', sans-serif" }}
      >
        NX
      </text>
      <text
        x="320"
        y="404"
        textAnchor="middle"
        fill="rgba(237,232,220,0.45)"
        fontSize="8"
        letterSpacing="2.6"
        style={{ fontFamily: "'JetBrains Mono Variable', monospace" }}
      >
        CORE
      </text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Section                                                            */
/* ------------------------------------------------------------------ */

export function Technology() {
  const scope = useReveal<HTMLElement>();
  const reduced = useReducedMotion() ?? false;

  const [selectedId, setSelectedId] = useState<string>('three');
  const selected = TECHNOLOGIES.find((tech) => tech.id === selectedId) ?? TECHNOLOGIES[0];

  return (
    <section
      ref={scope}
      id="technology"
      data-theme="dark"
      aria-labelledby="technology-title"
      className="relative isolate overflow-x-clip bg-ink text-bone"
    >
      {/* Blueprint ground */}
      <div
        aria-hidden="true"
        className="bp-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_80%_70%_at_60%_40%,black,transparent_85%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-5 top-0 h-px bg-bone/15 sm:inset-x-8 md:inset-x-10"
      />

      <div className="relative mx-auto w-full max-w-[1800px] px-5 py-20 sm:px-8 sm:py-24 md:px-10 lg:py-32">
        {/* Top index row */}
        <div className="flex items-center justify-between gap-4 border-b border-bone/15 pb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-bone/60">
          <span className="inline-flex items-center gap-2">
            <span className="size-1.5 bg-signal" aria-hidden="true" />
            02 — Technology
          </span>
          <span className="hidden text-bone/40 md:inline">Instruments / Architecture / Craft</span>
          <span className="text-bone/40">NX.02</span>
        </div>

        <div className="mt-10 grid gap-y-10 lg:mt-14 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-0">
          {/* ——————————————————— Heading ——————————————————— */}
          <div data-reveal-group className="lg:col-span-5 lg:col-start-1 lg:row-start-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-bone/45">
              (The orbital stack)
            </p>

            <h2
              id="technology-title"
              className="mt-5 font-display text-[clamp(3.5rem,7.4vw,7.4rem)] uppercase leading-[0.82] tracking-[-0.02em]"
            >
              <span className="-mb-[0.04em] block overflow-hidden pb-[0.04em]">
                <span data-mask-inner className="block">
                  THE
                </span>
              </span>
              <span className="-mb-[0.05em] block overflow-hidden pb-[0.06em]">
                <span
                  data-mask-inner
                  className="block font-serif text-[1.03em] font-normal italic leading-[0.8] tracking-[-0.02em]"
                >
                  orbital
                </span>
              </span>
              <span className="-mb-[0.04em] block overflow-hidden pb-[0.04em]">
                <span data-mask-inner className="flex items-baseline">
                  STACK<span className="text-signal">.</span>
                </span>
              </span>
            </h2>

            <p data-fade className="mt-7 max-w-[440px] text-[15px] leading-relaxed text-bone/65 sm:text-base">
              Eight instruments and two orbits around one core. Every layer of NEXUS — geometry,
              motion, interface, sound — is an intentional pick, arranged so nothing on screen is
              ornamental.
            </p>
          </div>

          {/* ——————————————————— Schematic ——————————————————— */}
          <div
            data-reveal-group
            className="order-2 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:self-center"
          >
            <div className="relative mx-auto w-full max-w-[720px]">
              {/* Figure metadata */}
              <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.22em] text-bone/40">
                <span>Fig. 02 — Orbital stack</span>
                <span>Ø 504 / 640</span>
              </div>

              <div data-spin-in className="relative mt-2 aspect-square w-full">
                <SchematicRings selected={selected} reduced={reduced} />

                {TECHNOLOGIES.map((tech) => {
                  const point = polar(nodeRadius(tech), tech.angle);
                  const isSelected = tech.id === selected.id;
                  return (
                    <button
                      key={tech.id}
                      type="button"
                      onClick={() => setSelectedId(tech.id)}
                      onMouseEnter={() => setSelectedId(tech.id)}
                      onFocus={() => setSelectedId(tech.id)}
                      aria-pressed={isSelected}
                      aria-label={`${tech.name} — ${tech.category}`}
                      data-cursor-label={isSelected ? 'Selected' : 'Inspect'}
                      style={{
                        left: `${(point.x / CONSTELLATION.size) * 100}%`,
                        top: `${(point.y / CONSTELLATION.size) * 100}%`,
                      }}
                      className={cn(
                        'absolute z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap border px-2 py-1.5 font-mono text-[9px] uppercase leading-none tracking-[0.1em] transition-[background-color,border-color,color] duration-300 sm:gap-2 sm:px-2.5 sm:py-2 sm:text-[10px]',
                        isSelected
                          ? 'border-signal bg-signal text-ink'
                          : 'border-bone/25 bg-ink/90 text-bone/80 hover:border-bone hover:text-bone',
                      )}
                    >
                      <span
                        className={cn(
                          'text-[8px] tracking-normal',
                          isSelected ? 'text-ink/60' : 'text-bone/40',
                        )}
                      >
                        {tech.index}
                      </span>
                      <span className="hidden sm:inline">{tech.name}</span>
                      <span className="sm:hidden">{tech.short}</span>
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-bone/15 pt-4 font-mono text-[9px] uppercase tracking-[0.2em] text-bone/45">
                <span className="inline-flex items-center gap-2">
                  <span className="size-1.5 bg-signal" aria-hidden="true" />
                  Core — NX
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-px w-6 bg-bone/40" aria-hidden="true" />
                  Orbits 02
                </span>
                <span>Hover or tap a node to rewire the readout</span>
              </div>
            </div>
          </div>

          {/* ——————————————————— Live readout ——————————————————— */}
          <div
            data-fade
            className="order-3 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:mt-10 lg:self-start"
          >
            <div
              id="tech-readout"
              aria-live="polite"
              className="relative border border-bone/15 bg-coal/80"
            >
              {/* Corner ticks */}
              <span aria-hidden="true" className="absolute -left-px -top-px size-2.5 border-l border-t border-signal" />
              <span aria-hidden="true" className="absolute -bottom-px -right-px size-2.5 border-b border-r border-signal" />

              <div className="flex items-center justify-between gap-4 border-b border-bone/15 px-4 py-3 font-mono text-[9px] uppercase tracking-[0.22em] text-bone/50 sm:px-5">
                <span className="inline-flex items-center gap-2">
                  <span className="blink-dot size-1.5 bg-signal" aria-hidden="true" />
                  Live readout
                </span>
                <span className="tabular-nums text-bone/70">
                  {selected.index} / 08
                </span>
              </div>

              <div className="relative min-h-[292px] p-4 sm:p-5 lg:min-h-[312px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={selected.id}
                    initial={{ opacity: 0, y: reduced ? 0 : 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduced ? 0 : -10 }}
                    transition={{ duration: reduced ? 0.01 : 0.3, ease: EASE }}
                  >
                    <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-signal">
                      {selected.category}
                    </p>
                    <h3 className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] uppercase leading-[0.95] tracking-[-0.005em]">
                      {selected.name}
                    </h3>
                    <p className="mt-3 text-[14px] leading-relaxed text-bone/65">
                      {selected.blurb}
                    </p>
                    <pre className="mt-5 overflow-x-auto whitespace-pre-wrap break-words border-l-2 border-signal bg-ink/85 px-4 py-3.5 font-mono text-[10.5px] leading-[1.8] text-bone/75 sm:text-[11px]">
                      <code>{selected.snippet}</code>
                    </pre>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* ——————————————————— Principles ——————————————————— */}
        <div data-reveal-group className="mt-20 lg:mt-28">
          <div className="flex items-center justify-between gap-4 border-b border-bone/15 pb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-bone/60">
            <span className="inline-flex items-center gap-2">
              <span className="size-1.5 bg-signal" aria-hidden="true" />
              Operating principles
            </span>
            <span className="text-bone/40">A — D / The method</span>
          </div>

          <ol className="grid gap-px border-b border-bone/15 bg-bone/15 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((principle, index) => (
              <li
                key={principle.index}
                data-fade
                className="flex flex-col bg-ink p-5 sm:p-6 lg:p-7"
              >
                <div className="flex items-center gap-4">
                  <span className="font-serif text-[3.4rem] italic leading-[0.8] text-signal">
                    {principle.index}
                  </span>
                  <span className="h-px flex-1 bg-bone/15" aria-hidden="true" />
                  <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-bone/40">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-7 font-display text-[1.6rem] uppercase leading-none tracking-[0.005em]">
                  {principle.title}
                </h3>
                <p className="mt-3 text-[14px] leading-relaxed text-bone/60">{principle.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
