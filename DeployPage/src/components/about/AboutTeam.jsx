import phoneSrc from '../../utils/phoneSrc';
import React, { useRef, useEffect, useLayoutEffect, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import MaskedWordStagger from '../MaskedWordStagger';
import { STAGGER_1, stagger1Hidden } from '../../utils/stagger1';
import useIsMobile from '../../utils/useIsMobile';
import { CURSOR_EASE } from '../../utils/cursorHeaviness'; // how heavy the cursor box feels, tuned in that file
import { TEAM_SLIDER } from '../../utils/heavySlide'; // the row's weight is tuned in that file
import hamzaImage from '../../assets/about/Team A Pictures/Hamza.webp';

const SLIDER_SPRING = { stiffness: TEAM_SLIDER.stiffness, damping: TEAM_SLIDER.damping, mass: TEAM_SLIDER.mass };
const SLIDER_WHEEL_SPEED = TEAM_SLIDER.wheelSpeed;

/* ========================================================================= */
/* ABOUT TEAM SECTION                                                        */
/* "PPL BEHIND NRQ™" - Founders showcase and core multidisciplinary team     */
/* ========================================================================= */
const base = import.meta.env.BASE_URL || './';

const FOUNDERS = [
  {
    name: 'Mostafa Yasser',
    role: 'Co-Founder / Brand Designer / UI/UX Designer',
    image: `${base}images/about/founder-mostafa-yasser.webp`,
    kind: 'founder', // gets the bigger name box
  },
  {
    name: 'Hossam Hassan',
    role: 'Co-Founder / Head of Development / Software Engineer',
    image: `${base}images/about/founder-hossam-hassan.webp`,
    kind: 'founder', // gets the bigger name box
  },
  {
    name: 'Anas El Sharief',
    role: 'Co-Founder / Software Engineer',
    image: `${base}images/about/team-anas-el-sharief.webp`,
    kind: 'founder', // gets the bigger name box
  },
];

const TEAM = [
  {
    name: 'Qandil',
    role: 'Graphic Designer',
    image: `${base}images/about/team-qandil.png`,
  },
  {
    name: 'Alaa Kabil',
    role: 'Graphic Designer',
    image: `${base}images/about/team-alaa-kabil.webp`,
  },
  {
    name: 'Okaby',
    role: 'Art Director / Photographer',
    image: `${base}images/about/team-okaby.webp`,
  },
  {
    name: 'Marwan Yasser',
    role: 'Video Editor',
    image: `${base}images/about/team-marwan-yasser.png`,
  },
  {
    name: 'Hamza Hassan',
    role: 'Video Editor / Data Analyst ',
    image: hamzaImage,
  },
];

/* Over the founder and team photos the mouse cursor IS the name box (hover-capable devices only): the real cursor is hidden
   and a small black square sits exactly where it is, then grows into the box. The founders and Team A each have their
   own box: moving between photos of one set keeps its box open and only swaps the lines with a masked stagger, while
   going from one set to the other closes one box and opens a separate one. */
const TAG_EASE = CURSOR_EASE;
/* Hover box, in steps: a small black square pops in (scale 0 to 1), then it grows (wider and taller) into the
   full box, then the name and title slide in. Leaving is one quick motion: the text slides out while the box
   shrinks away towards the cursor.
   All motion uses stagger 1's curve (the curve only, not its stagger); leaving uses it reversed. */
const reverseCurve = ([x1, y1, x2, y2]) => [1 - x2, 1 - y2, 1 - x1, 1 - y1]; // the same curve played backwards
const TAG_EASE_IN = STAGGER_1.ease;
const TAG_EASE_OUT = reverseCurve(STAGGER_1.ease);
const TAG_SQUARE_SIZE = 0.4;   // the starting square's side, as a share of the finished box's height (smaller = more growth to see)
const TAG_SQUARE_IN_S = 0.3;   // step 1: the square pops in
const TAG_WIDEN_S = 0.5;       // step 2: the square grows, wider and taller, into the full box
const TAG_TEXT_AT_S = TAG_SQUARE_IN_S + TAG_WIDEN_S * 0.6; // step 3: the text starts when the box is most of the way open
const TAG_EXIT_S = 0.3;        // leaving: the box shrinks away in one quick motion (not in steps)
// Name/role lines: stagger 1's motion at a quicker pace. `start` holds the first line back.
const TAG_LINE_IN = (i, start = 0.08) => ({ y: '0%', opacity: 1, transition: { duration: 0.6, ease: STAGGER_1.ease, delay: start + i * 0.05 } });
const TAG_LINE_OUT = (i) => ({ y: '-105%', opacity: 1, transition: { duration: 0.2, ease: STAGGER_1.ease, delay: i * 0.015 } });
/* Text sizes inside the box: team members use the small size; founders keep their own (bigger) name size */
const tagLineClass = (member, i) => (member.kind === 'founder' && i === 0
  ? 'text-[1.5278vw] font-bold tracking-[-0.03em] leading-tight'
  : 'text-[0.6944vw] font-semibold tracking-[-0.03em] leading-snug');
// Space between the box's edge and its text: founders get a roomier box
const tagPadClass = (member) => (member.kind === 'founder' ? 'px-[1.1111vw] py-[0.8333vw]' : 'px-[0.6944vw] py-[0.4167vw]');
const tagLineGap = (member, i) => (member.kind === 'founder' && i === 1 ? 'mt-[0.2778vw]' : '');
const TAG_TEXT_OUT_MS = 70;   // leaving: the text starts sliding out, and the box starts closing just behind it
const LEAVE_GRACE_MS = 80; // lets the pointer cross the gap between photos without closing the box

/* Desktop row: the cards are a little narrower than four-to-a-row (which would be 23.9583vw), so the next one peeks in
   at the right edge (by about 5vw). Only the frame narrows: it keeps its height, and the photo keeps the full
   four-to-a-row size behind it, so its sides are trimmed instead of the picture being squashed or shrunk. */
const ROW_CARD = 'shrink-0 basis-[22.5vw]';
const ROW_FRAME = 'h-[18.5139vw]';
const ROW_PHOTO = 'absolute top-0 left-1/2 -translate-x-1/2 w-[23.9583vw] max-w-none h-full object-cover';

function TeamCard({ member, onEnter, onMove, onLeave, scroller }) {
  return (
    <div className={`about-core-team-card flex flex-col group ${scroller ? ROW_CARD : ''}`}>
      <div
        data-member={member.name}
        className={`about-core-team-media relative w-full ${scroller ? ROW_FRAME : 'aspect-[345/266.6]'} rounded-[4px] md:rounded-[0.2778vw] overflow-hidden mb-[0.6944vw] bg-[#121214]`}
        onMouseEnter={(e) => onEnter(member, e)}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      >
        <img src={phoneSrc(member.image)} alt={member.name} className={scroller ? ROW_PHOTO : 'w-full h-full object-cover'} loading="lazy" decoding="async" draggable={false} />
      </div>
      <div className="about-core-team-info motion-blur-target [@media(hover:hover)_and_(min-width:769px)]:hidden">
        <h3 className="about-core-team-name text-[12px] sm:text-[0.6944vw] font-semibold text-white tracking-[-0.03em] leading-snug">{member.name}</h3>
        <p className="about-core-team-role text-[11px] sm:text-[0.6944vw] font-semibold text-[#747474] tracking-[-0.03em] mt-[0.1389vw]">{member.role}</p>
      </div>
    </div>
  );
}

/* Desktop: 4 cards visible and the fifth peeking; the wheel over the cards reveals the rest (finite, not looping; no click-and-drag).
   The page stays locked whenever the cursor is anywhere over the row, gaps included, until the last card has
   arrived (or the first is back); scrolling further in that direction scrolls the page.
   Scrolling moves a target; the row trails it on the same heavy spring as the Works slider. */

function TeamScroller({ children }) {
  const viewRef = useRef(null);
  const trackRef = useRef(null);
  const posRef = useRef(0);
  const targetRef = useRef(0);
  const velRef = useRef(0);

  const maxScroll = useCallback(() => {
    const v = viewRef.current, t = trackRef.current;
    return v && t ? Math.max(0, t.scrollWidth - v.clientWidth) : 0;
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    let raf;
    let last = null;
    const frame = (now) => {
      const dt = last == null ? 1 / 60 : Math.min(Math.max((now - last) / 1000, 0), 1 / 30);
      last = now;
      const max = maxScroll();
      targetRef.current = Math.min(max, Math.max(0, targetRef.current));

      const { stiffness, damping, mass } = SLIDER_SPRING;
      const steps = Math.max(1, Math.ceil(dt * 120)); // small steps keep the spring stable
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        const accel = (stiffness * (targetRef.current - posRef.current) - damping * velRef.current) / mass;
        velRef.current += accel * h;
        posRef.current += velRef.current * h;
      }
      if (Math.abs(targetRef.current - posRef.current) < 0.05 && Math.abs(velRef.current) < 0.5) {
        posRef.current = targetRef.current;
        velRef.current = 0;
      }
      posRef.current = Math.min(max, Math.max(0, posRef.current));
      if (trackRef.current) trackRef.current.style.transform = `translate3d(${(-posRef.current).toFixed(2)}px,0,0)`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    // Handled in the capture phase on window so smooth-scroll libraries never see wheel events over this row
    const onWheel = (e) => {
      if (!view.contains(e.target)) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const max = maxScroll();
      const t = targetRef.current;
      // Once the last card has fully arrived (scrolling down), or the first card is back (scrolling up), scrolling
      // further hands the wheel back to the page.
      // (Lenis ignores wheel events over elements marked data-lenis-prevent-wheel, so the mark is lifted just then.)
      const atEnd = delta > 0 && max > 0 && t >= max - 0.5 && posRef.current >= max - 8;
      const atStart = delta < 0 && max > 0 && t <= 0.5 && posRef.current <= 8;
      if (atEnd || atStart) { view.removeAttribute('data-lenis-prevent-wheel'); return; }
      view.setAttribute('data-lenis-prevent-wheel', '');
      // Everywhere else over the row (cards and the gaps between them) the page stays locked
      e.preventDefault();
      e.stopImmediatePropagation();
      targetRef.current = Math.min(max, Math.max(0, t + delta * SLIDER_WHEEL_SPEED));
    };
    window.addEventListener('wheel', onWheel, { passive: false, capture: true });

    // Dragging is switched off: the row only moves with the wheel. Stop the browser's own photo dragging too
    const noDrag = (e) => e.preventDefault();
    view.addEventListener('dragstart', noDrag);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('wheel', onWheel, { capture: true });
      view.removeEventListener('dragstart', noDrag);
    };
  }, [maxScroll]);

  return (
    <div ref={viewRef} data-lenis-prevent-wheel className="about-core-team-view overflow-hidden touch-pan-y select-none">
      <div ref={trackRef} className="flex gap-[0.8333vw] will-change-transform">
        {children}
      </div>
    </div>
  );
}

// The real cursor is hidden over either set of photos (both boxes use this same test, so they never disagree)
const CURSOR_AREAS = '.about-core-team-view, .about-founders-grid';

// One box for one set of photos: `members` are its people and `photoSelector` matches their photos
function useTeamTag(members, photoSelector) {
  const tagRef = useRef(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const rafRef = useRef(null);
  const leaveTimer = useRef(null);
  const measureRef = useRef(null);
  const boundsRef = useRef(null);  // the photo the box must stay beside (up and down only)
  const pointerRef = useRef({ x: 0, y: 0 });
  const pointerKnownRef = useRef(false); // the pointer has moved at least once, so pointerRef is real
  const leavingRef = useRef(false);  // a close has been scheduled (the pointer left the photo)
  const closingRef = useRef(null);   // the box's frame while it is closing (null otherwise)
  const squareRef = useRef(0);       // side of the small starting square, in px
  const trackingRef = useRef(false); // the box follows the pointer (not while it is closing)
  const [active, setActive] = useState(null);
  const [boxWidth, setBoxWidth] = useState(null);
  const [boxHeight, setBoxHeight] = useState(null);
  const [textHidden, setTextHidden] = useState(false); // true while the text is sliding out ahead of the box closing
  const [closeOrigin, setCloseOrigin] = useState('50% 50%'); // where the box shrinks towards when it closes (the cursor)
  const [widened, setWidened] = useState(false);     // the square has popped in and may now grow
  const justOpenedRef = useRef(false);               // the box was closed a moment ago, so hold the text back
  const isOpen = active !== null;
  const squareSize = boxHeight ? Math.round(boxHeight * TAG_SQUARE_SIZE) : 0;

  // After the square has popped in, let it grow; when the box closes, start over from a square
  useEffect(() => {
    if (!isOpen) { setWidened(false); return; }
    const widen = setTimeout(() => setWidened(true), TAG_SQUARE_IN_S * 1000);
    const settle = setTimeout(() => { justOpenedRef.current = false; }, (TAG_TEXT_AT_S + 0.2) * 1000);
    return () => { clearTimeout(widen); clearTimeout(settle); };
  }, [isOpen]);

  // Measure how wide the box needs to be for the current person, so the width can animate between people
  useLayoutEffect(() => {
    if (active && measureRef.current) {
      const rect = measureRef.current.getBoundingClientRect();
      setBoxWidth(Math.ceil(rect.width));
      setBoxHeight(Math.ceil(rect.height));
      squareRef.current = Math.round(rect.height * TAG_SQUARE_SIZE);
      aim(); // the square's size is known now, so centre it on the cursor
    }
  }, [active]);

  const draw = (y) => {
    if (tagRef.current) tagRef.current.style.transform = `translate3d(${current.current.x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
  };
  // Where the box's centre should be: the cursor, kept so the box stays inside the photo (up and down only), using its size right now
  const keptInside = (y) => {
    const bounds = boundsRef.current?.getBoundingClientRect();
    if (!bounds) return y;
    const box = tagRef.current?.querySelector('.bg-black');
    const height = box ? box.getBoundingClientRect().height : squareRef.current;
    return Math.max(bounds.top + height / 2, Math.min(y, bounds.bottom - height / 2));
  };
  // Live tracking. The row (or the whole page) can scroll under a still cursor, and the browser does not report that
  // as enter/leave, so look at what is under the pointer ourselves: open or swap the box when a photo is there, close it
  // when none is, and hide the real cursor only while it is over the row.
  const syncUnderCursor = () => {
    if (!pointerKnownRef.current) return;
    const { x, y } = pointerRef.current;
    const el = document.elementFromPoint(x, y);
    document.documentElement.classList.toggle('team-cursor-hidden', !!el?.closest?.(CURSOR_AREAS));
    const photo = el?.closest?.(photoSelector); // the other set's photos belong to the other box
    if (photo) {
      if (photo === boundsRef.current && trackingRef.current && !leavingRef.current) return;
      const member = members.find((m) => m.name === photo.dataset.member);
      if (member) enterCard(member, photo);
    } else if (trackingRef.current && !leavingRef.current) {
      onLeave();
    }
  };
  const tick = () => {
    syncUnderCursor();
    const c = current.current, t = target.current;
    c.x += (t.x - c.x) * TAG_EASE;
    c.y += (t.y - c.y) * TAG_EASE;
    draw(keptInside(c.y));
    rafRef.current = requestAnimationFrame(tick);
  };
  // The box is centred on the cursor, so it grows (and later closes) outwards from the cursor on both sides
  const aim = () => {
    const { x, y } = pointerRef.current;
    target.current = { x, y };
  };
  const setTarget = (e) => {
    pointerRef.current = { x: e.clientX, y: e.clientY };
    aim();
  };

  // While closing, the box shrinks towards wherever the cursor is right now (left of the box -> left side, right -> right side)
  const pointCloseAtCursor = () => {
    const r = closingRef.current;
    if (!r) return;
    const { x, y } = pointerRef.current;
    const fx = r.width ? Math.min(1, Math.max(0, (x - r.left) / r.width)) : 0;
    const fy = r.height ? Math.min(1, Math.max(0, (y - r.top) / r.height)) : 0;
    setCloseOrigin(`${(fx * 100).toFixed(1)}% ${(fy * 100).toFixed(1)}%`);
  };

  // Open the box for a photo (or swap it to another person's). The pointer position is already in pointerRef
  const enterCard = (member, photo) => {
    clearTimeout(leaveTimer.current);
    leavingRef.current = false;
    closingRef.current = null;
    boundsRef.current = photo; // the photo itself, so the box stops at the photo's bottom edge
    trackingRef.current = true;
    setCloseOrigin('50% 50%'); // opening grows outwards from the cursor
    aim();
    if (!rafRef.current) { // box was closed: start at the cursor; otherwise keep following it
      justOpenedRef.current = true;
      current.current = { ...target.current };
      draw(keptInside(current.current.y));
      rafRef.current = requestAnimationFrame(tick);
    }
    setTextHidden(false);
    setActive(member);
  };
  const onEnter = (member, e) => {
    pointerRef.current = { x: e.clientX, y: e.clientY };
    enterCard(member, e.currentTarget);
  };
  const onLeave = () => {
    clearTimeout(leaveTimer.current);
    leavingRef.current = true;
    leaveTimer.current = setTimeout(() => {
      trackingRef.current = false; // the box stays where the cursor left
      // Close towards the cursor: remember the box's frame, then keep pointing the shrink at the live cursor
      const box = tagRef.current?.querySelector('.bg-black');
      closingRef.current = box ? box.getBoundingClientRect() : null;
      pointCloseAtCursor();
      setTextHidden(true); // 1) the text slides out
      leaveTimer.current = setTimeout(() => setActive(null), TAG_TEXT_OUT_MS); // 2) the box closes right behind it
    }, LEAVE_GRACE_MS);
  };
  const stopLoop = () => {
    if (active === null) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
  };
  useEffect(() => () => { clearTimeout(leaveTimer.current); cancelAnimationFrame(rafRef.current); }, []);
  // Follow the pointer even while the row is being dragged (the row captures the pointer then)
  useEffect(() => {
    const follow = (e) => {
      pointerRef.current = { x: e.clientX, y: e.clientY };
      pointerKnownRef.current = true;
      if (trackingRef.current) aim();
      else pointCloseAtCursor();
      syncUnderCursor(); // also hides the real cursor over the gaps between photos
    };
    window.addEventListener('pointermove', follow, { passive: true });
    window.addEventListener('scroll', syncUnderCursor, { passive: true }); // the page scrolled under the cursor
    return () => {
      window.removeEventListener('pointermove', follow);
      window.removeEventListener('scroll', syncUnderCursor);
      document.documentElement.classList.remove('team-cursor-hidden');
    };
  }, []);

  const tag = createPortal(
    <div
      ref={tagRef}
      aria-hidden="true"
      className="hidden [@media(hover:hover)_and_(min-width:769px)]:block fixed top-0 left-0 pointer-events-none"
      style={{ willChange: 'transform', zIndex: 2147483000 }}
    >
      {/* Invisible copy used only to measure the width the current person's box needs */}
      {active && (
        <div ref={measureRef} className={`absolute top-0 left-0 invisible whitespace-nowrap w-max ${tagPadClass(active)}`}>
          <div className={tagLineClass(active, 0)}>{active.name}</div>
          <div className={`${tagLineClass(active, 1)} ${tagLineGap(active, 1)}`}>{active.role}</div>
        </div>
      )}
      <AnimatePresence onExitComplete={stopLoop}>
        {active && boxWidth !== null && boxHeight !== null && (
          <div key="centre" className="absolute top-0 left-0" style={{ transform: 'translate(-50%, -50%)' }}>
          <motion.div
            key="box"
            className="bg-black overflow-hidden whitespace-nowrap"
            style={{ transformOrigin: closeOrigin }}
            // 1) a small black square pops in from scale 0, 2) it grows (wider and taller) into the real box
            initial={{ width: squareSize, height: squareSize, scale: 0 }}
            animate={{
              width: widened ? boxWidth : squareSize,
              height: widened ? boxHeight : squareSize,
              scale: 1,
              transition: {
                scale: { duration: TAG_SQUARE_IN_S, ease: TAG_EASE_IN },
                width: { duration: TAG_WIDEN_S, ease: TAG_EASE_IN },
                height: { duration: TAG_WIDEN_S, ease: TAG_EASE_IN }
              }
            }}
            // leaving: one quick motion. The whole box shrinks away towards the cursor (see closeOrigin)
            exit={{
              scale: 0,
              transition: { duration: TAG_EXIT_S, ease: TAG_EASE_OUT }
            }}
          >
            <div className={tagPadClass(active)}>
              {[0, 1].map((i) => (
                <div key={i} className={`overflow-hidden ${tagLineGap(active, i)}`}>
                  <AnimatePresence mode="wait" initial>
                    {!textHidden && (
                    <motion.div
                      key={active.name}
                      className={`${tagLineClass(active, i)} ${i === 0 ? 'text-white' : 'text-[#747474]'}`}
                      initial={stagger1Hidden}
                      animate={TAG_LINE_IN(i, justOpenedRef.current ? TAG_TEXT_AT_S : 0.08)}
                      exit={TAG_LINE_OUT(i)}
                    >
                      {i === 0 ? active.name : active.role}
                    </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>,
    document.body
  );

  return { tag, onEnter, onMove: setTarget, onLeave };
}

export default function AboutTeam() {
  const founderTag = useTeamTag(FOUNDERS, '.about-founder-card');
  const teamTag = useTeamTag(TEAM, '.about-core-team-media');
  const isMobile = useIsMobile();
  const teamCards = TEAM.map((member) => (
    <TeamCard key={member.name} member={member} scroller={!isMobile} onEnter={teamTag.onEnter} onMove={teamTag.onMove} onLeave={teamTag.onLeave} />
  ));
  return (
    <section className="about-team-section w-full py-[4.1667vw] px-[0.8333vw]">
      <div className="w-full">
        {/* Section Heading */}
        <h2 className="about-team-title text-[32px] sm:text-[3.1944vw] font-semibold text-white tracking-[-0.03em] leading-none mb-[3.4722vw] uppercase motion-blur-target">
          PPL BEHIND NRQ™
        </h2>

        {/* ─── 1. Founders Grid (3 Equal Columns) ─── */}
        <div className="about-founders-grid grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-[0.8333vw] mb-[3.4722vw]">
          {FOUNDERS.map((founder) => (
            <div
              key={founder.name}
              data-member={founder.name}
              className="about-founder-card relative w-full aspect-[242/314] rounded-[4px] md:rounded-[0.2778vw] overflow-hidden bg-[#121214]"
              onMouseEnter={(e) => founderTag.onEnter(founder, e)}
              onMouseMove={founderTag.onMove}
              onMouseLeave={founderTag.onLeave}
            >
              <img 
                src={phoneSrc(founder.image)} 
                alt={`${founder.name} - ${founder.role}`} 
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
              {/* Name and role live in the cursor box on hover-capable desktops; touch and small screens keep them on the photo */}
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none [@media(hover:hover)_and_(min-width:769px)]:hidden" />
              <div className="absolute bottom-4 left-4 sm:bottom-[1.1111vw] sm:left-[1.1111vw] z-10 motion-blur-target pr-3 [@media(hover:hover)_and_(min-width:769px)]:hidden">
                <h3 className="about-founder-name text-[18px] sm:text-[1.5278vw] font-bold text-white tracking-[-0.03em] leading-tight">
                  {founder.name}
                </h3>
                <p className="about-founder-role text-[11px] sm:text-[0.6944vw] font-semibold text-white/90 tracking-[-0.03em] mt-[0.2778vw]">
                  {founder.role}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* ─── 2. Multidisciplinary Network Statement ─── */}
        <div className="about-team-network-statement max-w-[74vw] mb-[3.4722vw]">
          <MaskedWordStagger amount={0.01} className="text-[18px] sm:text-[1.5278vw] font-bold text-white tracking-[-0.03em] leading-[1.2] motion-blur-target pt-[2.4vw]">
            Behind NORQUE is a growing network of designers, developers, creatives and specialists who bring their own way of thinking to the table. Different backgrounds, different disciplines, one shared obsession with making things that feel right.
          </MaskedWordStagger>
        </div>

        {/* ─── 3. Core Team Grid / Mobile Carousel (4 Members) ─── */}
        {isMobile ? (
          <div className="about-core-team-container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-[0.8333vw]">
            {teamCards}
          </div>
        ) : (
          <>
            <TeamScroller>{teamCards}</TeamScroller>
            <p className="about-team-scroll-hint mt-0 text-right text-[0.6944vw] font-semibold text-white/70 tracking-[-0.03em] select-none">
              Scroll to discover Team A
            </p>
          </>
        )}
        {founderTag.tag}
        {teamTag.tag}
      </div>
    </section>
  );
}
