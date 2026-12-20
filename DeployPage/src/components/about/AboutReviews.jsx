import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { stagger2In, stagger2Out } from '../../utils/stagger2';
import VisibleVideo from '../VisibleVideo';
import useIsMobile from '../../utils/useIsMobile';
import reviewsBackground from '../../assets/about/Client Reviews/Clients Reviews BG.mp4';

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

const AUTO_ADVANCE_MS = 5000; // how long each review stays before moving to the next

const lineVariants = {
  // stagger 1, with a little more travel because these masks are padded
  hidden: { y: '125%' },
  visible: (i) => ({ ...stagger2In(i), y: '0%' }),
  exit: (i) => ({ ...stagger2Out(i), y: '-125%' }),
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
  const isMobile = useIsMobile();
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
      <Line i={0} className={`whitespace-nowrap ${isMobile ? 'text-[16px] leading-[16px]' : 'text-[1.1111vw]'}`}>{review.name}</Line>

      <div className={`relative w-full ${isMobile ? 'mt-[21px] text-[16px] leading-[16px]' : 'mt-[1.8056vw] text-[1.5278vw] leading-[1.05]'}`}>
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

      <div className={isMobile ? 'mt-[19px]' : 'mt-[1.5972vw]'}>
        <Line i={roleIndex} className={`whitespace-nowrap ${isMobile ? 'text-[12px] leading-[12px]' : 'text-[0.6944vw]'}`}>{review.role}</Line>
      </div>
    </motion.div>
  );
}

function Arrow({ flip, isMobile }) {
  return (
    <svg viewBox="0 0 8 13" fill="none" className={`block ${isMobile ? 'w-[10px] h-[17px]' : 'w-[0.5556vw] h-[0.9028vw]'}`} style={flip ? { transform: 'scaleX(-1)' } : undefined} aria-hidden="true">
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
    if (count < 2) return undefined;
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), AUTO_ADVANCE_MS);
    return () => clearTimeout(t);
  }, [index, count]);

  const go = (step) => setIndex((i) => (i + step + count) % count);

  return (
    <section className={`about-reviews-section relative w-full overflow-hidden flex items-center justify-center ${isMobile
      ? 'h-[100dvh] mt-[103px] mb-[256px] px-[12px]' // a full screen on phone (Figma: ABOUT - Mobile Version)
      : 'h-[39.1667vw] mt-[6.6667vw] mb-[6.6667vw] py-[4.1667vw] px-[0.8333vw]'}`}>
      {/* Same looping setup as the videos in "What happened lately" */}
      <VisibleVideo
        src={reviewsBackground}
        preload="auto" // no lazy loading: start fetching the whole video right away, even while off screen
        // Safety net in case `loop` is ignored (the file is MP4 because Safari does not loop WebM reliably)
        onEnded={(e) => {
          e.currentTarget.currentTime = 0;
          e.currentTarget.play().catch(() => {});
        }}
        className={`absolute inset-0 w-full h-full ${isMobile ? 'object-cover' : 'object-fill'} [image-rendering:auto] select-none pointer-events-none`}
        aria-hidden="true"
      />

      <div className={`relative flex flex-col items-center bg-black/[0.13] backdrop-blur-[34.5px] text-white ${isMobile ? 'w-full gap-[38px] px-[30px] pt-[45px] pb-[50px] rounded-[14px]' : 'w-[44.4444vw] gap-[2.7083vw] p-[3.3333vw] rounded-[1.1111vw]'}`}>
        <div
          className="w-full overflow-hidden"
          style={{ height: textHeight ?? 'auto', transition: 'height 0.7s cubic-bezier(0, 0.8, 0.2, 1)' }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <ReviewText key={index} review={review} onHeight={setTextHeight} />
          </AnimatePresence>
        </div>

        <div className="w-full flex items-center justify-between">
          <div className={`flex items-center ${isMobile ? 'gap-[4px]' : 'gap-[0.2778vw]'}`} role="tablist" aria-label="Client reviews">
            {REVIEWS.map((r, i) => (
              <button
                key={r.name + i}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Review ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`relative overflow-hidden rounded-full bg-white transition-all duration-[900ms] ease-[cubic-bezier(0.65,0,0.35,1)] ${isMobile
                  ? `h-[6px] ${i === index ? 'w-[17px]' : 'w-[6px] opacity-50'}`
                  : `h-[0.2330vw] ${i === index ? 'w-[1vw]' : 'w-[0.2330vw] opacity-50'}`}`}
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
          <div className={`flex items-center ${isMobile ? 'gap-[51px]' : 'gap-[1.5vw]'}`}>
            <button type="button" aria-label="Previous review" onClick={() => go(-1)} className={isMobile ? 'p-[10px] -m-[10px]' : 'p-[0.2778vw] -m-[0.2778vw]'}><Arrow isMobile={isMobile} /></button>
            <button type="button" aria-label="Next review" onClick={() => go(1)} className={isMobile ? 'p-[10px] -m-[10px]' : 'p-[0.2778vw] -m-[0.2778vw]'}><Arrow flip isMobile={isMobile} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
