import React, { useRef, useEffect, useLayoutEffect, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import MaskedWordStagger from '../MaskedWordStagger';
import useIsMobile from '../../utils/useIsMobile';
import hamzaImage from '../../assets/about/Team A Pictures/Hamza.webp';

/* ========================================================================= */
/* ABOUT TEAM SECTION                                                        */
/* "PPL BEHIND NRQ™" - Founders showcase and core multidisciplinary team     */
/* ========================================================================= */
const base = import.meta.env.BASE_URL || './';

const FOUNDERS = [
  {
    name: 'Mostafa Yasser',
    role: 'Co-Founder / Brand Designer / UI/UX Designer',
    image: `${base}images/about/founder-mostafa-yasser.png`,
  },
  {
    name: 'Hossam Hassan',
    role: 'Co-Founder / Head of Development / Software Engineer',
    image: `${base}images/about/founder-hossam-hassan.png`,
  },
  {
    name: 'Anas El Sharief',
    role: 'Co-Founder / Software Engineer',
    image: `${base}images/about/team-anas-el-sharief.png`,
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
    image: `${base}images/about/team-alaa-kabil.png`,
  },
  {
    name: 'Okaby',
    role: 'Art Director / Photographer',
    image: `${base}images/about/team-okaby.jpg`,
  },
  {
    name: 'Marwan Yasser',
    role: 'Video Editor',
    image: `${base}images/about/team-marwan-yasser.png`,
  },
  {
    name: 'Hamza Hassan',
    role: 'Data Analyst / Video Editor ',
    image: hamzaImage,
  },
];

/* One shared name tag follows the cursor with inertia across all team photos (hover-capable devices only).
   Moving between photos keeps the box open and only swaps the lines with a masked stagger. */
const TAG_OFFSET = 14;
const TAG_EASE = 0.03; // 0-1, lower = heavier, more magnetic drag
const TAG_EASE_CURVE = [0, 0.8, 0.2, 1];
const LEAVE_GRACE_MS = 80; // lets the pointer cross the gap between photos without closing the box

function TeamCard({ member, onEnter, onMove, onLeave, scroller }) {
  return (
    <div className={`about-core-team-card flex flex-col group ${scroller ? 'shrink-0 basis-[calc((100%-2.5vw)/4)]' : ''}`}>
      <div
        className="about-core-team-media relative w-full aspect-[345/266.6] rounded-[4px] md:rounded-[0.2778vw] overflow-hidden mb-[0.6944vw] bg-[#121214]"
        onMouseEnter={(e) => onEnter(member, e)}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      >
        <img src={member.image} alt={member.name} className="w-full h-full object-cover" loading="lazy" decoding="async" draggable={false} />
      </div>
      <div className="about-core-team-info motion-blur-target [@media(hover:hover)_and_(min-width:769px)]:hidden">
        <h3 className="about-core-team-name text-[12px] sm:text-[0.6944vw] font-semibold text-white tracking-[-0.03em] leading-snug">{member.name}</h3>
        <p className="about-core-team-role text-[11px] sm:text-[0.6944vw] font-semibold text-[#747474] tracking-[-0.03em] mt-[0.1389vw]">{member.role}</p>
      </div>
    </div>
  );
}

/* Desktop: 4 cards visible; wheel over the cards or a drag reveals the rest (finite, not looping).
   The page stays locked whenever the cursor is anywhere over the row, gaps included. */
const WHEEL_EASE = 0.12;

function TeamScroller({ children }) {
  const viewRef = useRef(null);
  const trackRef = useRef(null);
  const posRef = useRef(0);
  const targetRef = useRef(0);
  const dragRef = useRef(null);

  const maxScroll = useCallback(() => {
    const v = viewRef.current, t = trackRef.current;
    return v && t ? Math.max(0, t.scrollWidth - v.clientWidth) : 0;
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    let raf;
    const frame = () => {
      const max = maxScroll();
      targetRef.current = Math.min(max, Math.max(0, targetRef.current));
      const d = targetRef.current - posRef.current;
      posRef.current = Math.abs(d) < 0.1 ? targetRef.current : posRef.current + d * WHEEL_EASE;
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
      // Anywhere over this row (cards and the gaps between them) the page stays locked, even at the ends
      e.preventDefault();
      e.stopImmediatePropagation();
      targetRef.current = Math.min(max, Math.max(0, t + delta));
    };
    window.addEventListener('wheel', onWheel, { passive: false, capture: true });

    const onDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      dragRef.current = { id: e.pointerId, x: e.clientX, start: targetRef.current, moved: false, last: e.clientX, lastT: performance.now(), v: 0 };
    };
    const onMove = (e) => {
      const d = dragRef.current;
      if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x;
      if (!d.moved) {
        if (Math.abs(dx) < 4) return;
        d.moved = true;
        try { view.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        view.style.cursor = 'grabbing';
      }
      const now = performance.now();
      d.v = ((d.last - e.clientX) / Math.max(1, now - d.lastT)) * 0.7 + d.v * 0.3; // px/ms
      d.last = e.clientX; d.lastT = now;
      targetRef.current = Math.min(maxScroll(), Math.max(0, d.start - dx));
      posRef.current += (targetRef.current - posRef.current) * 0.6;
    };
    const onUp = (e) => {
      const d = dragRef.current;
      if (!d || (e && e.pointerId !== d.id)) return;
      dragRef.current = null;
      view.style.cursor = '';
      if (d.moved && performance.now() - d.lastT < 80) targetRef.current += d.v * 180; // small flick glide
    };
    view.addEventListener('pointerdown', onDown);
    view.addEventListener('pointermove', onMove);
    view.addEventListener('pointerup', onUp);
    view.addEventListener('pointercancel', onUp);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('wheel', onWheel, { capture: true });
      view.removeEventListener('pointerdown', onDown);
      view.removeEventListener('pointermove', onMove);
      view.removeEventListener('pointerup', onUp);
      view.removeEventListener('pointercancel', onUp);
    };
  }, [maxScroll]);

  return (
    <div ref={viewRef} data-lenis-prevent-wheel className="about-core-team-view overflow-hidden touch-pan-y select-none" style={{ cursor: 'grab' }}>
      <div ref={trackRef} className="flex gap-[0.8333vw] will-change-transform">
        {children}
      </div>
    </div>
  );
}

function useTeamTag() {
  const tagRef = useRef(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const rafRef = useRef(null);
  const leaveTimer = useRef(null);
  const measureRef = useRef(null);
  const [active, setActive] = useState(null);
  const [boxWidth, setBoxWidth] = useState(null);

  // Measure how wide the box needs to be for the current person, so the width can animate between people
  useLayoutEffect(() => {
    if (active && measureRef.current) setBoxWidth(Math.ceil(measureRef.current.getBoundingClientRect().width));
  }, [active]);

  const draw = () => {
    if (tagRef.current) tagRef.current.style.transform = `translate3d(${current.current.x.toFixed(2)}px, ${current.current.y.toFixed(2)}px, 0)`;
  };
  const tick = () => {
    const c = current.current, t = target.current;
    c.x += (t.x - c.x) * TAG_EASE;
    c.y += (t.y - c.y) * TAG_EASE;
    draw();
    rafRef.current = requestAnimationFrame(tick);
  };
  const setTarget = (e) => { target.current = { x: e.clientX + TAG_OFFSET, y: e.clientY + TAG_OFFSET }; };

  const onEnter = (member, e) => {
    clearTimeout(leaveTimer.current);
    setTarget(e);
    if (!rafRef.current) { // box was closed: start at the cursor; otherwise keep gliding from where it is
      current.current = { ...target.current };
      draw();
      rafRef.current = requestAnimationFrame(tick);
    }
    setActive(member);
  };
  const onLeave = () => {
    clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => setActive(null), LEAVE_GRACE_MS);
  };
  const stopLoop = () => {
    if (active === null) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
  };
  useEffect(() => () => { clearTimeout(leaveTimer.current); cancelAnimationFrame(rafRef.current); }, []);

  const tag = createPortal(
    <div
      ref={tagRef}
      aria-hidden="true"
      className="hidden [@media(hover:hover)_and_(min-width:769px)]:block fixed top-0 left-0 pointer-events-none"
      style={{ willChange: 'transform', zIndex: 2147483000 }}
    >
      {/* Invisible copy used only to measure the width the current person's box needs */}
      {active && (
        <div ref={measureRef} className="absolute top-0 left-0 invisible whitespace-nowrap px-[0.6944vw] w-max">
          <div className="text-[0.6944vw] font-semibold tracking-[-0.03em] leading-snug">{active.name}</div>
          <div className="text-[0.6944vw] font-semibold tracking-[-0.03em] leading-snug">{active.role}</div>
        </div>
      )}
      <AnimatePresence onExitComplete={stopLoop}>
        {active && boxWidth !== null && (
          <motion.div
            key="box"
            className="bg-black overflow-hidden whitespace-nowrap"
            initial={{ height: 0, width: boxWidth }}
            animate={{
              height: 'auto',
              width: boxWidth,
              transition: {
                height: { duration: 0.55, ease: TAG_EASE_CURVE },
                width: { duration: 0.6, ease: TAG_EASE_CURVE }
              }
            }}
            exit={{ height: 0, transition: { duration: 0.35, ease: TAG_EASE_CURVE, delay: 0.1 } }}
          >
            <div className="px-[0.6944vw] py-[0.4167vw]">
              {[0, 1].map((i) => (
                <div key={i} className="overflow-hidden">
                  <AnimatePresence mode="wait" initial>
                    <motion.div
                      key={active.name}
                      className={`text-[0.6944vw] font-semibold tracking-[-0.03em] leading-snug ${i === 0 ? 'text-white' : 'text-[#747474]'}`}
                      initial={{ y: '105%' }}
                      animate={{ y: '0%', transition: { duration: 0.6, ease: TAG_EASE_CURVE, delay: 0.12 + i * 0.1 } }}
                      exit={{ y: '105%', transition: { duration: 0.25, ease: TAG_EASE_CURVE, delay: i * 0.05 } }}
                    >
                      {i === 0 ? active.name : active.role}
                    </motion.div>
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body
  );

  return { tag, onEnter, onMove: setTarget, onLeave };
}

export default function AboutTeam() {
  const teamTag = useTeamTag();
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
            <div key={founder.name} className="about-founder-card relative w-full aspect-[242/314] rounded-[4px] md:rounded-[0.2778vw] overflow-hidden bg-[#121214]">
              <img 
                src={founder.image} 
                alt={`${founder.name} - ${founder.role}`} 
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-4 sm:bottom-[1.1111vw] sm:left-[1.1111vw] z-10 motion-blur-target pr-3">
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
          <MaskedWordStagger amount={0.01} delay={0.1} className="text-[18px] sm:text-[1.5278vw] font-bold text-white tracking-[-0.03em] leading-[1.2] motion-blur-target pt-[2.4vw]">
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
        {teamTag.tag}
      </div>
    </section>
  );
}
