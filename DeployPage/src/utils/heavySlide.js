/* ========================================================================= */
/* HEAVY SLIDE — tune the weight of the Works slider and the About team row  */
/*                                                                           */
/* Each one has its own settings below, so you can tune them separately.     */
/* Edit a number, save, and the page updates.                                */
/*                                                                           */
/*   mass        Heavier feel and slower to get going. Higher = heavier.     */
/*   stiffness   How hard the row is pulled to where you scrolled.           */
/*               Lower = longer, floatier slide.                             */
/*   damping     Friction. Keep it at or above 2 * sqrt(stiffness * mass),   */
/*               or the row overshoots and bounces back.                     */
/*               (22 and 2 -> 13.3 or more.  10 and 4 -> 12.6 or more.)      */
/*   wheelSpeed  Distance moved per bit of mouse wheel. Lower = less travel. */
/*   throwMs     How far it keeps sliding after a drag is let go.            */
/* ========================================================================= */

// Works page, slider view
export const WORKS_SLIDER = {
  mass: 0.2,
  stiffness: 30,
  damping: 6,
  wheelSpeed: 0.6,
  throwMs: 200,
};

// About page, "PPL BEHIND NRQ" team row
export const TEAM_SLIDER = {
  mass: 0.2,
  stiffness: 30,
  damping: 6,
  wheelSpeed: 0.6,
  throwMs: 200,
};
