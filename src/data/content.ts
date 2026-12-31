export type SceneKind = 'worlds' | 'interfaces' | 'systems';

export interface ExperienceChapter {
  id: SceneKind;
  index: string;
  title: string;
  kicker: string;
  description: string;
  deliverables: string[];
  figure: string;
  sceneName: string;
  sceneCode: string;
}

export const EXPERIENCES: ExperienceChapter[] = [
  {
    id: 'worlds',
    index: '01',
    title: 'Immersive Worlds',
    kicker: 'Real-time 3D / Spatial',
    description:
      'Living environments built in WebGL — chrome architecture, studio-lit materials and camera moves that turn a visit into a place. Every frame is rendered live, never pre-recorded.',
    deliverables: ['Three.js / R3F', 'PBR materials', 'Camera choreography'],
    figure: 'FIG. 01',
    sceneName: 'Chrome District',
    sceneCode: 'SCENE_01 / ARCHITECTURE',
  },
  {
    id: 'interfaces',
    index: '02',
    title: 'Living Interfaces',
    kicker: 'Motion / Interaction',
    description:
      'Interfaces that answer back. Scroll-linked choreography, magnetic controls and fluid geometry make every gesture feel mechanical, tactile and precise.',
    deliverables: ['GSAP ScrollTrigger', 'Lenis motion', 'Interaction design'],
    figure: 'FIG. 02',
    sceneName: 'Liquid Signal',
    sceneCode: 'SCENE_02 / KINETIC SURFACE',
  },
  {
    id: 'systems',
    index: '03',
    title: 'Intelligent Systems',
    kicker: 'Generative / Connected',
    description:
      'Systems with a pulse — generative tooling, data-reactive visuals and adaptive layers that respond to people in real time while staying fast, legible and accessible.',
    deliverables: ['Instanced rendering', 'Generative logic', 'Design systems'],
    figure: 'FIG. 03',
    sceneName: 'Synaptic Field',
    sceneCode: 'SCENE_03 / NODE SWARM',
  },
];

export interface Stat {
  value: number;
  suffix: string;
  prefix?: string;
  label: string;
  detail: string;
}

export const STATS: Stat[] = [
  {
    value: 0,
    suffix: '',
    label: 'Templates',
    detail: 'Nothing pre-made. Every scene begins as a blank canvas.',
  },
  {
    value: 100,
    suffix: '%',
    label: 'Handcrafted',
    detail: 'Type, motion, shaders and light shaped by hand.',
  },
  {
    value: 60,
    suffix: 'FPS',
    label: 'Target frame rate',
    detail: 'Tuned for smooth motion on every screen size.',
  },
  {
    value: 1,
    suffix: '',
    label: 'Creative mind',
    detail: 'One point of view connecting every dimension.',
  },
];

export const CAPABILITIES = [
  { index: '01', label: 'Creative Development', note: 'Idea → interface' },
  { index: '02', label: 'Real-time 3D & WebGL', note: 'Three.js / R3F' },
  { index: '03', label: 'Interaction & Motion', note: 'GSAP / Framer Motion' },
  { index: '04', label: 'Technical Art Direction', note: 'System → screen' },
];

export const DISCIPLINES = [
  'Creative Development',
  'Real-time 3D',
  'Interaction Design',
  'Motion Systems',
  'Generative Art',
  'Art Direction',
];

export const FOOTER_TICKER = [
  'Available for select projects',
  'Creative development',
  'Real-time 3D',
  'Interaction & motion',
  'Independent — worldwide',
];
