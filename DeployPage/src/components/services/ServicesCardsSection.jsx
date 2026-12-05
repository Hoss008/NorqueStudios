import React, { useState, useEffect, useRef } from 'react';
import './ServicesMobile.css';
import SnapInfiniteCarousel from '../SnapInfiniteCarousel';
import useIsMobile from '../../utils/useIsMobile';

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
export const TRACK_START_VW = 93;
export const TRACK_END_VW = -93;

// Phone carousel: how long each card is held before snapping to the next (milliseconds)
const MOBILE_CAROUSEL_HOLD_MS = 5000;

/* Card background (looping video, or the still image) + bottom-left title & subtitle */
function CardContent({ card, showVideo = true }) {
  return (
    <>
      {/* Card Background Image (Dimmed) */}
      {card.video && showVideo ? (
        <video
          poster={card.image}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          ref={(el) => { if (el) el.muted = true; }}
          // Safety net: some phone browsers (iOS Safari) ignore `loop`, so restart manually
          onEnded={(e) => {
            e.currentTarget.currentTime = 0;
            e.currentTarget.play().catch(() => {});
          }}
          style={{ opacity: CARD_BG_OPACITY }}
          className="w-full h-full object-cover object-top select-none pointer-events-none"
        >
          <source src={`${card.video}.webm`} type="video/webm" />
        </video>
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

export default function ServicesCardsSection() {
  const isMobile = useIsMobile();
  const containerRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const snapTimerRef = useRef(null);
  const snapEndTimerRef = useRef(null);
  const isSnappingRef = useRef(false);

  const getClosestCardIndex = (progress) => {
    const curX = TRACK_START_VW - progress * (TRACK_START_VW - TRACK_END_VW);
    const centerOffset = (EXPERIENCE_CARDS.length - 1) / 2;
    const rawIdx = Math.round(centerOffset - curX / CARD_STEP_VW);
    return Math.max(0, Math.min(EXPERIENCE_CARDS.length - 1, rawIdx));
  };

  const getCardTargetTop = (index) => {
    if (!containerRef.current) return null;
    const rect = containerRef.current.getBoundingClientRect();
    const docTop = rect.top + window.scrollY;
    const totalDist = containerRef.current.offsetHeight - window.innerHeight;
    if (totalDist <= 0) return null;

    const centerOffset = (EXPERIENCE_CARDS.length - 1) / 2;
    const targetX = (centerOffset - index) * CARD_STEP_VW;
    const targetProgress = Math.max(0, Math.min(1, (TRACK_START_VW - targetX) / (TRACK_START_VW - TRACK_END_VW)));
    return docTop + targetProgress * totalDist;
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

        const rect = containerRef.current.getBoundingClientRect();
        const totalDist = containerRef.current.offsetHeight - window.innerHeight;
        if (totalDist <= 0) return;

        const currentScroll = -rect.top;
        if (currentScroll <= 2 || currentScroll >= totalDist - 2) return;

        const progress = Math.max(0, Math.min(1, currentScroll / totalDist));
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
      const rect = containerRef.current.getBoundingClientRect();
      const totalDist = containerRef.current.offsetHeight - window.innerHeight;
      if (totalDist <= 0) return;

      const currentScroll = -rect.top;
      const progress = Math.max(0, Math.min(1, currentScroll / totalDist));
      setScrollProgress(progress);

      // Determine active card based on track position relative to viewport center
      setActiveCardIndex(getClosestCardIndex(progress));

      if (currentScroll > 2 && currentScroll < totalDist - 2) {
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

  // Track horizontal translation: starts far right (TRACK_START_VW) and glides left to TRACK_END_VW
  const trackTranslateX = TRACK_START_VW - scrollProgress * (TRACK_START_VW - TRACK_END_VW);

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
      className="services-cards-section relative w-full h-[300vh] bg-black text-white pt-[10vw]"
    >
      {/* Sticky Viewport Container: Locks while previewing cards */}
      <div className="services-cards-sticky sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between px-[0.8333vw] py-[2.5vw] z-10 select-none">
        
        {/* Center Title Display: Fully white, un-dimmed, centered vertically and horizontally */}
        <div className="services-cards-title-display absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          <h2 className="text-[2.5vw] font-semibold tracking-[-0.03em] leading-none text-white uppercase whitespace-nowrap select-none">
            DESIGNED TO FEEL EFFORTLESS
          </h2>
        </div>

        {/* Sliding Cards Track: Controlled by scroll with no scale or opacity changes */}
        {isMobile ? (
          /* Phones: one card is centered and held for a few seconds, then snaps to the next.
             Swipe either way to loop endlessly; letting go settles on the closest card. */
          <div className="services-cards-mobile-carousel w-full relative z-10">
            <SnapInfiniteCarousel
              items={EXPERIENCE_CARDS}
              intervalMs={MOBILE_CAROUSEL_HOLD_MS}
              gap={14}
              onActiveChange={setActiveCardIndex}
              renderItem={(card, idx, copy, cardWidth) => (
                <div
                  className="services-card-item relative h-[318px] rounded-[4px] overflow-hidden flex-shrink-0 bg-[#0B0B0B]"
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
                className="services-card-item relative w-[32.8vw] h-[22.2vw] rounded-[0.278vw] overflow-hidden flex-shrink-0 cursor-pointer shadow-2xl bg-[#0B0B0B]"
              >
                <CardContent card={card} />
              </div>
            ))}
          </div>
        </div>
        )}

        {/* Bottom Section: Centered changing paragraph in the middle, no morphing lines */}
        <div className="services-card-bottom-text w-full flex items-center justify-center z-10 pb-[1.5vw]">
          <div className="max-w-[40.64vw] max-md:max-w-full text-center min-h-[3.8vw] flex items-center justify-center">
            <p className="text-[0.9722vw] max-md:text-[14px] font-normal max-md:font-bold leading-[1.38] text-white tracking-[-0.03em] max-md:tracking-[-0.42px]">
              {currentCard.description}
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}
