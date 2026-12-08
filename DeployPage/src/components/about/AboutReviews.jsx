import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useIsMobile from '../../utils/useIsMobile';
import reviewsBackground from '../../assets/about/Client Reviews/Clients Reviews BG.webm';

/* ========================================================================= */
/* ABOUT CLIENT REVIEWS SECTION                                              */
/* Looping video background with a frosted-glass review card (Figma: ABOUT   */
/* > Section 6). Add more entries to REVIEWS and the dots/arrows cycle them. */
/* ========================================================================= */
const REVIEWS = [
  {
    name: 'Justas Juzenas',
    quote:
      '“Working with Mostafa was a great experience. He was easy to communicate with, understood my vision, and delivered beautifully designed documents for my architecture studio. Professional, reliable, and highly recommended!”',
    role: 'Founder of STUDIO JUZENAS | Lithuania',
  },
  {
    name: 'Andrew Mulcahy',
    quote:
      '“I enjoy the collaborative process personally.”',
    role: 'CEO of DrewBrands | United States',
  },
];

const EASE = [0, 0.8, 0.2, 1];
const AUTO_ADVANCE_MS = 5000; // how long each review stays before moving to the next
const LINE_STAGGER = 0.09;    // delay between consecutive lines (top to bottom)

const lineVariants = {
  hidden: { y: '125%' },
  visible: (i) => ({ y: '0%', transition: { duration: 0.7, ease: EASE, delay: 0.3 + i * LINE_STAGGER } }),
  exit: (i) => ({ y: '-125%', transition: { duration: 0.45, ease: EASE, delay: i * 0.04 } }),
};

/* Wrap the quote's words, then group them by their rendered line so each visual line can be masked and animated on its own */
function useQuoteLines(text, boxRef) {
  const measureRef = useRef(null);
  const [lines, setLines] = useState(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const measure = () => {
      const m = measureRef.current;
      if (!m) return;
      const words = Array.from(m.querySelectorAll('span'));
      const rows = [];
      let top = null;
      words.forEach((w) => {
        if (top === null || Math.abs(w.offsetTop - top) > 2) { rows.push([]); top = w.offsetTop; }
        rows[rows.length - 1].push(w.textContent);
      });
      const next = rows.map((r) => r.join(' '));
      setLines((prev) => (prev && prev.length === next.length && prev.every((l, k) => l === next[k]) ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (box) ro.observe(box);
    return () => ro.disconnect();
  }, [text, boxRef]);

  return { lines, measureRef };
}

/* Defined at module level so it keeps its identity between renders (otherwise every re-render would replay the animation) */
function Line({ i, className, children }) {
  return (
    <div className="overflow-hidden py-[0.08em] -my-[0.08em]">
      <motion.div className={className} variants={lineVariants} custom={i}>{children}</motion.div>
    </div>
  );
}

function ReviewText({ review, onHeight }) {
  const boxRef = useRef(null);

  // Report this review's natural height so the card can resize to fit it
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return undefined;
    const report = () => onHeight(el.offsetHeight);
    report();
    const ro = new ResizeObserver(report);
    ro.observe(el);
    return () => ro.disconnect();
  }, [onHeight]);

  const { lines, measureRef } = useQuoteLines(review.quote, boxRef);
  const quoteLines = lines || [];
  const roleIndex = quoteLines.length + 1;

  return (
    <motion.div
      ref={boxRef}
      className="w-full flex flex-col items-center text-center font-bold leading-none tracking-[-0.03em]"
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <Line i={0} className="text-[1.1111vw] whitespace-nowrap">{review.name}</Line>

      <div className="relative w-full mt-[1.8056vw] text-[1.5278vw] leading-[1.05]">
        {/* invisible copy: gives the quote its natural wrapping so the lines can be measured */}
        <p ref={measureRef} aria-hidden="true" className={`m-0 text-pretty ${lines ? 'absolute inset-x-0 top-0' : ''} invisible`}>
          {review.quote.split(' ').map((w, i) => (<React.Fragment key={i}><span>{w}</span>{' '}</React.Fragment>))}
        </p>
        {lines && (
          <blockquote className="m-0">
            {quoteLines.map((line, i) => (
              <Line key={i} i={i + 1} className="whitespace-nowrap">{line}</Line>
            ))}
          </blockquote>
        )}
      </div>

      <div className="mt-[1.5972vw]">
        <Line i={roleIndex} className="text-[0.6944vw] whitespace-nowrap">{review.role}</Line>
      </div>
    </motion.div>
  );
}

function Arrow({ flip }) {
  return (
    <svg viewBox="0 0 8 13" fill="none" className="block w-[0.5556vw] h-[0.9028vw]" style={flip ? { transform: 'scaleX(-1)' } : undefined} aria-hidden="true">
      <path d="M7 1L1.5 6.5L7 12" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function AboutReviews() {
  const isMobile = useIsMobile();
  const [index, setIndex] = useState(0);
  const count = REVIEWS.length;
  const review = REVIEWS[index];
  const [textHeight, setTextHeight] = useState(null);

  // Move on by itself every 5s; the timer restarts whenever the review changes (auto or by hand)
  useEffect(() => {
    if (isMobile || count < 2) return undefined;
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), AUTO_ADVANCE_MS);
    return () => clearTimeout(t);
  }, [index, count, isMobile]);

  // The Figma design has no phone version of this section
  if (isMobile) return null;

  const go = (step) => setIndex((i) => (i + step + count) % count);

  return (
    <section className="about-reviews-section relative w-full h-[39.1667vw] mt-[6.6667vw] mb-[6.6667vw] overflow-hidden flex items-center justify-center py-[4.1667vw] px-[0.8333vw]">
      {/* Same looping setup as the videos in "What happened lately" */}
      <video
        src={reviewsBackground}
        autoPlay
        muted
        loop
        playsInline
        ref={(el) => {
          if (el) {
            el.muted = true;
            el.play().catch(() => {});
          }
        }}
        // Safety net: some phone browsers (iOS Safari) ignore `loop` on WebM, so restart manually
        onEnded={(e) => {
          e.currentTarget.currentTime = 0;
          e.currentTarget.play().catch(() => {});
        }}
        className="absolute inset-0 w-full h-full object-fill select-none pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative w-[44.4444vw] flex flex-col items-center gap-[2.7083vw] p-[3.3333vw] rounded-[1.1111vw] bg-black/[0.13] backdrop-blur-[34.5px] text-white">
        <div
          className="w-full overflow-hidden"
          style={{ height: textHeight ?? 'auto', transition: 'height 0.7s cubic-bezier(0, 0.8, 0.2, 1)' }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <ReviewText key={index} review={review} onHeight={setTextHeight} />
          </AnimatePresence>
        </div>

        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-[0.2778vw]" role="tablist" aria-label="Client reviews">
            {REVIEWS.map((r, i) => (
              <button
                key={r.name + i}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Review ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`relative h-[0.2330vw] overflow-hidden rounded-full bg-white transition-all duration-[900ms] ease-[cubic-bezier(0.65,0,0.35,1)] ${i === index ? 'w-[1vw]' : 'w-[0.2330vw] opacity-50'}`}
                style={i === index ? { backgroundColor: 'rgba(255,255,255,0.35)' } : undefined}
              >
                {/* Active dot doubles as a progress bar: fills left to right over the 5s the review stays */}
                {i === index && (
                  <motion.span
                    key={index}
                    className="absolute inset-0 rounded-full bg-white origin-left"
                    initial={{ scaleX: count > 1 ? 0 : 1 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: AUTO_ADVANCE_MS / 1000, ease: 'linear' }}
                  />
                )}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-[1.5vw]">
            <button type="button" aria-label="Previous review" onClick={() => go(-1)} className="p-[0.2778vw] -m-[0.2778vw]"><Arrow /></button>
            <button type="button" aria-label="Next review" onClick={() => go(1)} className="p-[0.2778vw] -m-[0.2778vw]"><Arrow flip /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
