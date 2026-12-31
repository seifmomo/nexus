# NEXUS — Art Direction & Design System

> **Concept:** _SIGNAL / RELIC — The NEXUS Issue._
> An independent digital atelier's manifesto, art-directed like a collectible print magazine
> that happens to be alive. Editorial typography, industrial specimen-sheet detail and a
> real-time chrome sculpture share one strict grid.

---

## 1. Creative direction

| Axis | Decision |
| --- | --- |
| **Mood** | Editorial meets digital art. Swiss print rigour, brutalist contrast, sci-fi instrument patina. |
| **Palette** | Warm carbon black `#0a0a09`, bone paper `#ede8dc`, one vermilion signal accent `#ff4a17`, plus real chrome and glass from the WebGL scenes. No purple gradients, no neon glows, no glassmorphism. |
| **Type** | **Anton** for oversized, tightly-set display type · **Instrument Serif Italic** as the editorial counterpoint · **Space Grotesk** for body copy · **JetBrains Mono** for labels, indices and telemetry. |
| **Composition** | 12-column asymmetric grid, hairline rules, hard colour cuts, generous negative space, oversized crops, marginalia and registration marks. Nothing is centered by default. |
| **Shapes** | Sharp corners. No rounded cards, no pill buttons. Circles are reserved for stamps, the signal sun and rotational marks. |
| **Imagery** | No stock or AI illustration. Visuals are either real-time 3D or typographic / geometric constructions (barcodes, stamps, diagrams). |

### Colour tokens

| Token | Value | Role |
| --- | --- | --- |
| `ink` | `#0a0a09` | Carbon black — dark scenes, type on paper |
| `coal` | `#151513` | Raised dark surface (used sparingly) |
| `bone` | `#ede8dc` | Warm paper — light scenes, type on dark |
| `paper` | `#d9d1bf` | Secondary warm tone, rules, inactive fills |
| `signal` | `#ff4a17` | Vermilion accent — suns, CTAs, active states, one letter of the footer wordmark |
| `ash` | `#9b968a` | Muted metadata on dark |

### Typographic scale

- Display XL: `clamp(4rem, 15.5vw, 22rem)` — Anton, uppercase, leading `0.8`, tracking `-0.02em`.
- Display L: `clamp(3.4rem, 7.5vw, 8rem)` — section statements.
- Editorial: `clamp(2.4rem, 5vw, 5.2rem)` — Instrument Serif, normal + italic.
- Body: `15–18px` Space Grotesk, line-height `1.6`.
- Meta: `10–12px` JetBrains Mono, uppercase, tracking `0.18–0.26em`.

---

## 2. Scene-by-scene concepts

| Scene | Ground | Visual concept | Signature interaction |
| --- | --- | --- | --- |
| **Preloader** | Ink | Kinetic masthead: giant NEXUS, rotating atelier stamp, mechanical counter 000→100, phase log. | Vertical slat curtain lifts, revealing the hero already in motion. |
| **Hero** | Ink + signal sun | Oversized three-line headline anchored bottom-left; _Signal Relic_ (chrome torus, obsidian monolith, glass gyros, vermilion orb) floats centre-right across a flat vermilion sun. | Mouse parallax, click pulse, scroll-driven camera dolly + deconstruction of the relic. |
| **01 Experience** | Bone | An editorial index beside a black "viewing chamber" containing three real-time 3D exhibits. | Chapter switching morphs the 3D scene (Chrome District → Liquid Signal → Synaptic Field); cursor parallax inside the chamber. |
| **02 Technology** | Ink | Technical schematic: orbital stack diagram with crosshairs, ticks and eight numbered nodes; live readout with code specimen. | Hover / focus / tap a node to rewire the readout; only one orange selection. |
| **03 About** | Bone + vermilion poster | Magazine profile spread: a typographic creator poster with barcode and rotating stamp; serif tagline, bio, capability register, premium black LinkedIn bar. | Poster clip-wipe, rotating stamp, magnetic LinkedIn block. |
| **04 Contact** | Signal | Full-bleed vermilion poster: massive "LET'S go / BEYOND.", concentric orbit lines, rotating stamp and black CTA block. | Editorial link block with sliding arrow; marquee hand-off into the footer. |
| **Footer** | Ink | Cropped giant NEXUS wordmark (orange X), sitemap, creator credit, live local clock. | Marquee ticker, watermark scroll reveal, back to top. |

---

## 3. 3D direction (real-time, not imagery)

All 3D is rendered in-browser with React Three Fiber / Three.js using physically based materials,
procedural studio lighting from Drei `<Environment>` + `<Lightformer>` rigs, and no external HDRs or textures.

1. **Hero — Signal Relic**
   - Polished chrome torus (`metalness 1`, low roughness), metallic obsidian glass monolith, twin chrome
     gyroscope rings, glossy vermilion "signal" orb with an internal point light, chrome satellites, lacquer plinth.
   - Camera: scroll-driven dolly, mouse-driven parallax, click pulse (scale pop, flare, camera kick).
   - Scroll: relic rotates, explodes (monolith lifts, rings shear), camera moves in.
2. **Experience — Three Exhibits**
   - _Chrome District_ — architectural cluster of chrome towers around a vermilion sun.
   - _Liquid Signal_ — twisted chrome ribbon field displaced in real time with a vermilion vein.
   - _Synaptic Field_ — instanced chrome/vermilion swarm orbiting a glowing core.
   - Switching chapters remounts the scene with an entry swoop (scale / rotation spring).
3. **Performance & resilience**
   - DPR capped (`[1, 1.75]` hero, `[1, 1.5]` chamber), mobile geometry / instance counts reduced, offscreen
     scenes demand-render, reduced-motion users get static compositions with native scrolling.
   - WebGL2 detection and an error boundary with a typographic fallback for unsupported environments.

---

## 4. Motion system

- **GSAP + ScrollTrigger** — scroll-triggered scene reveals: masked line lifts, rule draws, poster clip-wipes,
  diagram spin-ins, watermark rise. Lenis smooth scroll is driven from GSAP's ticker.
- **Framer Motion** — interface transitions: preloader hand-off state, header/menu curtain, animated readout
  crossfades, accordion / chapter detail transitions.
- **CSS** — ambient marquees, stamps, equaliser and breathing marks.
- **Custom cursor** — dot + trailing ring on fine pointers, contextual labels via `data-cursor-label`.
- **Reduced motion** — all non-essential transforms, Lenis and 3D animation are disabled; content is complete
  and visible without motion.

---

## 5. Accessibility & quality bar

- Semantic landmarks, one `h1`, logical heading order, skip link, visible `:focus-visible` rings on both grounds.
- All controls are real `<button>` / `<a>` elements with ARIA state (`aria-expanded`, `aria-pressed`,
  `aria-current`, `aria-controls`); diagram nodes and chapter controls are fully keyboard operable.
- Contrast: bone on ink ≈ 15:1, ink on bone ≈ 15:1, ink on signal ≈ 5.4:1, signal on ink ≈ 5.4:1.
- Mobile-first breakpoints: 360, 390, 768, 1024, 1280, 1440, 1920 px. No horizontal overflow (`overflow-x: clip`).
- External LinkedIn links always use `target="_blank" rel="noopener noreferrer"`; URL lives in `src/config/site.ts`.

## 6. Architecture

```
src/
  config/site.ts            identity, navigation, editable LinkedIn URL
  data/                     experience chapters, stats, tech stack, principles, tickers
  lib/                      gsap, scroll (Lenis), reveal helpers, audio, utils
  context/                  procedural sound provider
  hooks/                    media query, active section, header theme
  components/
    layout/                 Header, MenuOverlay, Preloader, Footer, Cursor, ScrollRail, Grain
    sections/               Hero, Experience, Technology, About, Contact
    three/                  HeroCanvas (Signal Relic), ExperienceCanvas (3 exhibits), fallback
    ui/                     Magnetic, ArrowButton, Stamp, SoundToggle, Counter, Logo
```
