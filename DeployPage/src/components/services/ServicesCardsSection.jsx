import React, { useState, useEffect, useRef } from 'react';
import './ServicesMobile.css';
import SnapInfiniteCarousel from '../SnapInfiniteCarousel';
import useIsMobile from '../../utils/useIsMobile';
import MaskedWordStagger from '../MaskedWordStagger';
import VisibleVideo from '../VisibleVideo';
import Heatwave from '../Heatwave';
import { STAGGER_1, stagger1Hidden, stagger1Out } from '../../utils/stagger1';
import { AnimatePresence } from 'framer-motion';

const base = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

const CARD_IMAGE = `${base}images/services/experience-card.png`;

const EXPERIENCE_CARDS = [
  {
    id: 'always-in-the-loop',
    title: 'Always in the loop',
    subtitle: "You shouldn't have to ask what's happening.",
    image: CARD_IMAGE,
    video: `${base}videos/services/experience/01-always-in-the-loop`,
    description:
      "Regular project updates keep you informed about recent progress, completed milestones, ongoing tasks, and what's coming next."
  },
  {
    id: 'clarity-in-every-decision',
    title: 'Clarity in every decision',
    subtitle: 'No guessing. No unnecessary back and forth.',
    image: CARD_IMAGE,
    video: `${base}videos/services/experience/02-clarity-in-every-decision`,
    description:
      "Every important decision is supported by context, reasoning, and a clear direction. You'll understand not only what we're doing, but why we're doing it."
  },
  {
    id: 'nothing-gets-lost-in-translation',
    title: 'Nothing gets lost in translation',
    subtitle: 'From the first conversation to the final handover.',
    image: CARD_IMAGE,
    video: `${base}videos/services/experience/03-nothing-gets-lost-in-translation`,
    description:
      'Files, decisions, updates, and project materials are organized and accessible, so everything stays connected throughout the journey.'
  },
  {
    id: '"Yours to keep"',
    title: '"Yours to keep"',
    subtitle: "We stay because you want us to",
    image: CARD_IMAGE,
    video: `${base}videos/services/experience/04-yours-to-keep`,    description:
      "We design for longevity, not the moment. With timeless assets and clear guidelines in hand, you can keep your brand consistent on your own, without relying on us. Long after launch, we check in, support you, and stay a call away."
  }
];

// ─── EXPERIENCE SECTION CONFIGURATION ───────────────────────────────────────
// Adjust the card background image opacity here (0.0 to 1.0):
export const CARD_BG_OPACITY = 0.5;

// Card width (32.8vw) + horizontal gap (3.4vw) = 36.2vw center-to-center step
const CARD_STEP_VW = 36.2;

// Horizontal slide range in vw (higher TRACK_START_VW = cards start further to the right):
export const TRACK_START_VW = 125; // far enough right that the whole track starts outside the viewport (track is ~141vw wide)
export const TRACK_END_VW = -71;   // section unlocks here: the last card has just passed the middle of the screen
const TRACK_EXIT_VW = -125;        // reached while the section scrolls away: all cards gone off the left
// Track offset that puts the first card in the middle of the screen
const TRACK_FIRST_CENTER_VW = ((EXPERIENCE_CARDS.length - 1) / 2) * CARD_STEP_VW;
// Where the first card sits when the section fills the screen: on the right side,
// one card step right of centre, so its left edge starts just past the title
const TRACK_REST_VW = TRACK_FIRST_CENTER_VW + CARD_STEP_VW;

/* Card background (looping video, or the still image) + bottom-left title & subtitle */
function CardContent({ card, showVideo = true }) {
  return (
    <>
      {/* Card Background Image (Dimmed) */}
      {card.video && showVideo ? (
        /* H.264 MP4: Safari does not loop WebM reliably. VisibleVideo starts it from an on-screen check, which also
           works for cards that begin off to the side (Safari's own autoplay can miss those) */
        <VisibleVideo
          src={`${card.video}.mp4`}
          poster={card.image}
          preload="auto"
          // Safety net in case `loop` is ignored
          onEnded={(e) => {
            e.currentTarget.currentTime = 0;
            e.currentTarget.play().catch(() => {});
          }}
          style={{ opacity: CARD_BG_OPACITY }}
          className="w-full h-full object-cover object-top select-none pointer-events-none"
        />
      ) : (
        <img
          src={card.image}
          alt={card.title}
          draggable={false}
          style={{ opacity: CARD_BG_OPACITY }}
          className="w-full h-full object-cover object-top select-none pointer-events-none"
        />
      )}

      {/* Card Bottom-Left Title & Subtitle */}
      <div className="absolute bottom-[1.5vw] left-[1.5vw] right-[1.5vw] z-10 pointer-events-none max-md:p-[20px] max-md:bottom-0 max-md:left-0 max-md:right-0">
        <span className="text-[1.3889vw] font-semibold tracking-[-0.03em] text-white leading-none block max-md:text-[22px] max-md:tracking-[-0.66px]">
          {card.title}
        </span>
        {card.subtitle && (
          <span className="block text-[0.8333vw] font-semibold tracking-[-0.02em] text-white/90 leading-[1.3] mt-[0.35vw] max-md:text-[14px] max-md:font-bold max-md:tracking-[-0.42px] max-md:leading-normal max-md:mt-[10px]">
            {card.subtitle}
          </span>
        )}
      </div>
    </>
  );
}

const HEATWAVE_COLORS = ['#262632', '#919191', '#606060', '#8e8e8e', '#000000'];

/* Slow grey arcs behind the whole section (React Bits). Decoration only: it takes no clicks or swipes */
function Background({ dpr, opacity = 1 }) {
  return (
    <div aria-hidden="true" className="services-cards-background absolute inset-0 pointer-events-none">
      <Heatwave
        colors={HEATWAVE_COLORS}
        source="bottom"
        spacing={1}
        spread={1}
        heat={1}
        fade={0.6}
        speed={1}
        mouseInteraction={false}
        clickWave={false}
        dpr={dpr}
        opacity={opacity}
      />
    </div>
  );
}

export default function ServicesCardsSection() {
  const isMobile = useIsMobile();
  const containerRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0); // 0-1 while the section is pinned
  const [entryProgress, setEntryProgress] = useState(0);   // 0-1 while the section scrolls into view
  const [exitProgress, setExitProgress] = useState(0);     // 0-1 while the section scrolls away
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const snapTimerRef = useRef(null);
  const snapEndTimerRef = useRef(null);
  const isSnappingRef = useRef(false);

  const getClosestCardIndex = (progress) => {
    const curX = TRACK_REST_VW - progress * (TRACK_REST_VW - TRACK_END_VW);
    const centerOffset = (EXPERIENCE_CARDS.length - 1) / 2;
    const rawIdx = Math.round(centerOffset - curX / CARD_STEP_VW);
    return Math.max(0, Math.min(EXPERIENCE_CARDS.length - 1, rawIdx));
  };

  // The sticky screen starts below the section's top padding, so "pinned" begins there
  const getPinMetrics = () => {
    const el = containerRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const pinStart = parseFloat(window.getComputedStyle(el).paddingTop) || 0;
    const pinDist = el.offsetHeight - pinStart - window.innerHeight;
    if (pinDist <= 0) return null;
    const stickyTop = rect.top + pinStart; // distance of the sticky screen from the top of the viewport
    return { stickyTop, pinStart, pinDist, pinned: -stickyTop, docPinTop: rect.top + window.scrollY + pinStart };
  };

  const getCardTargetTop = (index) => {
    const pin = getPinMetrics();
    if (!pin) return null;

    const centerOffset = (EXPERIENCE_CARDS.length - 1) / 2;
    const targetX = (centerOffset - index) * CARD_STEP_VW;
    const targetProgress = Math.max(0, Math.min(1, (TRACK_REST_VW - targetX) / (TRACK_REST_VW - TRACK_END_VW)));
    return pin.docPinTop + targetProgress * pin.pinDist;
  };

  const snapToTop = (targetTop, duration = 0.65) => {
    if (snapTimerRef.current) {
      clearTimeout(snapTimerRef.current);
      snapTimerRef.current = null;
    }
    if (snapEndTimerRef.current) {
      clearTimeout(snapEndTimerRef.current);
      snapEndTimerRef.current = null;
    }

    isSnappingRef.current = true;
    const clearSnapping = () => {
      isSnappingRef.current = false;
      if (snapEndTimerRef.current) {
        clearTimeout(snapEndTimerRef.current);
        snapEndTimerRef.current = null;
      }
    };

    snapEndTimerRef.current = setTimeout(clearSnapping, duration * 1000 + 200);

    if (window.lenis && typeof window.lenis.scrollTo === 'function') {
      window.lenis.scrollTo(targetTop, {
        duration,
        onComplete: clearSnapping,
      });
    } else {
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const cancelPendingSnap = () => {
      if (snapTimerRef.current) {
        clearTimeout(snapTimerRef.current);
        snapTimerRef.current = null;
      }
      if (isSnappingRef.current) {
        isSnappingRef.current = false;
        if (snapEndTimerRef.current) {
          clearTimeout(snapEndTimerRef.current);
          snapEndTimerRef.current = null;
        }
      }
    };

    const onKeyDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Space', 'Home', 'End'].includes(e.code)) {
        cancelPendingSnap();
      }
    };

    const scheduleSnap = () => {
      if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
      if (typeof window === 'undefined' || window.innerWidth <= 768) return;
      if (isSnappingRef.current) return;

      const checkAndSnap = () => {
        if (!containerRef.current || isSnappingRef.current) return;
        if (window.innerWidth <= 768) return;

        // Let Lenis coasting inertia finish before snapping to the nearest card
        const lenisVelocity = window.lenis && !window.lenis.isStopped
          ? Math.abs(window.lenis.velocity || 0)
          : 0;
        if (lenisVelocity > 0.35) {
          snapTimerRef.current = setTimeout(checkAndSnap, 80);
          return;
        }

        const pin = getPinMetrics();
        if (!pin) return;
        if (pin.pinned <= 2 || pin.pinned >= pin.pinDist - 2) return;

        const progress = Math.max(0, Math.min(1, pin.pinned / pin.pinDist));
        // Past the last card it is leaving the screen: don't snap back, let the user scroll on
        const progressAt = (x) => (TRACK_REST_VW - x) / (TRACK_REST_VW - TRACK_END_VW);
        if (progress > progressAt(-TRACK_FIRST_CENTER_VW) + 0.01) return;
        // Same before the first card reaches the middle: don't pull it away from its resting spot
        if (progress < progressAt(TRACK_FIRST_CENTER_VW) - 0.01) return;
        const idx = getClosestCardIndex(progress);

        const targetTop = getCardTargetTop(idx);
        if (targetTop == null) return;
        if (Math.abs(targetTop - window.scrollY) <= 2) return;

        snapToTop(targetTop, 0.65);
      };

      snapTimerRef.current = setTimeout(checkAndSnap, 140);
    };

    const handleScroll = () => {
      if (!containerRef.current) return;
      // Phones use a free-running swipe carousel instead of the scroll-driven track
      if (window.innerWidth <= 768) return;
      const pin = getPinMetrics();
      if (!pin) return;

      const progress = Math.max(0, Math.min(1, pin.pinned / pin.pinDist));
      setScrollProgress(progress);
      setEntryProgress(Math.max(0, Math.min(1, 1 - pin.stickyTop / window.innerHeight)));
      setExitProgress(Math.max(0, Math.min(1, (pin.pinned - pin.pinDist) / window.innerHeight)));

      // Determine active card based on track position relative to viewport center
      setActiveCardIndex(getClosestCardIndex(progress));

      if (pin.pinned > 2 && pin.pinned < pin.pinDist - 2) {
        scheduleSnap();
      } else if (snapTimerRef.current) {
        clearTimeout(snapTimerRef.current);
        snapTimerRef.current = null;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', cancelPendingSnap, { passive: true });
    window.addEventListener('touchstart', cancelPendingSnap, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    let unLenis = null;
    if (window.lenis && typeof window.lenis.on === 'function') {
      window.lenis.on('scroll', handleScroll);
      unLenis = () => {
        if (window.lenis && typeof window.lenis.off === 'function') {
          window.lenis.off('scroll', handleScroll);
        }
      };
    }
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', cancelPendingSnap);
      window.removeEventListener('touchstart', cancelPendingSnap);
      window.removeEventListener('keydown', onKeyDown);
      if (unLenis) unLenis();
      if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
      if (snapEndTimerRef.current) clearTimeout(snapEndTimerRef.current);
    };
  }, []);

  // Track horizontal translation, in three phases:
  // 1) scrolling into view: from off-screen right (TRACK_START_VW) to the resting spot on the right
  // 2) pinned: from that spot on to TRACK_END_VW
  // 3) unlocked and scrolling away: the cards keep drifting left to TRACK_EXIT_VW
  const trackTranslateX = entryProgress < 1
    ? TRACK_START_VW - entryProgress * (TRACK_START_VW - TRACK_REST_VW)
    : TRACK_REST_VW - scrollProgress * (TRACK_REST_VW - TRACK_END_VW)
      - exitProgress * (TRACK_END_VW - TRACK_EXIT_VW);

  const handleCardClick = (index) => {
    const targetTop = getCardTargetTop(index);
    if (targetTop != null) {
      snapToTop(targetTop, 0.8);
    }
  };

  const currentCard = EXPERIENCE_CARDS[activeCardIndex] || EXPERIENCE_CARDS[0];

  return (
    <section
      ref={containerRef}
      className="services-cards-section relative w-full h-[300vh] bg-black text-white"
    >
      {/* Phones: the section has its normal height, so the background covers all of it */}
      {isMobile && <Background dpr={1.5} opacity={0.5} />}

      {/* Sticky Viewport Container: Locks while previewing cards */}
      <div className="services-cards-sticky sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between px-[0.8333vw] py-[2.5vw] z-10 select-none">
        {/* Desktop: behind everything on the pinned screen */}
        {!isMobile && (
          <div className="absolute inset-0 -z-10">
            <Background />
          </div>
        )}
        
        {/* Center Title Display: Fully white, un-dimmed, centered vertically and horizontally */}
        <div className="services-cards-title-display absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          <h2 className="text-[2.5vw] font-semibold tracking-[-0.03em] leading-none text-white uppercase whitespace-nowrap select-none">
            DESIGNED TO FEEL EFFORTLESS
          </h2>
        </div>

        {/* Sliding Cards Track: Controlled by scroll with no scale or opacity changes */}
        {isMobile ? (
          /* Phones: the cards move only when swiped, endlessly either way; letting go settles on the closest one */
          <div className="services-cards-mobile-carousel w-full relative z-10">
            <SnapInfiniteCarousel
              items={EXPERIENCE_CARDS}
              intervalMs={0}
              gap={14}
              onActiveChange={setActiveCardIndex}
              renderItem={(card, idx, copy, cardWidth) => (
                <div
                  className="services-card-item relative rounded-[4px] overflow-hidden flex-shrink-0 bg-[#0B0B0B]"
                  style={{ width: cardWidth }}
                >
                  <CardContent card={card} />
                </div>
              )}
            />
          </div>
        ) : (
        <div className="services-cards-track-wrap w-full flex-1 flex items-center justify-center relative overflow-visible z-10 my-[1vw]">
          <div
            className="services-cards-track flex items-center space-x-[3.4vw] will-change-transform"
            style={{
              transform: typeof window !== 'undefined' && window.innerWidth <= 768 ? 'none' : `translate3d(${trackTranslateX}vw, 0px, 0px)`
            }}
          >
            {EXPERIENCE_CARDS.map((card, idx) => (
              <div
                key={card.id}
                onClick={() => handleCardClick(idx)}
                className="services-card-item relative w-[32.8vw] h-[22.2vw] rounded-[0.278vw] overflow-hidden flex-shrink-0 cursor-pointer bg-[#0B0B0B]"
              >
                <CardContent card={card} />
              </div>
            ))}
          </div>
        </div>
        )}

        {/* Bottom Section: Centered changing paragraph in the middle, no morphing lines */}
        <div className="services-card-bottom-text w-full flex items-center justify-center z-10 pb-[1.5vw]">
          <div className="w-[40.64vw] max-md:w-full text-center min-h-[3.8vw] flex items-center justify-center">
            {isMobile ? (
              /* Stagger 1. Every description sits unseen in the same spot, so the block is always as tall as the
                 longest one and nothing below moves when the card changes */
              <div className="grid w-full text-[14px] font-bold leading-[1] text-white tracking-[-0.42px]">
                {EXPERIENCE_CARDS.map((card) => (
                  <p key={card.id} aria-hidden="true" className="invisible [grid-area:1/1]">
                    {card.description}
                  </p>
                ))}
                <div className="[grid-area:1/1]">
                  <AnimatePresence mode="wait">
                    <MaskedWordStagger
                      key={currentCard.id}
                      as="div"
                      amount={0.01}
                      duration={STAGGER_1.duration}
                      ease={STAGGER_1.ease}
                      stagger={STAGGER_1.lineDelay}
                      from={stagger1Hidden.y}
                      out={stagger1Out}
                    >
                      {currentCard.description}
                    </MaskedWordStagger>
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              /* Stagger 1: the old description slides out, then the new card's slides in */
              <AnimatePresence mode="wait">
                <MaskedWordStagger
                  key={currentCard.id}
                  as="div"
                  amount={0.01}
                  className="w-full text-center text-[0.9722vw] font-bold leading-[1] text-white tracking-[-0.03em]"
                >
                  {currentCard.description}
                </MaskedWordStagger>
              </AnimatePresence>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}
