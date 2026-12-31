import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { useEffect, useState, type CSSProperties } from 'react';
import { siteConfig } from '../../config/site';
import { FOOTER_TICKER } from '../../data/content';
import { useReveal } from '../../lib/reveal';
import { scrollToSection, scrollToTop } from '../../lib/scroll';
import { LinkedInIcon, StarMark } from '../ui/icons';
import { Magnetic } from '../ui/Magnetic';
import { SoundToggle } from '../ui/SoundToggle';

function LocalClock() {
  const [time, setTime] = useState('--:--:--');

  useEffect(() => {
    const tick = () => {
      setTime(
        new Date().toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }),
      );
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="tabular-nums text-[15px] tracking-[0.08em] text-bone/90">{time}</span>
  );
}

export function Footer() {
  const scope = useReveal<HTMLElement>();

  return (
    <footer
      ref={scope}
      data-theme="dark"
      aria-label="Colophon"
      className="relative isolate overflow-hidden bg-ink text-bone"
    >
      {/* Ticker */}
      <div aria-hidden="true" className="marquee border-b border-bone/15 py-3.5">
        <div className="marquee-track" style={{ '--marquee-duration': '38s' } as CSSProperties}>
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {FOOTER_TICKER.map((item) => (
                <span
                  key={item}
                  className="flex items-center gap-6 whitespace-nowrap pr-6 font-mono text-[10px] uppercase tracking-[0.22em] text-bone/65"
                >
                  {item}
                  <StarMark size={11} className="text-signal" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[1800px] px-5 pb-12 pt-14 sm:px-8 md:px-10 lg:pt-20">
        {/* Statement + back to top */}
        <div data-reveal-group className="flex flex-wrap items-end justify-between gap-8">
          <div data-fade className="max-w-[640px]">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-bone/45">
              (Colophon)
            </p>
            <p className="mt-4 font-serif text-[clamp(1.9rem,3.5vw,3.3rem)] leading-[1.04] tracking-[-0.012em]">
              An independent atelier of one —{' '}
              <em className="italic text-signal">turning ideas</em> into extraordinary digital
              experiences.
            </p>
          </div>

          <div data-fade>
            <Magnetic strength={0.2}>
              <button
                type="button"
                onClick={() => scrollToTop()}
                data-cursor-label="Top"
                className="group inline-flex items-center gap-5 border border-bone/25 px-5 py-4 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors duration-300 hover:border-signal hover:bg-signal hover:text-ink sm:px-6"
              >
                Back to top
                <span className="grid size-8 place-items-center border border-current/30 transition-transform duration-300 group-hover:-translate-y-1">
                  <ArrowUp size={15} strokeWidth={1.8} aria-hidden="true" />
                </span>
              </button>
            </Magnetic>
          </div>
        </div>

        {/* Columns */}
        <div
          data-reveal-group
          className="mt-14 grid gap-10 border-t border-bone/15 pt-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-12 lg:gap-6"
        >
          {/* Sitemap */}
          <nav data-fade aria-label="Footer sitemap" className="lg:col-span-4">
            <p className="border-b border-bone/15 pb-3 font-mono text-[9px] uppercase tracking-[0.24em] text-bone/40">
              (01) — Sitemap
            </p>
            <ul className="mt-4">
              {siteConfig.nav.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    data-cursor-label={item.label}
                    onClick={(event) => {
                      event.preventDefault();
                      if (item.id === 'home') scrollToTop();
                      else scrollToSection(item.id);
                    }}
                    className="group flex items-baseline gap-4 border-b border-bone/10 py-2.5 transition-colors duration-300 hover:text-signal"
                  >
                    <span className="w-5 font-mono text-[9px] tracking-[0.18em] text-bone/35 transition-colors duration-300 group-hover:text-signal">
                      {item.index}
                    </span>
                    <span className="font-display text-[1.65rem] uppercase leading-none tracking-[0.01em] transition-transform duration-500 ease-out group-hover:translate-x-1.5">
                      {item.label}
                    </span>
                    <ArrowUpRight
                      size={14}
                      strokeWidth={1.7}
                      aria-hidden="true"
                      className="ml-auto translate-y-1 text-bone/25 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:text-signal group-hover:opacity-100"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Connect */}
          <div data-fade className="lg:col-span-4 lg:col-start-6">
            <p className="border-b border-bone/15 pb-3 font-mono text-[9px] uppercase tracking-[0.24em] text-bone/40">
              (02) — Connect
            </p>

            <a
              href={siteConfig.creator.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor-label="LinkedIn"
              className="group mt-4 flex items-center justify-between gap-4 border border-bone/20 px-4 py-4 transition-colors duration-300 hover:border-signal hover:bg-signal hover:text-ink"
            >
              <span className="inline-flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em]">
                <LinkedInIcon size={17} className="text-signal transition-colors duration-300 group-hover:text-ink" />
                Connect on LinkedIn
              </span>
              <ArrowUpRight
                size={16}
                strokeWidth={1.7}
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
            <p className="mt-4 max-w-[300px] text-[14px] leading-relaxed text-bone/55">
              The quickest route in is a direct message. Opens in a new tab — real projects, real
              conversations.
            </p>

            <div className="mt-5 border-t border-bone/10 pt-4">
              <SoundToggle />
            </div>
          </div>

          {/* Studio */}
          <div data-fade className="lg:col-span-3 lg:col-start-10">
            <p className="border-b border-bone/15 pb-3 font-mono text-[9px] uppercase tracking-[0.24em] text-bone/40">
              (03) — Studio
            </p>

            <dl className="mt-4 space-y-4 font-mono text-[9px] uppercase tracking-[0.2em]">
              <div>
                <dt className="text-bone/40">Your local time</dt>
                <dd className="mt-1.5">
                  <LocalClock />
                </dd>
              </div>
              <div>
                <dt className="text-bone/40">Issue</dt>
                <dd className="mt-1.5 leading-relaxed text-bone/85">{siteConfig.issue}</dd>
              </div>
              <div>
                <dt className="text-bone/40">Status</dt>
                <dd className="mt-1.5 flex items-start gap-2 leading-relaxed text-bone/85">
                  <span className="blink-dot mt-[5px] size-1.5 shrink-0 bg-signal" aria-hidden="true" />
                  {siteConfig.creator.availability}
                </dd>
              </div>
              <div>
                <dt className="text-bone/40">Mode</dt>
                <dd className="mt-1.5 leading-relaxed text-bone/85">Independent — worldwide</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Giant cropped wordmark */}
      <div data-reveal-group className="relative mt-6 lg:mt-10">
        <div aria-hidden="true" className="overflow-hidden px-1 sm:px-3">
          <div
            data-mask-inner
            className="-mb-[0.2em] flex justify-center whitespace-nowrap font-display text-[clamp(5.2rem,37vw,41rem)] uppercase leading-[0.74] tracking-[-0.035em]"
          >
            <span>NE</span>
            <span className="text-signal">X</span>
            <span>US</span>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative z-10 border-t border-bone/15 bg-ink">
        <div className="mx-auto flex w-full max-w-[1800px] flex-col gap-3 px-5 py-5 font-mono text-[9px] tracking-[0.08em] text-bone/60 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:text-[10px] sm:tracking-[0.12em] md:px-10">
          <p>
            <span className="uppercase tracking-[0.14em] sm:tracking-[0.18em]">© 2026 NEXUS</span>
            <span className="mx-2 text-bone/30" aria-hidden="true">
              /
            </span>
            <span className="text-bone/90">{siteConfig.creator.credit}</span>
          </p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="font-semibold tracking-[0.16em] text-bone">{siteConfig.creator.name}</span>
            <span className="size-1 bg-signal" aria-hidden="true" />
            <span>{siteConfig.creator.signature}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
