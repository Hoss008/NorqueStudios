import React from 'react';
import { motion } from 'framer-motion';

/**
 * Shared CTA buttons ("Visit Website" / "View on Behance") displayed below
 * project metadata on both desktop and mobile project detail pages.
 */
export default function ProjectCtaButtons({ websiteUrl = '#', behanceUrl = '#' }) {
  const buttons = [
    { label: 'Visit Website', href: websiteUrl },
    { label: 'View on Behance', href: behanceUrl },
  ];

  return (
    <div className="overflow-hidden md:mt-[1.4vw] pb-[2px] -mb-[2px]">
      <motion.div
        className="project-cta-wrap flex flex-wrap gap-[24px] md:gap-[0.8333vw] items-start mt-0"
        initial={{ y: '110%', opacity: 1 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration: 1.15, delay: 1.08, ease: [0.16, 1, 0.3, 1] }}
      >
        {buttons.map((btn) => {
          const isExternal = btn.href && btn.href.startsWith('http');
          return (
            <a
              key={btn.label}
              href={btn.href}
              {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="project-cta-btn bg-white/10 inline-flex gap-[4px] md:gap-[0.2778vw] items-center justify-center px-[8px] py-[10px] md:px-[0.6944vw] md:py-[0.5556vw] rounded-[2px] text-[14px] md:text-[0.6944vw] font-semibold tracking-[-0.42px] md:tracking-[-0.03em] text-white whitespace-nowrap cursor-pointer hover:bg-white/20 transition-colors"
            >
              <span>{btn.label}</span>
              <svg className="w-[11px] h-[11px] md:w-[0.5556vw] md:h-[0.5556vw]" viewBox="0 0 11 11" fill="none" aria-hidden="true">
                <path
                  d="M1.5 9.5L9.5 1.5M9.5 1.5H3M9.5 1.5V8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          );
        })}
      </motion.div>
    </div>
  );
}
