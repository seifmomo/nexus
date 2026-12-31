import { motion, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SECTION_IDS, siteConfig } from '../../config/site';
import { useActiveSection } from '../../hooks/useActiveSection';
import { useHeaderSurface } from '../../hooks/useHeaderTheme';
import { scrollToSection, scrollToTop } from '../../lib/scroll';
import { cn } from '../../lib/utils';
import { Logo } from '../ui/Logo';
import { SoundToggle } from '../ui/SoundToggle';

interface HeaderProps {
  ready: boolean;
  menuOpen: boolean;
  onToggleMenu: () => void;
}

function LocalTime() {
  const [time, setTime] = useState('--:--');

  useEffect(() => {
    const tick = () =>
      setTime(
        new Date().toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }),
      );
    tick();
    const id = window.setInterval(tick, 20_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] 2xl:flex">
      <span className="opacity-50">Local</span>
      <span className="tabular-nums">{time}</span>
    </span>
  );
}

export function Header({ ready, menuOpen, onToggleMenu }: HeaderProps) {
  const surface = useHeaderSurface();
  const active = useActiveSection(SECTION_IDS);
  const reduced = useReducedMotion() ?? false;
  const light = surface !== 'ink';
  const [scrolled, setScrolled] = useState(
    () => typeof window !== 'undefined' && window.scrollY > 24,
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = siteConfig.nav.filter((item) => item.id !== 'home');
  const solid = scrolled || menuOpen;

  return (
    <motion.header
      className={cn(
        'fixed inset-x-0 top-0 z-[80] border-b transition-[color,background-color,border-color] duration-500',
        solid
          ? surface === 'signal'
            ? 'border-ink/15 bg-signal'
            : surface === 'bone'
              ? 'border-ink/10 bg-bone'
              : 'border-bone/10 bg-ink'
          : 'border-transparent bg-transparent',
      )}
      style={{ color: light ? '#0a0a09' : '#ede8dc' }}
      initial={reduced ? false : { y: -26, opacity: 0 }}
      animate={ready ? { y: 0, opacity: 1 } : { y: -26, opacity: 0 }}
      transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="mx-auto flex w-full max-w-[1800px] items-center justify-between gap-4 px-5 py-5 sm:px-8 md:px-10 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        {/* Brand */}
        <a
          href="#home"
          aria-label="NEXUS — back to top"
          data-cursor-label="Top"
          onClick={(event) => {
            event.preventDefault();
            scrollToTop();
          }}
          className="w-fit rounded-none text-[15px] transition-opacity duration-300 hover:opacity-75"
        >
          <Logo />
        </a>

        {/* Desktop navigation */}
        {!menuOpen ? (
          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-7 xl:gap-9">
              {navItems.map((item) => {
                const isActive = active === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      aria-current={isActive ? 'true' : undefined}
                      data-cursor-label={item.label}
                      onClick={(event) => {
                        event.preventDefault();
                        scrollToSection(item.id);
                      }}
                      className={cn(
                        'group relative inline-flex items-baseline gap-1.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] transition-opacity duration-300',
                        isActive ? 'opacity-100' : 'opacity-55 hover:opacity-100',
                      )}
                    >
                      <span
                        className={cn(
                          'text-[8px] transition-colors duration-300',
                          isActive ? 'text-signal' : 'opacity-60',
                        )}
                        aria-hidden="true"
                      >
                        {item.index}
                      </span>
                      <span>{item.label}</span>
                      <span
                        className={cn(
                          'absolute -bottom-0.5 left-0 h-px w-full origin-left bg-current transition-transform duration-500 ease-out',
                          isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100',
                        )}
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : (
          <span aria-hidden="true" />
        )}

        {/* Controls */}
        <div className="flex items-center justify-end gap-4 sm:gap-6">
          <LocalTime />
          <SoundToggle />
          <button
            id="menu-trigger"
            type="button"
            onClick={onToggleMenu}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="group inline-flex items-center gap-2.5 font-mono text-[10px] uppercase leading-none tracking-[0.2em]"
          >
            <span className="hidden sm:inline">{menuOpen ? 'Close' : 'Menu'}</span>
            <span className="grid size-8 place-items-center border border-current/35 transition-colors duration-300 group-hover:border-signal group-hover:bg-signal group-hover:text-ink">
              {menuOpen ? (
                <X size={14} strokeWidth={1.8} aria-hidden="true" />
              ) : (
                <Menu size={14} strokeWidth={1.8} aria-hidden="true" />
              )}
            </span>
          </button>
        </div>
      </div>
    </motion.header>
  );
}
