import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useWorksData } from '../data/worksStore';
import useIsMobile from '../utils/useIsMobile';
import mmsFallback from '../assets/works/project-mms.png';
import juzenasFallback from '../assets/works/project-studio-juzenas.png';
import axisFallback from '../assets/works/project-axis.png';
import fusionFallback from '../assets/works/project-fusion-form.png';

const STAGGER_DURATION = 0.38;
const STAGGER_EASE_OUT = [0, 0.8, 0.2, 1];
const STAGGER_EASE_IN = [0, 0.01, 0.01, 1];

/** Single masked line slot that rolls topContent up and bottomContent up from below on hover. */
function StaggerSlot({
  isHovered,
  topContent,
  bottomContent,
  className = '',
  alignClass = 'justify-items-start',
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
          delay: isHovered ? 0.1 : 0,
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
          delay: isHovered ? 0.1 : 0,
        }}
        aria-hidden="true"
      >
        {bottomContent}
      </motion.span>
    </span>
  );
}

/** Rolls the project location line out and "View Project" + right arrow line in on card hover. */
function LocationHoverStagger({ location, isHovered }) {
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
      alignClass="justify-items-end"
      className="selected-works-location text-[0.6944vw] font-semibold tracking-[-0.03em] uppercase text-white text-right"
      topContent={location}
      bottomContent={hoverLine}
    />
  );
}

/**
 * "Discover more" CTA with single-line stagger and center-out reveal underline across text and arrow.
 * Desktop: opens Behance, underline appears on hover.
 * Phone: no hover exists, so the underline is always shown and the link opens the Works page.
 */
function DiscoverMoreButton({ onNavigate }) {
  const [isHovered, setIsHovered] = useState(false);
  const isMobile = useIsMobile();

  const buttonLine = (
    <span className="inline-flex items-center gap-x-[0.2778vw]">
      <span>Discover more</span>
      <svg
        className="w-[0.4879vw] h-[0.4879vw] text-white"
        viewBox="0 0 10 10"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M1 9L9 1M9 1H2M9 1V8"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );

  return (
    <a
      href={isMobile ? '/projects' : 'https://www.behance.net/norquestudios/'}
      {...(isMobile ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
      onClick={(e) => {
        if (isMobile && onNavigate) {
          e.preventDefault();
          onNavigate('works');
        }
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="selected-works-cta-button relative mt-[1.1111vw] inline-flex items-center pb-[2px] md:pb-[0.15vw] text-[0.6944vw] font-semibold tracking-[-0.03em] text-white cursor-pointer select-none"
    >
      <StaggerSlot
        isHovered={isHovered}
        topContent={buttonLine}
        bottomContent={buttonLine}
      />
      <motion.span
        className="pointer-events-none absolute left-0 bottom-0 h-[1px] w-full bg-white origin-center"
        initial={false}
        animate={{ scaleX: isHovered || isMobile ? 1 : 0 }}
        transition={{
          duration: STAGGER_DURATION,
          ease: STAGGER_EASE_OUT,
          delay: isHovered ? 0.1 : 0,
        }}
        aria-hidden="true"
      />
    </a>
  );
}

function getFallbackImage(titleOrId) {
  const t = (titleOrId || '').toLowerCase();
  if (t.includes('mms')) return mmsFallback;
  if (t.includes('juzenas')) return juzenasFallback;
  if (t.includes('axis')) return axisFallback;
  if (t.includes('fusion')) return fusionFallback;
  return null;
}

/* ========================================================================= */
/* SELECTED WORKS COMPONENT                                                  */
/* 2-column showcase grid synchronized with Works CMS database               */
/* Matches the visual card styling of the Works portfolio page               */
/* ========================================================================= */

export default function SelectedWorks({ onNavigate }) {
  const { works } = useWorksData();
  const [hoveredId, setHoveredId] = useState(null);

  /* ─── Projects selected in CMS for the Homepage showcase ─── */
  const selectedProjects = useMemo(() => {
    const featured = works.filter((p) => p.selectedWork);
    return featured.length > 0 ? featured : works.slice(0, 4);
  }, [works]);

  const countFormatted = selectedProjects.length < 10 
    ? `0${selectedProjects.length}` 
    : `${selectedProjects.length}`;

  const handleProjectClick = (project) => {
    if (!onNavigate) return;
    const id = (project.id || '').toLowerCase();
    const title = (project.title || '').toLowerCase();
    if (id.includes('mms') || title.includes('mms')) {
      onNavigate('project-mms');
    } else if (id.includes('axis') || title.includes('axis')) {
      onNavigate('project-axis');
    } else if (id.includes('stephenson') || title.includes('stephenson')) {
      onNavigate('project-stephenson');
    } else if (id.includes('fusion') || title.includes('fusion')) {
      onNavigate('project-fusion-form');
    } else if (project.link && project.link !== '#') {
      window.open(project.link, '_blank');
    } else {
      onNavigate('works');
    }
  };

  return (
    <section id="works" className="selected-works-section w-full bg-black py-[2.7778vw]">
      {/* Universal Container Margin: 12px (0.8333vw) */}
      <div className="selected-works-container w-full px-[0.8333vw]">
        {/* Section Heading */}
        <h2 className="selected-works-heading text-[3.1944vw] font-medium tracking-[-0.03em] leading-none text-white mb-[1.6667vw] flex items-start motion-blur-target">
          <span>SELECTED WORKS</span>
          <span className="selected-works-count text-[1.3889vw] font-medium ml-[0.35vw] leading-none tracking-[-0.03em] select-none">
            ({countFormatted})
          </span>
        </h2>

        {/* 2-Column Responsive Portfolio Grid */}
        <div 
          className="selected-works-grid grid grid-cols-1 md:grid-cols-2 gap-x-[0.8333vw] gap-y-[2.5vw]"
          onMouseLeave={() => setHoveredId(null)}
        >
          {selectedProjects.map((project) => {
            const cardKey = project.id || project.title;
            const isCardHovered = hoveredId === cardKey;
            const isOtherHovered = hoveredId !== null && hoveredId !== cardKey;
            return (
              <article 
                key={cardKey} 
                onClick={() => handleProjectClick(project)}
                onMouseEnter={() => setHoveredId(cardKey)}
                onMouseLeave={() => setHoveredId(null)}
                className="selected-works-card group cursor-pointer select-none"
              >
                {/* Media Card (345x230 ratio = 1.5 aspect, rounded-[2px] md:rounded-[0.1389vw], matching Works Page) */}
                <div className="selected-works-media relative w-full aspect-[345/230] rounded-[2px] md:rounded-[0.1389vw] overflow-hidden bg-[#111111] border border-white/5">
                  <img 
                    src={project.image} 
                    alt={project.title} 
                    className={`w-full h-full object-cover transition-[filter,opacity] duration-500 will-change-[filter,opacity] ${
                      isOtherHovered 
                        ? 'blur-[2px] opacity-100 scale-100' 
                        : 'blur-0 opacity-100 scale-100 group-hover:scale-[1]'
                    }`}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      const fallback = getFallbackImage(project.id || project.title);
                      if (fallback && e.currentTarget.src !== fallback) {
                        e.currentTarget.src = fallback;
                      }
                    }}
                  />

                  {/* Optional Status Badge (e.g. "IN THE WORKS" / "AWARDED") */}
                  {project.badge && (
                    <div 
                      className="absolute top-[0.55vw] right-[0.55vw] rounded-[2px] md:rounded-[0.1389vw] px-[0.55vw] py-[0.28vw] flex items-center justify-center select-none shadow-md z-10"
                      style={{ backgroundColor: project.badgeBg || '#171717' }}
                    >
                      <span className="font-beausite vertical-trim text-[0.5556vw] font-bold tracking-[-0.03em] text-white uppercase leading-none">
                        {project.badge}
                      </span>
                    </div>
                  )}
                </div>

                {/* Project Meta Details (Matching Works Page typography & layout) */}
                <div className="selected-works-meta w-full mt-[0.625vw] flex items-start justify-between">
                  <div className="flex flex-col">
                    <h3 className="selected-works-title text-[0.6944vw] font-semibold tracking-[-0.03em] uppercase text-white leading-tight">
                      {project.title}
                    </h3>
                    {(project.selectedCategory || project.subtitle || project.category) && (
                      <p className="text-[0.6944vw] font-semibold tracking-[-0.03em] text-[#747474] leading-tight mt-[0.1vw]">
                        {project.selectedCategory || project.subtitle || project.category}
                      </p>
                    )}
                  </div>
                  <LocationHoverStagger
                    location={project.location}
                    isHovered={isCardHovered}
                  />
                </div>
              </article>
            );
          })}
        </div>

        {/* ─── CTA: Discover more projects! ─── */}
        <div className="selected-works-cta w-full mt-[3.2639vw] flex flex-col items-center text-center select-none">
          {/* CTA Heading */}
          <h3 className="selected-works-cta-title text-[1.5278vw] font-bold tracking-[-0.03em] leading-none text-white motion-blur-target">
            Discover more projects!
          </h3>

          {/* CTA Link Button */}
          <DiscoverMoreButton onNavigate={onNavigate} />
        </div>
      </div>
    </section>
  );
}
