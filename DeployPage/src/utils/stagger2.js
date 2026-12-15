/* ========================================================================= */
/* "STAGGER 2" — stagger 1 with more delay between lines                      */
/* Same curve, durations and mask (see stagger1.js); only the line gaps are   */
/* longer. Wrap every line in an `overflow-hidden` element.                   */
/* ========================================================================= */

import { STAGGER_1, stagger1Hidden, stagger1In, stagger1Out } from './stagger1';

export const STAGGER_2 = {
  ...STAGGER_1,
  lineDelay: 0.08,      // gap between one line and the next
  exitLineDelay: 0.04,
};

export const stagger2Hidden = stagger1Hidden;

/** Slide-in state for line `index`; `delay` holds back the whole block. */
export const stagger2In = (index = 0, delay = 0) =>
  stagger1In(0, delay + index * STAGGER_2.lineDelay);

/** Slide-out state for line `index`. */
export const stagger2Out = (index = 0) => {
  const out = stagger1Out(0);
  return { ...out, transition: { ...out.transition, delay: index * STAGGER_2.exitLineDelay } };
};
