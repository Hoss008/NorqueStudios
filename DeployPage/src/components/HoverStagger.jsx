import React from 'react';
import { motion } from 'framer-motion';

/* Card hover text roll, shared by the home Selected Works grid and the Works page */

export const STAGGER_DURATION = 0.38;
export const STAGGER_EASE_OUT = [0, 0.8, 0.2, 1];
const STAGGER_EASE_IN = [0, 0.01, 0.01, 1];

/** Single masked line slot that rolls topContent up and bottomContent up from below on hover. */
export function StaggerSlot({
  isHovered,
  topContent,
  bottomContent,
  className = '',
  alignClass = 'justify-items-start',
  hoverDelay = 0.1, // seconds before the roll starts on hover
}) {
  return (
    <span className={`relative inline-grid items-center overflow-hidden leading-tight ${alignClass} ${className}`}>
      <motion.span
        className="col-start-1 row-start-1 inline-flex items-center whitespace-nowrap"
        initial={false}
        animate={{ y: isHovered ? '-100%' : '0%' }}
        transition={{
          duration: STAGGER_DURATION,
          ease: STAGGER_EASE_OUT,
          delay: isHovered ? hoverDelay : 0,
        }}
      >
        {topContent}
      </motion.span>
      <motion.span
        className="col-start-1 row-start-1 inline-flex items-center whitespace-nowrap text-white"
        initial={false}
        animate={{ y: isHovered ? '0%' : '100%' }}
        transition={{
          duration: STAGGER_DURATION,
          ease: STAGGER_EASE_IN,
          delay: isHovered ? hoverDelay : 0,
        }}
        aria-hidden="true"
      >
        {bottomContent}
      </motion.span>
    </span>
  );
}

/** Rolls the project location line out and "View Project" + right arrow line in on card hover. */
export function LocationHoverStagger({ location, isHovered, hoverDelay }) {
  const hoverLine = (
    <span className="inline-flex items-center gap-x-[0.25em]">
      <span>View Project</span>
      <svg
        className="w-[0.5556vw] h-[0.5556vw] text-white"
        viewBox="0 0 10 10"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M1 5H9M9 5L5.5 1.5M9 5L5.5 8.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );

  return (
    <StaggerSlot
      isHovered={isHovered}
      hoverDelay={hoverDelay}
      alignClass="justify-items-end"
      className="selected-works-location text-[0.6944vw] font-semibold tracking-[-0.03em] uppercase text-white text-right"
      topContent={location}
      bottomContent={hoverLine}
    />
  );
}
