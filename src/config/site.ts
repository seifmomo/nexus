/**
 * NEXUS — single source of truth for identity, navigation and links.
 * Edit the creator block or the LinkedIn URL here; every section reads from this file.
 */
export const siteConfig = {
  name: 'NEXUS',
  issue: 'VOL. 01 — 2026',
  creator: {
    /** Displayed as the creator's name across hero, about and footer. */
    name: 'SEIF ELDIN',
    /** Editorial casing used inside running copy. */
    displayName: 'Seif Eldin',
    /** Signature line requested for the personal brand. */
    signature: 'Independent Developer & Creative Technologist',
    /** Exact footer credit. */
    credit: 'Designed & Developed by Seif Eldin',
    /** Exact brand tagline. */
    tagline: 'Turning ideas into extraordinary digital experiences.',
    /** Editable destination for every LinkedIn action. Opens in a new tab. */
    linkedin: 'https://www.linkedin.com/in/seif-eldin-mohamed/',
    availability: 'Available for select projects — 2026',
  },
  nav: [
    { id: 'home', label: 'Home', index: '00' },
    { id: 'experience', label: 'Experience', index: '01' },
    { id: 'technology', label: 'Technology', index: '02' },
    { id: 'about', label: 'About', index: '03' },
    { id: 'contact', label: 'Contact', index: '04' },
  ],
  hero: {
    issue: 'Portfolio — Vol. 01 / 2026',
    headline: 'BEYOND THE DIGITAL.',
    subheadline: 'Explore the intersection of imagination, intelligence, and technology.',
  },
} as const;

export type NavItem = (typeof siteConfig.nav)[number];
export type SectionId = NavItem['id'];

export const SECTION_IDS: SectionId[] = siteConfig.nav.map((item) => item.id);
