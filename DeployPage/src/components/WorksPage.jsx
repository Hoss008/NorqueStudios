import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import { useWorksData } from '../data/worksStore';
import { StaggerSlot, LocationHoverStagger } from './HoverStagger';
import { WORKS_SLIDER } from '../utils/heavySlide'; // the slider's weight is tuned in that file
import Footer from './Footer';
import WorksCursor from './WorksCursor';
import './WorksMobile.css';
import mmsFallback from '../assets/works/project-mms.png';
import juzenasFallback from '../assets/works/project-studio-juzenas.png';
import axisFallback from '../assets/works/project-axis.png';
import fusionFallback from '../assets/works/project-fusion-form.png';

const SLIDER_SPRING = { stiffness: WORKS_SLIDER.stiffness, damping: WORKS_SLIDER.damping, mass: WORKS_SLIDER.mass };
const SLIDER_WHEEL_SPEED = WORKS_SLIDER.wheelSpeed;
const SLIDER_THROW_MS = WORKS_SLIDER.throwMs;

function getFallbackImage(titleOrId) {
  const t = (titleOrId || '').toLowerCase();
  if (t.includes('mms')) return mmsFallback;
  if (t.includes('juzenas')) return juzenasFallback;
  if (t.includes('axis')) return axisFallback;
  if (t.includes('fusion')) return fusionFallback;
  return null;
}

function checkIsPhone() {
  if (typeof window === 'undefined') return false;
  return /Android.*Mobile|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768;
}

/* ========================================================================= */
/* WORKS PAGE VIEW COMPONENT                                                 */
/* 1:1 conversion of 'References/Works Page.fig'                             */
/* Fixed single viewport dashboard loaded from local JSON database          */
/* Zero page scroll room strictly enforced on desktop                        */
/* Natural responsive vertical feed on mobile (Figma node 22:396)           */
/* ========================================================================= */

const WORKS_CATEGORY_STORAGE_KEY = 'norque_works_active_category';
const WORKS_VIEW_STORAGE_KEY = 'norque_works_view_mode';
const WORKS_CATEGORIES = ['All', 'Websites', 'Branding'];
// Card hover: the title rolls first, then the location (seconds)
const LOCATION_HOVER_DELAY = 0.18;

// List view preview: each hovered project grows in on top of the previous one
const PREVIEW_TRANSITION = { duration: 0.4, ease: [0.64, 0.01, 0, 0.98] };
const PREVIEW_VARIANTS = {
  hidden: { scale: 0 },
  shown: { scale: 1, transition: PREVIEW_TRANSITION },
  // swapping: stay put underneath while the next one grows over it (1.0001 keeps it mounted for the duration)
  // leaving the list: shrink away
  exit: (swapping) => ({ scale: swapping ? 1.0001 : 0, transition: PREVIEW_TRANSITION })
};

export default function WorksPage({ onNavigate }) {
  const { works } = useWorksData();
  const [hoveredCard, setHoveredCard] = useState(null);

  /* ─── Works Filter Categories: Strictly 'All', 'Websites', 'Branding' ─── */
  const categories = WORKS_CATEGORIES;

  /* ─── State Management (restored across project navigation & back) ─── */
  const [activeCategory, setActiveCategory] = useState(() => {
    try {
      const saved = sessionStorage.getItem(WORKS_CATEGORY_STORAGE_KEY);
      return WORKS_CATEGORIES.includes(saved) ? saved : 'All';
    } catch {
      return 'All';
    }
  });
  const [viewMode, setViewMode] = useState(() => {
    try {
      const saved = sessionStorage.getItem(WORKS_VIEW_STORAGE_KEY);
      return saved === 'LIST' || saved === 'SLIDER' ? saved : 'SLIDER';
    } catch {
      return 'SLIDER';
    }
  }); // 'SLIDER' | 'LIST'
  // Scroll and drag move the target; the track trails behind it on a heavy spring
  const targetX = useMotionValue(0);
  const sliderX = useSpring(targetX, SLIDER_SPRING);
  const dragRef = useRef(null);
  const draggedRef = useRef(false);
  const [hoveredListProject, setHoveredListProject] = useState(null);
  const previewCountRef = useRef(0); // newer previews get a higher number, so they stack on top

  useEffect(() => {
    try {
      sessionStorage.setItem(WORKS_CATEGORY_STORAGE_KEY, activeCategory);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [activeCategory]);

  useEffect(() => {
    try {
      sessionStorage.setItem(WORKS_VIEW_STORAGE_KEY, viewMode);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [viewMode]);

  const containerRef = useRef(null);
  const trackRef = useRef(null);

  /* ─── Prevent all document / window scrolling strictly on desktop ─── */
  useEffect(() => {
    const isPhone = checkIsPhone();
    if (!isPhone) {
      window.scrollTo(0, 0);
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';

      return () => {
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
      };
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
  }, []);

  /* ─── Filtered projects ─── */
  const filteredProjects = useMemo(() => {
    return works.filter((p) => {
      if (activeCategory === 'All') return true;
      return p.category?.toLowerCase() === activeCategory.toLowerCase();
    });
  }, [works, activeCategory]);

  /* ─── Project Navigation Handler ─── */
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
    }
  };

  /* ─── Calculate Drag & Scroll Bounds ─── */
  const [maxDrag, setMaxDrag] = useState(0);

  const updateBounds = () => {
    if (!containerRef.current) return;
    const containerWidth = containerRef.current.clientWidth;
    const vw = window.innerWidth;
    const cardSlotWidth = vw * 0.233333; // card (22.5vw) + gap, as laid out below
    const trailingGutter = vw * 0.008333;
    const targetTrackWidth =
      filteredProjects.length > 0
        ? filteredProjects.length * cardSlotWidth - trailingGutter
        : 0;
    const rawOverflow = Math.max(0, targetTrackWidth - containerWidth);
    const overflow = rawOverflow <= 2 ? 0 : rawOverflow;
    setMaxDrag(overflow);
    targetX.set(Math.max(-overflow, Math.min(0, targetX.get())));
  };

  useEffect(() => {
    updateBounds();
    const handleResize = () => updateBounds();
    window.addEventListener('resize', handleResize);

    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => updateBounds());
      if (containerRef.current) ro.observe(containerRef.current);
      if (trackRef.current) ro.observe(trackRef.current);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (ro) ro.disconnect();
    };
  }, [filteredProjects, viewMode]);

  /* ─── Reset / Clamp slider on category change ─── */
  useEffect(() => {
    targetX.set(0);
    setHoveredListProject(null);
  }, [activeCategory]);

  /* ─── Horizontal Wheel / Trackpad Handling (Global across entire page) ─── */
  const maxDragRef = useRef(0);
  maxDragRef.current = maxDrag;

  const slideTo = (x) => targetX.set(Math.max(-maxDragRef.current, Math.min(0, x)));

  /* ─── Mouse drag, with the same weight as the wheel ─── */
  const handleDragStart = (e) => {
    draggedRef.current = false;
    if (maxDrag <= 0 || e.button !== 0) return;
    dragRef.current = { startX: e.clientX, from: targetX.get(), lastX: e.clientX, lastT: e.timeStamp, velocity: 0 };
  };

  const handleDragMove = (e) => {
    const drag = dragRef.current;
    if (!drag) return;
    if (!(e.buttons & 1)) {
      dragRef.current = null;
      return;
    }
    const dx = e.clientX - drag.startX;
    if (!draggedRef.current) {
      if (Math.abs(dx) < 5) return; // still a click
      draggedRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    drag.velocity = (e.clientX - drag.lastX) / Math.max(1, e.timeStamp - drag.lastT); // px per ms
    drag.lastX = e.clientX;
    drag.lastT = e.timeStamp;
    slideTo(drag.from + dx);
  };

  const handleDragEnd = (e) => {
    const drag = dragRef.current;
    dragRef.current = null;
    // throw it onward, unless the mouse had already stopped before release
    if (drag && draggedRef.current && e.timeStamp - drag.lastT < 100) {
      slideTo(targetX.get() + drag.velocity * SLIDER_THROW_MS);
    }
  };

  useEffect(() => {
    if (viewMode !== 'SLIDER' || checkIsPhone()) return;

    const handleWheel = (e) => {
      // Do not intercept scroll gestures if any modal or dialog is open, or if the event originates inside a scrollable overlay
      if (
        document.querySelector('.fixed.z-50, .fixed.z-60, [role="dialog"]') ||
        e.target.closest('.fixed, [role="dialog"], .overflow-y-auto, .overflow-auto, form, input, select, textarea')
      ) {
        return;
      }

      // Prevent default page scrolling gestures
      e.preventDefault();

      if (maxDragRef.current <= 0) return;

      // Prioritize horizontal delta if available, otherwise translate vertical scroll to horizontal
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      
      slideTo(targetX.get() - delta * SLIDER_WHEEL_SPEED);
    };

    window.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      window.removeEventListener('wheel', handleWheel);
    };
  }, [viewMode]);

  return (
    <div 
      className="works-page-root w-full h-screen h-[100dvh] overflow-hidden bg-black text-white font-beausite selection:bg-white selection:text-black flex flex-col justify-between relative select-none"
      style={{ touchAction: 'none' }}
    >
      {/* ─── Top Spacer for pinned Navbar (2.5vw = 36px) ─── */}
      <div className="works-top-spacer w-full h-[2.5vw] flex-shrink-0" aria-hidden="true" />

      {/* ─── Main Content Container (Padded to 12px / 0.8333vw horizontal grid) ─── */}
      <div className="works-main-container w-full flex-1 flex flex-col justify-between px-[0.8333vw] pt-[1.8vw] pb-[3.5vw] overflow-hidden">
        
        {/* ─── Header Section (Title + Controls Bar) ─── */}
        <div className="works-header-section w-full flex-shrink-0">
          
          {/* Section 3: Big "WORKS" Header (Beausite Classic Semibold, 46px = 3.1944vw, tracking -3%) */}
          <div className="works-title-wrap w-full mb-[2.5vw]">
            <motion.h1 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, ease: [0, 0.8, 0.2, 1] }}
              className="works-title text-[3.1944vw] font-semibold tracking-[-0.03em] leading-none text-white select-none uppercase"
            >
              WORKS
            </motion.h1>
          </div>

          {/* Section 2: Controls Bar (Category Filters + Toggle Btns + Scroll Hint) */}
          <div className="works-controls-bar w-full flex items-center justify-between border-b border-transparent pb-[0.5vw]">
            
            {/* Left Controls: Category Tabs + Pill Toggle */}
            <div className="flex items-center space-x-[1.8vw]">
              
              {/* Category Filter Tabs */}
              <div className="works-categories-wrap flex items-center space-x-[0.8333vw]">
                {categories.map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`works-category-btn relative text-[1.5278vw] font-semibold tracking-[-0.03em] leading-tight transition-colors duration-200 cursor-pointer ${
                        isActive ? 'text-white' : 'text-[#6f6f6f] hover:text-white/80'
                      }`}
                    >
                      <span>{cat}</span>
                      {/* Active Underline matching Figma */}
                      {isActive && (
                        <motion.div
                          layoutId="activeCategoryUnderline"
                          className="absolute -bottom-[2px] left-0 right-0 h-[1.5px] bg-white"
                          transition={{ duration: 0.25, ease: [0, 0.8, 0.2, 1] }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* View Toggle Buttons ("LIST" | "SLIDER") */}
              <div className="works-view-toggle flex items-center bg-transparent pl-[0.4vw]">
                <div className="inline-flex items-center p-[2px] md:p-[0.1389vw] rounded-full bg-transparent space-x-[0.35vw]">
                  {/* One white pill slides between the buttons. Layers: grey backgrounds, pill, labels */}
                  {[
                    { mode: 'LIST', padding: 'px-[0.65vw]' },
                    { mode: 'SLIDER', padding: 'px-[0.75vw]' }
                  ].map(({ mode, padding }) => (
                    <div key={mode} className="relative flex">
                      <span aria-hidden="true" className="absolute inset-0 rounded-full bg-[#171717]" />
                      {viewMode === mode && (
                        <motion.span
                          aria-hidden="true"
                          layoutId="worksViewPill"
                          className="absolute inset-0 z-10 bg-white"
                          style={{ borderRadius: 9999 }}
                          transition={{ duration: 0.4, ease: [0, 0.8, 0.2, 1] }}
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => setViewMode(mode)}
                        aria-pressed={viewMode === mode}
                        className={`relative z-20 h-[1.11vw] ${padding} rounded-full will-change-transform text-[0.5556vw] font-bold tracking-[-0.03em] uppercase flex items-center justify-center transition-colors duration-300 cursor-pointer ${
                          viewMode === mode ? 'text-black' : 'text-[#6f6f6f] hover:text-white'
                        }`}
                      >
                        <span className="vertical-trim leading-none">{mode}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Right Hint: "SCROLL TO SEE MORE" */}
            <div className="works-right-hint flex items-center justify-end space-x-[1vw]">
              <span className="text-[0.5556vw] font-semibold tracking-[-0.03em] text-white select-none uppercase">
                {viewMode === 'SLIDER' ? 'SCROLL TO SEE MORE' : `${filteredProjects.length} PROJECTS`}
              </span>
            </div>

          </div>

        </div>

        {/* ─── Center / Bottom Content Area: SLIDER or LIST View ─── */}
        <div className="works-content-area w-full flex-1 flex flex-col justify-end mt-[2vw]">
          {/* Desktop Views */}
          <div className="works-desktop-views w-full flex flex-col justify-end">
          <AnimatePresence mode="wait">
            
            {/* VIEW 1: HORIZONTAL PROJECTS SLIDER */}
            {viewMode === 'SLIDER' && (
              <motion.div
                key="slider-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.4, ease: [0, 0.8, 0.2, 1] }}
                ref={containerRef}
                onPointerDown={handleDragStart}
                onPointerMove={handleDragMove}
                onPointerUp={handleDragEnd}
                onPointerCancel={handleDragEnd}
                onClickCapture={(e) => { if (draggedRef.current) e.stopPropagation(); }} // a drag must not open a project
                className={`w-full overflow-hidden pb-[0.5vw] ${maxDrag > 0 ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}`}
              >
                <motion.div
                  ref={trackRef}
                  className="flex w-max will-change-transform"
                  style={{ x: sliderX }}
                >
                  <AnimatePresence initial={false}>
                    {filteredProjects.map((project, index) => (
                      <motion.div
                        key={project.id || project.title || index}
                        onClick={() => handleProjectClick(project)}
                        onMouseEnter={() => setHoveredCard(project.id || project.title)}
                        onMouseLeave={() => setHoveredCard(null)}
                        className="flex-shrink-0 overflow-hidden group select-none cursor-pointer"
                        initial={{ width: '0vw', opacity: 0, scale: 0.94 }}
                        animate={{ width: '23.3333vw', opacity: 1, scale: 1 }}
                        exit={{ width: '0vw', opacity: 0, scale: 0.94 }}
                        transition={{
                          duration: 0.45,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                      >
                        {/* A little narrower than four-to-a-row (23.9583vw), so the fifth card peeks in at the right edge */}
                        <div className="w-[22.5vw] mr-[0.8333vw]">
                          {/* Project Image Card (Figma 702x434 ratio, rounded-[2px] md:rounded-[0.1389vw]) */}
                          {/* Only the frame narrows: it keeps its height, and the picture keeps the four-to-a-row width behind
                              it, so its sides are trimmed instead of the picture being squashed or shrunk */}
                          <div className="relative w-full h-[14.8117vw] rounded-[2px] md:rounded-[0.1389vw] overflow-hidden bg-[#111111] border border-white/5">
                            <img 
                              src={project.image} 
                              alt={project.title}
                              className="absolute top-0 left-1/2 -translate-x-1/2 w-[23.9583vw] max-w-none h-full object-cover  group-hover:scale-[1]"
                              loading="eager"
                              draggable={false}
                              onError={(e) => {
                                const fallback = getFallbackImage(project.id || project.title);
                                if (fallback && e.currentTarget.src !== fallback) {
                                  e.currentTarget.src = fallback;
                                }
                              }}
                            />

                            {/* Optional Status Badge (e.g. "COMING SOON" / "AWARDED") */}
                            {project.badge && (
                              <div 
                                className="absolute top-[0.5556vw] right-[0.5556vw] rounded-[2px] md:rounded-[0.1389vw] h-[1.1458vw] px-[0.5556vw] will-change-transform flex items-center justify-center select-none"
                                style={{ backgroundColor: project.badgeBg || '#171717' }}
                              >
                                <span className="font-beausite vertical-trim text-[0.5556vw] font-medium tracking-[var(--tag-tracking)] text-white uppercase leading-none">
                                  {project.badge}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Project Meta Footer (10px = 0.6944vw Semibold, left: title, right: location)
                              On hover the title rolls to the project type and the location to "View Project" */}
                          <div className="w-full mt-[0.625vw] flex items-start justify-between">
                            <div className="flex flex-col items-start">
                              <StaggerSlot
                                isHovered={hoveredCard === (project.id || project.title)}
                                className="text-[0.6944vw] font-semibold tracking-[-0.03em] text-white"
                                topContent={<span className="uppercase">{project.title}</span>}
                                bottomContent={project.projectType || project.selectedCategory || project.category}
                              />
                              {project.subtitle && (
                                <span className="text-[0.6944vw] font-semibold tracking-[-0.03em] text-[#747474] leading-tight mt-[0.1vw]">
                                  {project.subtitle}
                                </span>
                              )}
                            </div>
                            <span className="flex-shrink-0 ml-[0.5vw] flex">
                              <LocationHoverStagger
                                location={project.location}
                                isHovered={hoveredCard === (project.id || project.title)}
                                hoverDelay={LOCATION_HOVER_DELAY}
                              />
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              </motion.div>
            )}

            {/* VIEW 2: FULL-WIDTH CLEAN LIST VIEW */}
            {viewMode === 'LIST' && (
              <motion.div
                key="list-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.4, ease: [0, 0.8, 0.2, 1] }}
                className="w-full flex flex-col justify-end pb-[1vw]"
              >
                {/* List Rows */}
                <div className="w-full">
                  <AnimatePresence initial={false}>
                    {filteredProjects.map((project, idx) => (
                      <motion.div
                        key={project.id || project.title || idx}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div
                          onClick={() => handleProjectClick(project)}
                          onMouseEnter={() => {
                            previewCountRef.current += 1;
                            setHoveredListProject(project);
                          }}
                          onMouseLeave={() => setHoveredListProject(null)}
                          className="group relative isolate w-full grid grid-cols-12 items-center py-[0.9vw] border-b border-white/5 cursor-pointer"
                        >
                          {/* Grey hover fill, revealed from the bottom of the row to the top */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 -z-10 bg-white/[0.02] origin-bottom scale-y-0 group-hover:scale-y-100 transition-transform duration-300 ease-[cubic-bezier(.63,.09,0,1)]"
                          />

                          {/* Column 1: Title & Badges */}
                          <div className="col-span-6 flex items-center space-x-[0.8vw]">
                            <span className="text-[0.9722vw] font-semibold tracking-[-0.03em] uppercase text-white group-hover:translate-x-[0.3vw] transition-transform duration-200">
                              {project.title}
                            </span>
                            {project.badge && (
                              <span 
                                className="inline-flex items-center justify-center font-beausite text-[0.4861vw] font-medium tracking-[var(--tag-tracking)] uppercase leading-none px-[0.4vw] py-[0.22vw] rounded-[2px] md:rounded-[0.1389vw] text-white"
                                style={{ backgroundColor: project.badgeBg || '#171717' }}
                              >
                                <span className="vertical-trim leading-none">{project.badge}</span>
                              </span>
                            )}
                            {project.subtitle && (
                              <span className="text-[0.6944vw] font-normal text-[#747474] tracking-[-0.03em]">
                                ({project.subtitle})
                              </span>
                            )}
                          </div>

                          {/* Column 2: Category */}
                          <div className="col-span-3 text-[0.6944vw] font-semibold tracking-[-0.03em] text-[#6f6f6f] group-hover:text-white transition-colors">
                            {project.category}
                          </div>

                          {/* Column 3: Location */}
                          <div className="col-span-2 text-[0.6944vw] font-semibold tracking-[-0.03em] uppercase text-[#6f6f6f] group-hover:text-white transition-colors">
                            {project.location}
                          </div>

                          {/* Column 4: Year */}
                          <div className="col-span-1 text-[0.6944vw] font-semibold tracking-[-0.03em] text-[#6f6f6f] group-hover:text-white transition-colors text-right">
                            {project.year}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
          </div>

          {/* Mobile Vertical Projects Feed (1:1 conversion of Figma Node 22:396) */}
          <div className="works-mobile-feed hidden w-full">
            {/* Projects List */}
            <div className="works-mobile-projects-stack w-full flex flex-col gap-[26px]">
              {filteredProjects.map((project, index) => (
                <article
                  key={`mobile-${activeCategory}-${project.id || project.title || index}`}
                  onClick={() => handleProjectClick(project)}
                  className="works-mobile-card group cursor-pointer select-none"
                >
                  {/* Media Card (345x218 ratio, rounded-[2px] md:rounded-[0.1389vw]) */}
                  <div className="works-mobile-card-media relative w-full aspect-[345/218] rounded-[2px] overflow-hidden bg-[#111111] border border-white/5">
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover rounded-[2px] md:rounded-[0.1389vw]"
                      loading={index < 3 ? "eager" : "lazy"}
                      decoding="async"
                      onError={(e) => {
                        const fallback = getFallbackImage(project.id || project.title);
                        if (fallback && e.currentTarget.src !== fallback) {
                          e.currentTarget.src = fallback;
                        }
                      }}
                    />

                    {/* Optional Status Badge */}
                    {project.badge && (
                      <div
                        className="works-mobile-badge absolute top-[9px] right-[9px] rounded-[2px] px-[8px] py-[5px] flex items-center justify-center select-none shadow-md z-10"
                        style={{ backgroundColor: project.badgeBg || (project.badge.toUpperCase() === 'AWARDED' ? '#a87f2f' : '#171717') }}
                      >
                        <span className="font-beausite vertical-trim text-[10px] font-bold tracking-[-0.3px] text-white uppercase leading-none">
                          {project.badge}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Meta: Title & Location */}
                  <div className="works-mobile-card-meta w-full mt-[10px] flex items-start justify-between text-[12px] font-semibold text-white tracking-[-0.36px] uppercase leading-tight">
                    <span className="works-mobile-card-title">
                      {project.title}
                    </span>
                    <span className="works-mobile-card-location text-right">
                      {project.location}
                    </span>
                  </div>
                </article>
              ))}
            </div>

            {/* Mobile CTA Button (Figma Node 22:480) */}
            <div className="works-mobile-cta w-full pt-[92px] flex flex-col items-center justify-center text-center">
              <p className="works-mobile-cta-title text-[22px] font-bold text-white tracking-[-0.66px] leading-none mb-[13px]">
                Know more about our Services
              </p>
              <a
                href="/services"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate('services');
                  }
                }}
                className="works-mobile-cta-btn inline-flex items-center gap-[4px] text-[14px] font-semibold tracking-[-0.42px] uppercase text-white underline cursor-pointer"
              >
                <span>Services</span>
                <svg 
                  className="w-[10px] h-[10px] text-white" 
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
              </a>
            </div>

            {/* Mobile Footer (Figma Node 22:486) */}
            <div className="works-mobile-footer pt-[157px] w-full">
              <Footer onNavigate={onNavigate} />
            </div>
          </div>
        </div>

      </div>

      {/* Floating Hover Thumbnail for List View */}
      {viewMode === 'LIST' && (
        <div className="fixed isolate pointer-events-none z-30 bottom-[6vw] right-[3vw] w-[16vw] aspect-[702/434]">
          <AnimatePresence custom={Boolean(hoveredListProject)}>
            {hoveredListProject && (
              <motion.div
                key={previewCountRef.current}
                custom={Boolean(hoveredListProject)}
                variants={PREVIEW_VARIANTS}
                initial="hidden"
                animate="shown"
                exit="exit"
                style={{ zIndex: previewCountRef.current }}
                className="absolute inset-0 rounded-[4px] md:rounded-[0.2778vw] overflow-hidden border border-white/20 bg-black"
              >
                <img
                  src={hoveredListProject.image}
                  alt={hoveredListProject.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const fallback = getFallbackImage(hoveredListProject.id || hoveredListProject.title);
                    if (fallback && e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback;
                    }
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
      <WorksCursor containerRef={containerRef} />
    </div>
  );
}