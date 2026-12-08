/* ========================================================================= */
/* "STAGGER 1" — the site's text animation                                    */
/* Each line slides up from behind a mask, and leaves upward. No fading.      */
/* Wrap every line in an `overflow-hidden` element. Not used by the navbar,   */
/* the project pages or the project card hover.                               */
/* ========================================================================= */

export const STAGGER_1 = {
  ease: [0.315, -0.011, 0, 0.986],
  duration: 1.5,        // seconds for a line to slide in
  lineDelay: 0.035,     // gap between one line and the next
  exitDuration: 0.8,
  exitLineDelay: 0.02,
};

export const stagger1Hidden = { y: '105%', opacity: 1 };

/** Slide-in state for line `index`; `delay` holds back the whole block. */
export const stagger1In = (index = 0, delay = 0) => ({
  y: '0%',
  opacity: 1,
  transition: {
    duration: STAGGER_1.duration,
    ease: STAGGER_1.ease,
    delay: delay + index * STAGGER_1.lineDelay,
  },
});

/** Slide-out state for line `index`. */
export const stagger1Out = (index = 0) => ({
  y: '-105%',
  opacity: 1,
  transition: {
    duration: STAGGER_1.exitDuration,
    ease: STAGGER_1.ease,
    delay: index * STAGGER_1.exitLineDelay,
  },
});
