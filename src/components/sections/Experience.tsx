import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Minus, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { EXPERIENCES, STATS, type SceneKind } from '../../data/content';
import { useReveal } from '../../lib/reveal';
import { cn } from '../../lib/utils';
import { ExperienceCanvas } from '../three/ExperienceCanvas';
import { Counter } from '../ui/Counter';

const EASE = [0.16, 1, 0.3, 1] as const;

export function Experience({ paused = false }: { paused?: boolean }) {
  const scope = useReveal<HTMLElement>();
  const chamberRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion() ?? false;

  const [activeId, setActiveId] = useState<SceneKind>('worlds');
  const [inView, setInView] = useState(false);

  const activeIndex = EXPERIENCES.findIndex((chapter) => chapter.id === activeId);
  const active = EXPERIENCES[activeIndex] ?? EXPERIENCES[0];

  const select = (id: SceneKind) => setActiveId(id);
  const step = (direction: 1 | -1) => {
    const next = (activeIndex + direction + EXPERIENCES.length) % EXPERIENCES.length;
    setActiveId(EXPERIENCES[next].id);
  };

  useEffect(() => {
    const node = chamberRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.08 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={scope}
      id="experience"
      data-theme="light"
      aria-labelledby="experience-title"
      className="relative isolate overflow-x-clip bg-bone text-ink"
    >
      {/* Paper grid backdrop */}
      <div
        aria-hidden="true"
        className="paper-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
      />

      <div className="relative mx-auto w-full max-w-[1800px] px-5 py-20 sm:px-8 sm:py-24 md:px-10 lg:py-32">
        <div className="grid gap-y-9 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-0">
          {/* ——————————————————— Heading ——————————————————— */}
          <div
            data-reveal-group
            className="order-1 lg:col-span-5 lg:col-start-1 lg:row-start-1"
          >
            <div className="flex items-center justify-between gap-4 border-b border-ink/15 pb-4 font-mono text-[10px] uppercase tracking-[0.22em]">
              <span className="inline-flex items-center gap-2">
                <span className="size-1.5 bg-signal" aria-hidden="true" />
                01 — Experience
              </span>
              <span className="text-ink/45">Index of work</span>
            </div>

            <h2
              id="experience-title"
              className="mt-7 font-display text-[clamp(3.6rem,8.2vw,8rem)] uppercase leading-[0.82] tracking-[-0.02em]"
            >
              <span className="-mb-[0.04em] block overflow-hidden pb-[0.04em]">
                <span data-mask-inner className="block">
                  THREE
                </span>
              </span>
              <span className="-mb-[0.05em] block overflow-hidden pb-[0.06em]">
                <span
                  data-mask-inner
                  className="block font-serif text-[1.02em] font-normal italic leading-[0.8] tracking-[-0.02em]"
                >
                  living
                </span>
              </span>
              <span className="-mb-[0.04em] block overflow-hidden pb-[0.04em]">
                <span data-mask-inner className="flex items-baseline">
                  EXHIBITS<span className="text-signal">.</span>
                </span>
              </span>
            </h2>

            <p data-fade className="mt-7 max-w-[430px] text-[15px] leading-relaxed text-ink/70 sm:text-base">
              Not a grid of thumbnails — three ways of working, each with its own room you can
              study in real time. Choose a chapter on the left and the viewing chamber changes
              around it.
            </p>

            <p
              data-fade
              className="mt-5 hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/50 lg:inline-flex"
            >
              <span className="h-px w-8 bg-ink/30" aria-hidden="true" />
              Rendered live — not a video
            </p>
          </div>

          {/* ——————————————————— Viewing chamber ——————————————————— */}
          <div
            ref={chamberRef}
            className="order-2 lg:sticky lg:top-24 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:self-start"
          >
            <div data-wipe className="relative">
              {/* Chamber */}
              <div className="group relative isolate h-[clamp(330px,58svh,490px)] overflow-hidden border border-ink bg-ink text-bone lg:h-[clamp(440px,64vh,620px)]">
                <ExperienceCanvas mode={active.id} active={inView && !paused} reduced={reduced} />

                {/* Registration corners */}
                <span aria-hidden="true" className="pointer-events-none absolute left-2 top-2 z-10 size-3 border-l border-t border-bone/45" />
                <span aria-hidden="true" className="pointer-events-none absolute right-2 top-2 z-10 size-3 border-r border-t border-bone/45" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 z-10 size-3 border-b border-l border-bone/45" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 z-10 size-3 border-b border-r border-bone/45" />

                {/* Top instrument bar */}
                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-4 p-4 font-mono text-[9px] uppercase tracking-[0.2em] sm:p-5">
                  <span className="inline-flex items-center gap-2 text-bone/80">
                    <span className="blink-dot size-1.5 bg-signal" aria-hidden="true" />
                    Viewing chamber
                  </span>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={active.id}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: reduced ? 0.01 : 0.3, ease: EASE }}
                      className="text-bone/60"
                    >
                      {active.sceneCode}
                    </motion.span>
                  </AnimatePresence>
                </div>

                {/* Ghost figure index */}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={active.id}
                    aria-hidden="true"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: reduced ? 0.01 : 0.45, ease: EASE }}
                    className="pointer-events-none absolute right-5 top-12 z-[5] font-serif text-[clamp(4rem,7vw,6rem)] italic leading-none text-bone/20 sm:right-7 sm:top-14"
                  >
                    {active.index}
                  </motion.span>
                </AnimatePresence>

                {/* Bottom caption + controls */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 bg-gradient-to-t from-ink via-ink/75 to-transparent p-4 pt-20 sm:p-6 sm:pt-24">
                  <div className="min-w-0">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={active.id}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: reduced ? 0.01 : 0.4, ease: EASE }}
                      >
                        <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-bone/55">
                          {active.figure} — {active.kicker}
                        </p>
                        <p className="mt-2 font-display text-[clamp(1.9rem,3.6vw,3rem)] uppercase leading-[0.9] tracking-[-0.005em]">
                          {active.sceneName}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      aria-label="Previous exhibit"
                      data-cursor-label="Prev"
                      className="grid size-9 place-items-center border border-bone/25 text-bone transition-colors duration-300 hover:border-signal hover:bg-signal hover:text-ink sm:size-10"
                    >
                      <ArrowLeft size={15} strokeWidth={1.7} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      aria-label="Next exhibit"
                      data-cursor-label="Next"
                      className="grid size-9 place-items-center border border-bone/25 text-bone transition-colors duration-300 hover:border-signal hover:bg-signal hover:text-ink sm:size-10"
                    >
                      <ArrowRight size={15} strokeWidth={1.7} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Chamber footplate */}
              <div className="flex items-center justify-between gap-4 border-x border-b border-ink bg-ink px-4 py-2.5 font-mono text-[9px] uppercase tracking-[0.2em] text-bone/50">
                <span>Exhibit {active.index} / 03</span>
                <span className="hidden sm:inline">Move cursor — parallax</span>
                <span className="text-signal">Signal / Relic</span>
              </div>
            </div>
          </div>

          {/* ——————————————————— Chapter index ——————————————————— */}
          <div className="order-3 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:mt-10 lg:self-start">
            <div className="mb-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.22em] text-ink/45">
              <span>(Select a chapter)</span>
              <span>
                {active.index} / 03
              </span>
            </div>

            <ol className="border-t border-ink/20">
              {EXPERIENCES.map((chapter) => {
                const isActive = chapter.id === activeId;
                return (
                  <li key={chapter.id} className="border-b border-ink/15">
                    <h3>
                      <button
                        type="button"
                        onClick={() => select(chapter.id)}
                        aria-expanded={isActive}
                        aria-controls={`chapter-panel-${chapter.id}`}
                        data-cursor-label={isActive ? 'Now viewing' : 'View scene'}
                        className="group flex w-full items-center gap-4 py-4 text-left sm:gap-5 sm:py-5"
                      >
                        <span
                          className={cn(
                            'w-5 shrink-0 font-mono text-[10px] tracking-[0.18em] transition-colors duration-300',
                            isActive ? 'text-signal' : 'text-ink/40',
                          )}
                        >
                          {chapter.index}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span
                            className={cn(
                              'block font-display text-[clamp(1.75rem,3.1vw,2.7rem)] uppercase leading-[0.95] tracking-[-0.005em] transition-[color,transform] duration-500 ease-out',
                              isActive
                                ? 'text-ink'
                                : 'text-ink/40 group-hover:translate-x-1 group-hover:text-ink',
                            )}
                          >
                            {chapter.title}
                          </span>
                          <span className="mt-1.5 block font-mono text-[9px] uppercase tracking-[0.2em] text-ink/50">
                            {chapter.kicker}
                          </span>
                        </span>

                        <span
                          aria-hidden="true"
                          className={cn(
                            'grid size-8 shrink-0 place-items-center border transition-all duration-300 sm:size-9',
                            isActive
                              ? 'border-signal bg-signal text-ink'
                              : 'border-ink/20 text-ink/55 group-hover:border-ink group-hover:text-ink',
                          )}
                        >
                          {isActive ? (
                            <Minus size={14} strokeWidth={1.8} />
                          ) : (
                            <Plus size={14} strokeWidth={1.8} />
                          )}
                        </span>
                      </button>
                    </h3>

                    <AnimatePresence initial={false}>
                      {isActive ? (
                        <motion.div
                          id={`chapter-panel-${chapter.id}`}
                          key="panel"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            duration: reduced ? 0.01 : 0.5,
                            ease: EASE,
                          }}
                          className="overflow-hidden"
                        >
                          <div className="grid gap-5 pb-6 pl-9 pr-1 sm:grid-cols-[1fr_auto] sm:gap-8 sm:pl-10">
                            <p className="max-w-[420px] text-[14px] leading-relaxed text-ink/70 sm:text-[15px]">
                              {chapter.description}
                            </p>
                            <ul className="flex flex-col gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-ink/55 sm:items-end sm:text-right">
                              {chapter.deliverables.map((item) => (
                                <li key={item} className="flex items-center gap-2">
                                  <span className="size-1 bg-signal" aria-hidden="true" />
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ol>

            {/* Announce chapter changes to assistive tech */}
            <p className="sr-only" aria-live="polite">
              Now viewing {active.sceneName}: {active.title}.
            </p>
          </div>
        </div>

        {/* ——————————————————— Stats table ——————————————————— */}
        <div data-reveal-group className="mt-20 lg:mt-28">
          <div className="flex items-center justify-between gap-4 border-b border-ink/15 pb-4 font-mono text-[10px] uppercase tracking-[0.22em]">
            <span className="inline-flex items-center gap-2">
              <span className="size-1.5 bg-signal" aria-hidden="true" />
              The studio in numbers
            </span>
            <span className="text-ink/45">Fig. 00 — Ledger</span>
          </div>

          <dl className="grid grid-cols-2 gap-px border-b border-ink/15 bg-ink/15 lg:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} data-fade className="bg-bone p-5 sm:p-6 lg:p-7">
                <dt className="sr-only">
                  {stat.value}
                  {stat.suffix} {stat.label}
                </dt>
                <dd aria-hidden="true" className="font-display text-[clamp(3.2rem,6.4vw,5.8rem)] leading-[0.8] tracking-[-0.01em]">
                  <span>
                    <Counter value={stat.value} />
                  </span>
                  <span className="text-signal text-[0.48em] align-baseline">{stat.suffix}</span>
                </dd>
                <dd className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em]">
                  {stat.label}
                </dd>
                <dd className="mt-1.5 max-w-[240px] text-[13px] leading-relaxed text-ink/60">
                  {stat.detail}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
