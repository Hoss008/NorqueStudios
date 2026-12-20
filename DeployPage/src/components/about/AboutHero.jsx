import React from 'react';
import { motion } from 'framer-motion';
import MaskedWordStagger from '../MaskedWordStagger';
import { stagger1In } from '../../utils/stagger1';
import useIsMobile from '../../utils/useIsMobile';

/* ========================================================================= */
/* ABOUT HERO SECTION                                                        */
/* Manifesto statement, Services directory, and international presence       */
/* ========================================================================= */
const SERVICES = [
  'Brand Identity',
  'Website Design',
  'Web Development',
  'Software Solutions',
  'Creative Strategy',
  'Graphic Design',
  'Product Design',
  'Art Direction',
  'Consultation',
];

const COUNTRIES = [
  'Egypt',
  'United States',
  'Lithuania',
  'United Arab Emirates',
  'Saudi Arabia',
  'Jordan',
  'Qatar',
];

/* Stagger 1 for the "[ ABOUT ]" label and the directory columns. The mask is a clip (not an overflow box with
   padding): it adds nothing to the layout and leaves room for ascenders and descenders. */
const revealLine = {
  hidden: ({ from }) => ({ y: from }),
  visible: ({ index, delay }) => ({ y: '0em', transition: stagger1In(index, delay).transition }),
};

// `from`: how far below the line starts. Lines that are not trimmed to their capitals are taller and need more.
function RevealLine({ index = 0, delay = 0, from = '1.4em', children }) {
  // Phone: start lower, so not even the tallest mark shows inside the mask before it moves
  const isMobile = useIsMobile();
  return (
    <span className="block [clip-path:inset(-0.3em_-0.5em)]">
      <motion.span className="block" variants={revealLine} custom={{ index, delay: delay + (isMobile ? PAGE_FADE_S : 0), from: isMobile ? '2.4em' : from }}>
        {children}
      </motion.span>
    </span>
  );
}

// Seconds the two right-hand columns wait, so the text on the left appears first
const COLUMNS_DELAY = 0.2;
// Phone: wait for the black page-change curtain to clear, or the rising text looks like it is fading in
const PAGE_FADE_S = 0.45;

const revealOnce = { initial: 'hidden', whileInView: 'visible', viewport: { once: true, amount: 0.05 } };

export default function AboutHero() {
  const isMobile = useIsMobile();
  return (
    <section className="about-hero-section w-full min-h-[calc(100svh-56px)] sm:min-h-[calc(100svh-2.5vw)] pt-[1vw] pb-[6.25vw] px-[0.8333vw]">
      <div className="about-hero-grid w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-y-12 lg:gap-x-[0.8333vw]">
        {/* ─── Column 1-5: Manifesto & Aesthetics Media ─── */}
        <div className="about-hero-manifesto-col sm:col-span-2 lg:col-span-5 flex flex-col justify-between">
          <div className="about-hero-text-block about-hero-manifesto-text w-full motion-blur-target">
            <motion.span className="about-hero-label block text-[11px] sm:text-[0.6944vw] font-semibold text-white tracking-[-0.03em] uppercase mb-[1.0417vw] select-none md:mb-[0.7813vw] md:[text-box:trim-both_cap_alphabetic]" {...revealOnce}>
              <RevealLine from="2em">[ ABOUT ]</RevealLine>
            </motion.span>
            <MaskedWordStagger amount={0.01} delay={isMobile ? PAGE_FADE_S : 0} from={isMobile ? '140%' : undefined} className="text-[18px] sm:text-[1.5278vw] font-bold text-white tracking-[-0.03em] leading-none selection:bg-white selection:text-black space-y-[1.5278vw]">
              <p>
                — An independent creative studio built around design, digital experiences and the ideas that connect them. We work with brands, businesses and people who care about how things look, feel and exist in the real world.
              </p>
              <p>
                From brand identities and creative direction to UI/UX, web design and development, we bring different disciplines together to create work that is clear, intentional and built with purpose. No fixed formulas, no unnecessary layers — just the right thinking, design and execution for each project.
              </p>
            </MaskedWordStagger>
          </div>
        </div>

        {/* ─── Column 7-9: Services Directory (column 6 stays empty) ─── */}
        <motion.div className="about-hero-services-block sm:col-span-1 lg:col-start-7 lg:col-span-3 motion-blur-target" {...revealOnce}>
          <span className="about-hero-directory-title block text-[11px] sm:text-[0.6944vw] font-semibold text-white tracking-[-0.03em] uppercase mb-[1.0417vw] select-none vertical-trim">
            <RevealLine delay={COLUMNS_DELAY}>[ SERVICES ]</RevealLine>
          </span>
          <ul className="space-y-[3px] sm:space-y-[0.35vw]">
            {SERVICES.map((service, i) => (
              <li 
                key={service}
                className="about-hero-directory-item text-[12px] sm:text-[0.6944vw] font-semibold text-white tracking-[-0.03em] leading-tight select-none vertical-trim"
              >
                <RevealLine index={i + 1} delay={COLUMNS_DELAY}>{service}</RevealLine>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* ─── Column 10-12: Countries Directory ─── */}
        <motion.div className="about-hero-countries-block sm:col-span-1 lg:col-start-10 lg:col-span-3 motion-blur-target" {...revealOnce}>
          <span className="about-hero-directory-title block text-[11px] sm:text-[0.6944vw] font-semibold text-white tracking-[-0.03em] uppercase mb-[1.0417vw] select-none vertical-trim">
            <RevealLine delay={COLUMNS_DELAY}>[ COUNTRIES WE WORKED IN ]</RevealLine>
          </span>
          <ul className="space-y-[3px] sm:space-y-[0.35vw]">
            {COUNTRIES.map((country, i) => (
              <li 
                key={country}
                className="about-hero-directory-item text-[12px] sm:text-[0.6944vw] font-semibold text-white tracking-[-0.03em] leading-tight select-none vertical-trim"
              >
                <RevealLine index={i + 1} delay={COLUMNS_DELAY}>{country}</RevealLine>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
