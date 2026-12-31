import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { useCallback, useEffect, useRef } from 'react';
import { siteConfig } from '../../config/site';
import { prefersReducedMotion, scrollToSection, setScrollLocked } from '../../lib/scroll';
import { LinkedInIcon } from '../ui/icons';
import { Logo } from '../ui/Logo';
import { SoundToggle } from '../ui/SoundToggle';
import { Stamp } from '../ui/Stamp';

interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
}

const EASE = [0.76, 0, 0.24, 1] as const;
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function MenuOverlay({ open, onClose }: MenuOverlayProps) {
  const reduced = useReducedMotion() ?? false;
  const panelRef = useRef<HTMLDivElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  const go = useCallback(
    (id: string) => {
      onClose();
      window.setTimeout(
        () => {
          scrollToSection(id);
        },
        prefersReducedMotion() ? 20 : 520,
      );
    },
    [onClose],
  );

  // Scroll lock, focus trap and escape handling while the menu is open.
  useEffect(() => {
    if (!open) return;

    setScrollLocked(true);
    const focusTimer = window.setTimeout(() => firstLinkRef.current?.focus(), 260);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const root = panelRef.current;
      if (!root) return;
      const focusables = Array.from(
        root.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      ).filter((el) => el.getClientRects().length > 0);
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      setScrollLocked(false);
      window.setTimeout(() => document.getElementById('menu-trigger')?.focus(), 30);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          ref={panelRef}
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site index"
          className="fixed inset-0 z-[90] flex flex-col overflow-y-auto bg-bone text-ink"
          initial={reduced ? { opacity: 0 } : { y: '-100%' }}
          animate={reduced ? { opacity: 1 } : { y: 0 }}
          exit={reduced ? { opacity: 0 } : { y: '-100%' }}
          transition={{ duration: reduced ? 0.15 : 0.72, ease: EASE }}
        >
          {/* Right-edge signal rail */}
          <div
            className="pointer-events-none absolute inset-y-0 right-0 hidden w-[8px] bg-signal lg:block"
            aria-hidden="true"
          />

          {/* Top bar */}
          <div className="flex items-center justify-between px-5 py-5 sm:px-8 md:px-10">
            <button
              type="button"
              onClick={() => go('home')}
              aria-label="NEXUS — back to top"
              className="text-[15px]"
            >
              <Logo />
            </button>
            <div className="flex items-center gap-4 sm:gap-6">
              <SoundToggle />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                data-cursor-label="Close"
                className="group inline-flex items-center gap-2.5 font-mono text-[10px] uppercase leading-none tracking-[0.2em]"
              >
                <span className="hidden sm:inline">Close</span>
                <span className="grid size-8 place-items-center border border-ink/35 transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-bone">
                  <X size={14} strokeWidth={1.8} aria-hidden="true" />
                </span>
              </button>
            </div>
          </div>

          {/* Main index */}
          <div className="relative flex flex-1 flex-col lg:grid lg:grid-cols-12">
            <nav
              aria-label="Menu"
              className="flex flex-col justify-center px-5 pt-4 sm:px-8 md:px-10 lg:col-span-8 lg:py-6 lg:pl-10 lg:pr-12"
            >
              <motion.ul
                initial="hidden"
                animate="visible"
                exit="hidden"
                variants={{
                  hidden: {},
                  visible: {
                    transition: {
                      staggerChildren: reduced ? 0 : 0.055,
                      delayChildren: reduced ? 0 : 0.24,
                    },
                  },
                }}
                className="w-full"
              >
                {siteConfig.nav.map((item, index) => (
                  <motion.li
                    key={item.id}
                    variants={{
                      hidden: { opacity: 0, y: reduced ? 0 : 46 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: reduced ? 0.01 : 0.85, ease: EASE_OUT },
                      },
                    }}
                    className="border-b border-ink/15 first:border-t"
                  >
                    <a
                      ref={index === 0 ? firstLinkRef : undefined}
                      href={`#${item.id}`}
                      data-cursor-label="Go"
                      onClick={(event) => {
                        event.preventDefault();
                        go(item.id);
                      }}
                      className="group flex items-center gap-4 py-2.5 sm:gap-8 sm:py-3 lg:py-3.5"
                    >
                      <span className="w-7 shrink-0 font-mono text-[10px] tracking-[0.2em] text-ink/45 transition-colors duration-300 group-hover:text-signal">
                        {item.index}
                      </span>
                      <span className="font-display text-[clamp(2.5rem,6.6vw,6.6rem)] uppercase leading-[0.88] tracking-[-0.015em] transition-transform duration-500 ease-out group-hover:translate-x-3">
                        {item.label}
                      </span>
                      <span className="ml-auto flex items-center gap-3">
                        <span className="hidden font-serif text-[1.35rem] italic text-ink/45 transition-colors duration-300 group-hover:text-ink md:inline">
                          {index === 0
                            ? 'Start here'
                            : index === 1
                              ? 'Three living exhibits'
                              : index === 2
                                ? 'The orbital stack'
                                : index === 3
                                  ? 'The human behind it'
                                  : 'Open a channel'}
                        </span>
                        <span className="grid size-8 shrink-0 place-items-center border border-ink/20 transition-all duration-300 group-hover:border-signal group-hover:bg-signal sm:size-9">
                          <ArrowUpRight
                            size={15}
                            strokeWidth={1.7}
                            className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </span>
                    </a>
                  </motion.li>
                ))}
              </motion.ul>
            </nav>

            {/* Dossier column */}
            <motion.aside
              initial={{ opacity: 0, y: reduced ? 0 : 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: reduced ? 0 : 0.42, duration: 0.7, ease: EASE_OUT }}
              className="hidden flex-col justify-between border-l border-ink/15 px-10 pb-8 pt-6 lg:col-span-4 lg:flex"
            >
              <div>
                <p className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.24em] text-ink/55">
                  <span>(Index)</span>
                  <span>05 chapters</span>
                </p>
                <p className="mt-6 max-w-xs text-[15px] leading-relaxed text-ink/75">
                  A digital atelier of one: real-time 3D, editorial typography and motion with a
                  reason to exist.
                </p>
              </div>

              <div className="relative my-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink/55">
                  Created by
                </p>
                <p className="mt-2 font-display text-[2rem] uppercase leading-none tracking-[0.01em]">
                  {siteConfig.creator.name}
                </p>
                <p className="mt-2 max-w-[240px] font-serif text-xl italic leading-snug text-ink/75">
                  {siteConfig.creator.signature}.
                </p>
                <Stamp
                  className="absolute -right-1 bottom-0 size-24 text-ink xl:size-28"
                  text="SEIF ELDIN • INDEPENDENT DEVELOPER • CREATIVE TECHNOLOGIST • "
                />
              </div>

              <div className="space-y-3">
                <a
                  href={siteConfig.creator.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-label="LinkedIn"
                  className="group flex items-center justify-between border border-ink bg-ink px-5 py-4 font-mono text-[11px] uppercase tracking-[0.18em] text-bone transition-colors duration-300 hover:border-signal hover:bg-signal hover:text-ink"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <LinkedInIcon size={15} />
                    Connect on LinkedIn
                  </span>
                  <ArrowUpRight
                    size={15}
                    className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/55">
                  {siteConfig.creator.availability}
                </p>
              </div>
            </motion.aside>
          </div>

          {/* Bottom strip */}
          <div className="flex items-center justify-between gap-4 bg-ink px-5 py-4 font-mono text-[10px] tracking-[0.12em] text-bone sm:px-8 md:px-10 lg:pr-12">
            <span className="truncate">
              <span className="font-semibold tracking-[0.16em]">{siteConfig.creator.name}</span>
              <span className="mx-2 text-bone/35" aria-hidden="true">
                —
              </span>
              <span className="text-bone/60">{siteConfig.creator.signature}</span>
            </span>
            <span className="hidden shrink-0 uppercase tracking-[0.2em] text-signal sm:inline">
              {siteConfig.issue}
            </span>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
