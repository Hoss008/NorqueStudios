import React, { useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Shared CTA buttons ("Visit Website" / "View on Behance") displayed below
 * project metadata on both desktop and mobile project detail pages.
 * Desktop follows Figma (1440 frame): 6px padding all round, 4px icon gap, 7px icon, 12px between buttons and 38px below the last
 * metadata row (the metadata block itself adds about 1px, hence the 2.5764vw margin). The label is trimmed to its cap height, so a
 * button is 19px tall. Mobile keeps its own sizes.
 */
/**
 * The arrow sits in a mask box with a small margin around it (1.5 of the arrow's 9.5 units on each side; the negative margin keeps
 * the button the same size, so the arrow itself stays 7px on desktop). On every hover and un-hover the arrow
 * in view leaves through the top right while a second copy of the arrow comes in from the bottom left to the same spot, both
 * masked by the box (see .cta-arrow-* in index.css). Each change swaps which copy is which, so it repeats forever.
 */
function CtaArrow({ step }) {
  const copy = (isFirst) => {
    // the first copy rests in view; the second waits at the bottom left. Every step the one in view exits, the other enters.
    const visibleNow = isFirst ? step % 2 === 0 : step % 2 === 1;
    const animation = step === 0 ? undefined : visibleNow ? 'cta-arrow-in' : 'cta-arrow-out';
    const rest = isFirst ? 'translate(0,0)' : 'translate(-100%,100%)';
    return (
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="-0.75 -0.75 12.5 12.5"
        fill="none"
        aria-hidden="true"
        style={{ transform: step === 0 ? rest : undefined, animationName: animation }}
      >
        <path
          d="M1.5 9.5L9.5 1.5M9.5 1.5H3M9.5 1.5V8"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  };

  return (
    <span className="cta-arrow relative block overflow-hidden flex-shrink-0 w-[12.5px] h-[12.5px] -m-[1.5px] md:w-[0.6419vw] md:h-[0.6419vw] md:-m-[0.0771vw]">
      {copy(true)}
      {copy(false)}
    </span>
  );
}

function CtaButton({ btn }) {
  const [step, setStep] = useState(0);
  const isExternal = btn.href && btn.href.startsWith('http');
  return (
    <a
      href={btn.href}
      {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      onPointerEnter={() => setStep((n) => n + 1)}
      onPointerLeave={() => setStep((n) => n + 1)}
      className="project-cta-btn bg-white/10 inline-flex gap-[4px] md:gap-[0.2778vw] items-center justify-center px-[8px] py-[10px] md:p-[0.4167vw] rounded-[2px] text-[14px] md:text-[0.6944vw] font-semibold tracking-[-0.42px] md:tracking-[-0.03em] text-white whitespace-nowrap cursor-pointer hover:bg-white/20 transition-colors"
    >
      <span className="md:[text-box:trim-both_cap_alphabetic]">{btn.label}</span>
      <CtaArrow step={step} />
    </a>
  );
}

export default function ProjectCtaButtons({ websiteUrl, behanceUrl }) {
  // Only the buttons that have a link are shown; with no links at all nothing is rendered (not even the space above)
  const buttons = [
    { label: 'Visit Website', href: websiteUrl },
    { label: 'View on Behance', href: behanceUrl },
  ].filter((btn) => Boolean(btn.href));

  if (buttons.length === 0) return null;

  return (
    <div className="overflow-hidden md:mt-[2.5764vw] pb-[2px] -mb-[2px]">
      <motion.div
        className="project-cta-wrap flex flex-wrap gap-[24px] md:gap-[0.8333vw] items-start mt-0"
        initial={{ y: '110%', opacity: 1 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration: 1.15, delay: 1.08, ease: [0.16, 1, 0.3, 1] }}
      >
        {buttons.map((btn) => (
          <CtaButton key={btn.label} btn={btn} />
        ))}
      </motion.div>
    </div>
  );
}
