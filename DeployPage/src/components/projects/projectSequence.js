import mmsCover from '../../assets/projects/mms/MMS Cover.webp';
import mmsCoverMobile from '../../assets/projects/mms/MMS Cover Mobile.webp';
import axisCover from '../../assets/projects/axis/AXIS Cover.webp';
import axisCoverMobile from '../../assets/projects/axis/AXIS Cover Mobile.webp';
import stpnCover from '../../assets/projects/stephenson/STPN Cover.webp';
import stpnCoverMobile from '../../assets/projects/stephenson/STPN Cover Mobile.webp';
import fusionCover from '../../assets/projects/fusion/Fusion Cover.webp';
import fusionCoverMobile from '../../assets/projects/fusion/Fusion Cover Mobile.webp';
import sareeCover from '../../assets/projects/saree/SAREE Cover.webp';
import sareeCoverMobile from '../../assets/projects/saree/SAREE Cover Mobile.webp';
import nourvCover from '../../assets/projects/nourv/NRV Cover.webp';
import nourvCoverMobile from '../../assets/projects/nourv/NRV Cover Mobile.webp';

/* The next project's cover is a peek at the bottom of a project page, and it glides up into the hero of that project.
   On the way the image zooms out a little and the cover grows to the hero height (desktop). Tuned from the animation video.
   Keep the hero's own size in step with these (PROJECT_HERO_HEIGHT_VH is also hard-coded as h-[64.6vh] in each project page). */
export const PROJECT_HERO_HEIGHT_VH = 64.6;
export const PROJECT_HERO_SCALE = 1.03; // the image zoom once the cover has become the hero
// THE scale difference, shared by every project: a cover's intro starts this much bigger than its hero zoom and settles down to it.
// Both the project page's own intro and the next-project peek (the glide into the project) use it, so they always match.
export const PROJECT_INTRO_SCALE_RATIO = 1.15;
export const introScaleFor = (heroScale = PROJECT_HERO_SCALE) => heroScale * PROJECT_INTRO_SCALE_RATIO;
export const PROJECT_INTRO_SCALE = introScaleFor(PROJECT_HERO_SCALE);

/* To add a project: add one entry (id, path, title, subtitle, bg, cover, next). heroScale and introScale are filled in below for
   every entry, so a new project automatically gets the same scale difference. Set heroScale only if its cover needs another zoom. */
const PROJECT_ENTRIES = [
  {
    id: 'project-mms',
    path: '/projects/mms',
    title: 'MMS ARCHITECTS™',
    subtitle: 'Architecture Studio',
    bg: '#0a0e17',
    cover: mmsCover,
    mobileCover: mmsCoverMobile,
    coverScale: 1.3,
    heroScale: PROJECT_HERO_SCALE,
    next: 'project-axis'
  },
  {
    id: 'project-axis',
    path: '/projects/axis',
    title: 'AXIS® — RE',
    subtitle: 'Real Estate Company',
    bg: '#170103',
    cover: axisCover,
    mobileCover: axisCoverMobile,
    coverScale: 1.3,
    heroScale: PROJECT_HERO_SCALE,
    next: 'project-stephenson'
  },
  {
    id: 'project-stephenson',
    path: '/projects/stephenson',
    title: 'STEPHENSON®',
    subtitle: 'Clothing Brand',
    bg: '#100C0B',
    cover: stpnCover,
    mobileCover: stpnCoverMobile,
    coverScale: 1,
    heroScale: 1,
    next: 'project-fusion-form'
  },
  {
    id: 'project-fusion-form',
    path: '/projects/fusion-form',
    title: 'FUSION FORM®',
    subtitle: 'Architecture Development',
    bg: '#0a0a0b',
    cover: fusionCover,
    mobileCover: fusionCoverMobile,
    coverScale: 1.3,
    heroScale: PROJECT_HERO_SCALE,
    next: 'project-saree'
  },
  {
    id: 'project-saree',
    path: '/projects/saree',
    title: 'SARE’E',
    subtitle: 'Clothing Brand',
    bg: '#120D09',
    cover: sareeCover,
    mobileCover: sareeCoverMobile,
    coverScale: 1.3,
    heroScale: PROJECT_HERO_SCALE,
    next: 'project-nourv'
  },
  {
    id: 'project-nourv',
    path: '/projects/nourv',
    title: 'NOURV',
    subtitle: 'Clothing Brand',
    bg: '#170509',
    cover: nourvCover,
    mobileCover: nourvCoverMobile,
    coverScale: 1.3,
    heroScale: PROJECT_HERO_SCALE,
    next: 'project-mms'
  }
];

// Phones: the portrait covers' shape (height / width, as in ProjectMobile.css), and how far the peek is zoomed in
export const PHONE_COVER_RATIO = 1524 / 1170;
export const PHONE_PEEK_SCALE = 1.25;

// Phones get the portrait covers
const isPhone = typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches;

export const PROJECT_SEQUENCE = PROJECT_ENTRIES.map((project) => {
  const heroScale = project.heroScale ?? PROJECT_HERO_SCALE;
  return { ...project, cover: (isPhone && project.mobileCover) || project.cover, heroScale, introScale: introScaleFor(heroScale) };
});

export function getProjectMeta(id) {
  return PROJECT_SEQUENCE.find((p) => p.id === id) || null;
}

export function getNextProjectMeta(currentId) {
  const cur = getProjectMeta(currentId);
  if (!cur) return PROJECT_SEQUENCE[0];
  return getProjectMeta(cur.next) || PROJECT_SEQUENCE[0];
}

function parseHexRgb(hex) {
  const clean = (hex || '#000000').replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function lerpHexColor(fromHex, toHex, t) {
  const clamped = Math.max(0, Math.min(1, t));
  const [r1, g1, b1] = parseHexRgb(fromHex);
  const [r2, g2, b2] = parseHexRgb(toHex);
  const r = Math.round(r1 + (r2 - r1) * clamped);
  const g = Math.round(g1 + (g2 - g1) * clamped);
  const b = Math.round(b1 + (b2 - b1) * clamped);
  return `rgb(${r}, ${g}, ${b})`;
}
