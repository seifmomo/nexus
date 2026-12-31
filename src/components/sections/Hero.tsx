import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { siteConfig } from '../../config/site';
import { scrollToSection } from '../../lib/scroll';
import { HeroCanvas } from '../three/HeroCanvas';
import { ArrowButton } from '../ui/ArrowButton';

const EASE = [0.16, 1, 0.3, 1] as const;

export function Hero({ ready, paused = false }: { ready: boolean; paused?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const telemetryRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion() ?? false;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 96]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.68], [1, 0]);

  const [pulse, setPulse] = useState(0);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.02 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handleTelemetry = useCallback((text: string) => {
    if (telemetryRef.current) telemetryRef.current.textContent = text;
  }, []);

  const handlePulse = (event: MouseEvent<HTMLElement>) => {
    if (reduced) return;
    const target = event.target as Element | null;
    if (target?.closest('a, button')) return;
    setPulse((value) => value + 1);
  };

  const container: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduced ? 0 : 0.085,
        delayChildren: reduced ? 0 : 0.05,
      },
    },
  };

  const fadeUp: Variants = {
    hidden: { opacity: 0, y: reduced ? 0 : 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduced ? 0.01 : 0.9, ease: EASE },
    },
  };

  const lineReveal: Variants = {
    hidden: { y: reduced ? '0%' : '116%' },
    visible: {
      y: '0%',
      transition: { duration: reduced ? 0.01 : 1.2, ease: EASE },
    },
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      data-theme="dark"
      aria-labelledby="hero-title"
      onClick={handlePulse}
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink text-bone"
    >
      {/* Poster backdrop: signal sun + editorial column rules */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <div
          className="absolute inset-0 hidden lg:block"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(237,232,220,0.055) 1px, transparent 1px)',
            backgroundSize: '25% 100%',
            backgroundPosition: '-1px 0',
          }}
        />

        {/* Flat vermilion sun aligned with the 3D relic */}
        <div className="absolute left-[54%] top-[27.2%] aspect-square w-[52vw] -translate-x-1/2 -translate-y-1/2 md:left-[76%] md:top-[37%] md:w-[48vw] md:max-w-[440px] lg:left-[76%] lg:top-1/2 lg:w-[40vw] lg:max-w-none">
          <div className="absolute -inset-[10%] rounded-full border border-bone/15 md:-inset-[13%]" />
          <div className="absolute -inset-[20%] rounded-full border border-bone/[0.055] md:-inset-[27%]" />
          <div className="absolute inset-0 rounded-full bg-signal" />
          <span className="absolute left-[9%] top-[9%] hidden font-mono text-[9px] uppercase leading-relaxed tracking-[0.2em] text-ink/75 lg:block">
            Signal sun
            <br />
            #FF4A17
          </span>
        </div>
      </div>

      {/* Real-time 3D relic */}
      <div className="absolute inset-0 z-[2]">
        <HeroCanvas
          active={inView && ready && !paused}
          reduced={reduced}
          pulse={pulse}
          progress={scrollYProgress}
          onTelemetry={handleTelemetry}
        />
      </div>

      {/* Instrument labels anchored to the relic */}
      <div className="pointer-events-none absolute inset-0 z-[4] hidden lg:block" aria-hidden="true">
        <div className="absolute left-[55%] top-[19%] flex items-center gap-2.5 font-mono text-[9px] uppercase tracking-[0.22em] text-bone/60">
          <span className="inline-block size-1.5 bg-signal" />
          Relic — 001
          <span className="h-px w-8 bg-bone/25" />
          Real-time
        </div>
        <div className="absolute right-[5.5vw] top-[74%] flex items-center gap-2.5 font-mono text-[9px] uppercase tracking-[0.22em] text-bone/55">
          <span className="h-px w-8 bg-bone/25" />
          Chrome / Obsidian / Light
        </div>
        <span className="absolute left-[calc(55%-14px)] top-[calc(19%+5px)] size-2 border-l border-t border-bone/35" />
      </div>

      {/* Foreground editorial composition */}
      <motion.div
        variants={container}
        initial="hidden"
        animate={ready ? 'visible' : 'hidden'}
        style={reduced ? undefined : { y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1800px] flex-1 flex-col px-5 pb-5 pt-20 sm:px-8 sm:pb-6 sm:pt-24 md:px-10 md:pt-28"
      >
        {/* Top meta strip */}
        <motion.div
          variants={fadeUp}
          className="flex items-center justify-between gap-4 border-b border-bone/15 pb-4 font-mono text-[9px] uppercase tracking-[0.22em] text-bone/55 sm:text-[10px]"
        >
          <span>{siteConfig.hero.issue}</span>
          <span className="hidden md:inline">Relic_01 — Chrome / Obsidian / Light</span>
          <span className="flex items-center gap-3">
            <span ref={telemetryRef} className="tabular-nums text-bone/85">
              AZ 000°
            </span>
            <span className="inline-flex items-center gap-1.5 text-bone/70">
              <span className="size-1.5 animate-pulse bg-signal" aria-hidden="true" />
              <span className="hidden sm:inline">Live render</span>
            </span>
          </span>
        </motion.div>

        <div className="flex flex-1 flex-col">
          {/* Breathing room for the 3D crown on small screens */}
          <div className="h-[28svh] shrink-0 md:hidden" aria-hidden="true" />

          {/* Headline */}
          <div className="order-2 mt-5 md:order-4 md:mt-auto md:pt-9">
            <h1
              id="hero-title"
              aria-label="Beyond the digital."
              className="font-display uppercase leading-[0.8] tracking-[-0.02em] text-bone"
            >
              <span className="-mb-[0.05em] block overflow-hidden pb-[0.05em]">
                <motion.span
                  aria-hidden="true"
                  variants={lineReveal}
                  className="block origin-left text-[22vw] leading-[0.8] md:text-[min(15.4vw,17.2rem)]"
                >
                  BEYOND
                </motion.span>
              </span>
              <span className="flex flex-col md:flex-row md:items-baseline md:gap-[min(1.4vw,1.6rem)]">
                <span className="-mb-[0.04em] block overflow-hidden pb-[0.06em] md:pr-[0.5vw]">
                  <motion.span
                    aria-hidden="true"
                    variants={lineReveal}
                    className="block origin-left font-serif text-[16.5vw] font-normal italic leading-[0.8] tracking-[-0.01em] md:text-[min(10.5vw,11.8rem)]"
                  >
                    THE
                  </motion.span>
                </span>
                <span className="-mb-[0.06em] block overflow-hidden pb-[0.06em]">
                  <motion.span
                    aria-hidden="true"
                    variants={lineReveal}
                    className="block origin-left text-[20.8vw] leading-[0.8] tracking-[-0.025em] md:text-[min(15.4vw,17.2rem)]"
                  >
                    DIGITAL<span className="text-signal">.</span>
                  </motion.span>
                </span>
              </span>
            </h1>
          </div>

          {/* Intro: elevated top-left on desktop, tucked below the headline on mobile */}
          <div className="order-3 mt-6 flex flex-col items-start gap-4 md:order-2 md:mt-[5.5vh] md:max-w-[330px] lg:ml-[1vw]">
            <motion.p
              variants={fadeUp}
              className="flex items-start gap-2.5 font-mono text-[10px] uppercase leading-relaxed tracking-[0.2em] text-bone/70"
            >
              <span className="mt-[5px] inline-block size-1.5 shrink-0 bg-signal" aria-hidden="true" />
              <span>
                Independent developer
                <br />&amp; creative technologist
              </span>
            </motion.p>

            <motion.p
              variants={fadeUp}
              className="max-w-[330px] text-[15px] leading-relaxed text-bone/75 sm:text-base"
            >
              {siteConfig.hero.subheadline}
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-4"
            >
              <ArrowButton
                onClick={() => scrollToSection('experience')}
                variant="signal"
                size="md"
                trailingIcon={<ArrowDown size={15} strokeWidth={1.8} />}
                ariaLabel="Enter the Nexus — scroll to the experience section"
              >
                Enter the Nexus
              </ArrowButton>
              <a
                href="#about"
                onClick={(event) => {
                  event.preventDefault();
                  scrollToSection('about');
                }}
                data-cursor-label="Creator"
                className="group inline-flex items-center gap-2 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-bone/80 transition-colors hover:text-bone"
              >
                <span className="underline decoration-bone/30 underline-offset-[7px] transition-colors duration-300 group-hover:decoration-signal">
                  Meet Seif Eldin
                </span>
                <ArrowUpRight
                  size={13}
                  className="text-signal transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            </motion.div>
          </div>

          {/* Bottom instrument bar */}
          <motion.div
            variants={fadeUp}
            className="order-4 mt-7 flex items-center justify-between gap-4 border-t border-bone/15 pt-4 font-mono text-[9px] uppercase tracking-[0.2em] text-bone/55 sm:text-[10px] md:order-5 md:mt-8"
          >
            <button
              type="button"
              onClick={() => scrollToSection('experience')}
              className="group inline-flex items-center gap-3 py-1 text-bone/75 transition-colors hover:text-bone"
              aria-label="Scroll to explore the experience section"
            >
              <span className="relative block h-px w-10 overflow-hidden bg-bone/25" aria-hidden="true">
                <span className="scroll-cue-line absolute inset-y-0 left-0 block w-1/2 bg-signal" />
              </span>
              <span>Scroll to explore</span>
            </button>

            <span className="hidden lg:inline text-bone/45">
              Signal Relic — Chrome / Glass / Light
            </span>

            <a
              href="#about"
              onClick={(event) => {
                event.preventDefault();
                scrollToSection('about');
              }}
              className="group inline-flex items-center gap-2 text-bone/80 transition-colors hover:text-bone"
              aria-label="Created by Seif Eldin — go to the About section"
            >
              <span className="hidden sm:inline text-bone/45">Created by</span>
              <span className="font-semibold text-bone">{siteConfig.creator.name}</span>
              <ArrowUpRight
                size={13}
                className="text-signal transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
