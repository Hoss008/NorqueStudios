import { BUNDLED, PUBLIC } from './phoneImages.generated';

const base = import.meta.env.BASE_URL;
const smaller = new Map([...BUNDLED, ...PUBLIC.map(([from, to]) => [base + from, base + to])]);

/** The phone-sized copy of an image on phone-width screens; otherwise the image itself. */
export default function phoneSrc(src) {
  if (!window.matchMedia('(max-width: 768px)').matches) return src;
  return smaller.get(src) ?? src;
}
