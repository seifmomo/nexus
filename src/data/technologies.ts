export type TechRing = 'inner' | 'outer';

export interface Technology {
  id: string;
  index: string;
  name: string;
  /** Compact label used on small screens inside the diagram. */
  short: string;
  category: string;
  blurb: string;
  snippet: string;
  ring: TechRing;
  /** Position on the orbit in degrees (0° = right, clockwise). */
  angle: number;
}

/** Orbit geometry shared by the SVG diagram and the DOM nodes. */
export const CONSTELLATION = {
  size: 640,
  center: 320,
  innerRadius: 152,
  outerRadius: 252,
} as const;

export const TECHNOLOGIES: Technology[] = [
  {
    id: 'three',
    index: '01',
    name: 'Three.js',
    short: '3JS',
    category: 'Real-time engine',
    blurb:
      'Scene graphs, PBR materials and studio lighting rigs. The engine behind both the Signal Relic and the three exhibits in the chamber.',
    snippet:
      'const relic = new THREE.Group();\nrelic.add(chromeRing, obsidian, signalOrb);\nrenderer.toneMapping = ACESFilmicToneMapping;',
    ring: 'inner',
    angle: 270,
  },
  {
    id: 'glsl',
    index: '02',
    name: 'GLSL',
    short: 'GLSL',
    category: 'Shader craft',
    blurb:
      'Vertex displacement, procedural surfaces and custom blends — written by hand when the standard material pipeline is not enough.',
    snippet:
      'float wave = sin(position.x * 2.4 + uTime) * uAmp;\nposition.z += wave;\ngl_FragColor = vec4(chrome, 1.0);',
    ring: 'inner',
    angle: 30,
  },
  {
    id: 'gsap',
    index: '03',
    name: 'GSAP',
    short: 'GSAP',
    category: 'Motion choreography',
    blurb:
      'ScrollTrigger timelines, masked line lifts and scrub-linked reveals, driven from a single ticker together with Lenis.',
    snippet:
      "gsap.timeline({ scrollTrigger: { trigger: '.scene', start: 'top 80%' } })\n  .from('.mask', { yPercent: 115, ease: 'expo.out' });",
    ring: 'inner',
    angle: 150,
  },
  {
    id: 'react',
    index: '04',
    name: 'React',
    short: 'RCT',
    category: 'Interface layer',
    blurb:
      'Composable, predictable UI architecture. Every section is a small system of real components — no page builders, no templates.',
    snippet:
      "'use client';\nexport function Experience({ chapter }: Props) {\n  return <Chamber scene={chapter.id} />;\n}",
    ring: 'outer',
    angle: 234,
  },
  {
    id: 'r3f',
    index: '05',
    name: 'R3F',
    short: 'R3F',
    category: 'Declarative 3D',
    blurb:
      'React Three Fiber keeps the 3D scene graph inside components, so lighting, geometry and state stay as clean as the interface.',
    snippet:
      '<Canvas dpr={[1, 1.75]} camera={{ fov: 32, position: [0, 0.2, 7.4] }}>\n  <SignalRelic scroll={progress} />\n</Canvas>',
    ring: 'outer',
    angle: 306,
  },
  {
    id: 'framer',
    index: '06',
    name: 'Framer Motion',
    short: 'MOTION',
    category: 'Interface transitions',
    blurb:
      'Springs and presence for menus, captions and crossfading readouts — the moments where the interface itself has to transform.',
    snippet:
      '<AnimatePresence mode="wait">\n  <motion.div key={selected.id} initial={{ opacity: 0, y: 14 }} … />\n</AnimatePresence>',
    ring: 'outer',
    angle: 54,
  },
  {
    id: 'tailwind',
    index: '07',
    name: 'Tailwind CSS',
    short: 'TW',
    category: 'Design tokens',
    blurb:
      'A CSS-first token layer: ink, bone, signal. The entire visual identity is encoded in a handful of variables, not scattered hex codes.',
    snippet:
      '@theme {\n  --color-ink: #0a0a09;\n  --color-bone: #ede8dc;\n  --color-signal: #ff4a17;\n}',
    ring: 'outer',
    angle: 126,
  },
  {
    id: 'audio',
    index: '08',
    name: 'Web Audio',
    short: 'AUDIO',
    category: 'Procedural sound',
    blurb:
      'No audio files. A quiet synthesised pad, breathing filter and hover ticks are generated live in the browser — off by default, always optional.',
    snippet:
      'const pad = ctx.createOscillator();\npad.frequency.value = 110;\npad.connect(filter).connect(master);',
    ring: 'outer',
    angle: 198,
  },
];

export interface Principle {
  index: string;
  title: string;
  detail: string;
}

export const PRINCIPLES: Principle[] = [
  {
    index: 'A',
    title: 'Concept first',
    detail: 'Every scene starts with an idea worth remembering — never a layout worth copying.',
  },
  {
    index: 'B',
    title: 'Motion with meaning',
    detail: 'Movement directs attention, explains state and rewards curiosity. Nothing moves for decoration.',
  },
  {
    index: 'C',
    title: 'Performance is craft',
    detail: 'Capped pixel ratios, on-demand rendering and reduced scenes on mobile keep the experience fluid.',
  },
  {
    index: 'D',
    title: 'Open by default',
    detail: 'Keyboard paths, visible focus, readable contrast and reduced-motion equivalents are part of the art direction.',
  },
];
