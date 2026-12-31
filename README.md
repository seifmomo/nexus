# NEXUS — Seif Eldin

**Live site:** [seifmomo.github.io/nexus](https://seifmomo.github.io/nexus/)

A portfolio for **Seif Eldin**, Independent Developer & Creative Technologist, art-directed as
**_SIGNAL / RELIC — The NEXUS Issue_**: a collectible print magazine crossed with a sci-fi instrument
sheet. Editorial typography, a strict Swiss grid and real-time 3D share one stage — no stock imagery,
no template cards, no glassmorphism.

> **BEYOND THE DIGITAL.**  
> Explore the intersection of imagination, intelligence, and technology.

## The experience

| Chapter | Ground | What happens |
| --- | --- | --- |
| **Preloader** | Ink | Kinetic NEXUS masthead, rotating atelier stamp, 000→100 counter and phase log; a slatted ink curtain lifts onto the hero already in motion. |
| **00 Home** | Ink + signal sun | Oversized three-line headline anchored bottom-left while the **Signal Relic** — polished chrome torus, obsidian monolith, twin gyro rings, glossy vermilion orb, chrome satellites and lacquer plinth — floats across a flat vermilion sun. Mouse parallax, click pulse and scroll-driven camera dolly / deconstruction. |
| **01 Experience** | Bone | An editorial chapter index beside a black viewing chamber with three remountable real-time exhibits: **Chrome District**, **Liquid Signal** and **Synaptic Field**. |
| **02 Technology** | Ink | An orbital schematic with eight keyboard-operable instrument nodes around a live readout and code specimen, plus four principles. |
| **03 About** | Bone + vermilion poster | A magazine profile spread: typographic creator poster with barcode and stamp, the brand statement, bio, facts register, capability list and a LinkedIn action. |
| **04 Contact** | Signal | Full-bleed vermilion poster — “LET’S go / BEYOND.” — with concentric orbits, a rotating stamp and a black LinkedIn block. No invented email or form. |
| **Footer** | Ink | Marquee ticker, sitemap, connect / studio columns, live local clock, giant cropped NEXUS wordmark with a vermilion X, and back-to-top. |

## Art direction

- **Palette** — warm carbon `ink #0a0a09`, `coal #151513`, warm paper `bone #ede8dc`, secondary
  `paper #d9d1bf`, one vermilion signal accent `#ff4a17`, muted `ash #9b968a`.
- **Type** — **Anton** for oversized display, **Instrument Serif** (roman + italic) as the editorial
  counterpoint, **Space Grotesk** for body copy, **JetBrains Mono** for labels and telemetry. All
  fonts are self-hosted through `@fontsource`.
- **Form** — sharp corners only; circles are reserved for stamps, suns and orbits. Hairline rules,
  registration marks, barcodes and stamps carry the instrument-sheet detail.
- **3D** — React Three Fiber / Three.js with physically based chrome, glass and lacquer materials lit
  by procedural Drei `<Environment>` + `<Lightformer>` studios. No external HDRs or textures are
  fetched.

The full design system is documented in [`DESIGN.md`](./DESIGN.md).

## Stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) + [Vite](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Three.js](https://threejs.org/) via [React Three Fiber](https://r3f.docs.pmnd.rs/) and [Drei](https://drei.docs.pmnd.rs/)
- [GSAP + ScrollTrigger](https://gsap.com/) for scroll choreography, [Lenis](https://lenis.darkroom.engineering/) for smooth scrolling
- [Framer Motion](https://motion.dev/) for interface transitions
- [Oxlint](https://oxc.rs/docs/guide/usage/linter) for linting

## Getting started

Requires Node.js 20.19+ (or 22.12+) and npm.

```bash
npm install
npm run dev       # start the Vite dev server
npm run build     # type-check and build for production
npm run preview   # preview the production build
npm run lint      # run Oxlint
```

## Deployment

Every push to `main` builds and publishes the site to **GitHub Pages** through
[`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml). The workflow sets
`BASE_PATH=/nexus/` so Vite emits asset URLs for the project subpath; local development stays at `/`.
To host at a domain root instead (custom domain, Vercel, Netlify, Cloudflare Pages), omit
`BASE_PATH` or set it to `/`.

## Make it yours

Identity, navigation, copy anchors and links live in [`src/config/site.ts`](./src/config/site.ts).

- **LinkedIn URL** — edit `siteConfig.creator.linkedin`. Every LinkedIn action (About, Contact,
  menu, footer) reads from that single value, opens in a new tab and uses
  `rel="noopener noreferrer"`.
- **Experience chapters, stats, technologies and tickers** — edit `src/data/content.ts` and
  `src/data/technologies.ts`.
- **Colour and type tokens** — edit the `@theme` block at the top of `src/index.css`.

## Architecture

```text
src/
  App.tsx                   composition, preloader hand-off, menu state, deep links
  index.css                 design tokens, utilities, keyframes, reduced-motion rules
  config/site.ts            identity, navigation, editable LinkedIn URL
  data/                     experience chapters, stats, tech stack, principles, tickers
  context/                  procedural Web Audio sound provider
  hooks/                    active section, header theme/surface, media query
  lib/                      gsap + reveal helpers, Lenis scroll helpers, audio, utils
  components/
    layout/                 Header, MenuOverlay, Preloader, Footer, Cursor, ScrollRail, Grain
    sections/               Hero, Experience, Technology, About, Contact
    three/                  HeroCanvas (Signal Relic), ExperienceCanvas (3 exhibits), SceneGuard
    ui/                     Magnetic, ArrowButton, Stamp, SoundToggle, Counter, Logo, icons
```

## Motion, performance & accessibility

- **GSAP + ScrollTrigger** drives scroll reveals (`data-reveal-group`, `data-rule`, `data-wipe`,
  `data-mask-inner`, `data-spin-in`, `data-fade`), while **Framer Motion** handles the preloader
  hand-off, menu curtain, accordions, captions and readout crossfades. Marquees, stamps and orbit
  rings are CSS.
- **Sound** is an opt-in procedural Web Audio drone — no audio files. The equaliser toggle lives in
  the header, menu and footer.
- **3D performance** — capped device pixel ratio, reduced mobile geometry and instance counts,
  render loops switched to `demand` when off-screen, while the menu is open or in reduced-motion
  mode, plus WebGL detection and an error boundary with a typographic fallback.
- **Reduced motion** — `MotionConfig reducedMotion="user"`, no Lenis smoothing, no scroll-reveal
  transforms, no canvas animation and no CSS marquees; all content stays complete and visible.
- **Accessibility** — semantic landmarks, a single `h1`, logical heading order, a first-tab skip
  link, `:focus-visible` rings tuned for both ink and signal grounds, real buttons and links with
  ARIA state, and keyboard-operable menu, chapters, schematic nodes and back-to-top.
- **Custom cursor** — dot, trailing ring and contextual label on fine pointers
  (`data-cursor-label`); the native cursor is preserved for touch and keyboard users.

## Verified

Tested in Chromium at 1440, 1024, 768, 390 and 360 px widths (including reduced-motion mode) for
layout, content and interaction checks: no horizontal overflow, no console errors, correct deep-link
and menu navigation, focus trapping, sound toggle state, and exact copy for the signature, tagline,
footer credit and LinkedIn links.

---

Designed & Developed by Seif Eldin.
