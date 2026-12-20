import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import MaskedWordStagger from '../MaskedWordStagger';
import ProjectGalleryImage from './ProjectGalleryImage';
import ProjectGalleryVideo from './ProjectGalleryVideo';
import ProjectNextOverscroll from './ProjectNextOverscroll';
import ProjectCtaButtons from './ProjectCtaButtons';
import './ProjectMobile.css';

// Gallery files are numbered in page order; decimals (4.1, 4.2) sit side by side, .1 on the left
import sareeCover from '../../assets/projects/saree/SAREE Cover.webp';
import sareeCoverMobile from '../../assets/projects/saree/SAREE Cover Mobile.webp';
import saree1 from '../../assets/projects/saree/SAREE 1.webp';
import saree2 from '../../assets/projects/saree/SAREE 2.webp';
import saree3 from '../../assets/projects/saree/SAREE 3.webp';
import saree41 from '../../assets/projects/saree/SAREE 4.1.webp';
import saree42 from '../../assets/projects/saree/SAREE 4.2.webp';
import saree5 from '../../assets/projects/saree/SAREE 5.webp';
import saree6 from '../../assets/projects/saree/SAREE 6.webp';
import saree8 from '../../assets/projects/saree/SAREE 8.webp';
import saree9 from '../../assets/projects/saree/SAREE 9.webp';
import saree10 from '../../assets/projects/saree/SAREE 10.webp';
import saree11 from '../../assets/projects/saree/SAREE 11.webp';
import saree12 from '../../assets/projects/saree/SAREE 12.webp';
import saree13 from '../../assets/projects/saree/SAREE 13.webp';
import saree7 from '../../assets/projects/saree/SAREE 7.mp4';
import { introScaleFor, PROJECT_HERO_SCALE } from './projectSequence';

const GalleryImage = ProjectGalleryImage;

/* ========================================================================= */
/* SARE’E SINGLE PROJECT SHOWCASE PAGE                                       */
/* Background: #120D09 (deep earth brown from the brand)                     */
/* Animations: 1:1 match with the other project pages                        */
/* ========================================================================= */
export default function SareeProjectPage({ onNavigate }) {
  const heroRef = useRef(null);
  const location = useLocation();
  const seamlessEntry = Boolean(location.state?.seamlessProjectEntry);

  // Parallax scroll tracking for cover image: 0 at top, 1 when hero leaves viewport
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '75%']);

  useEffect(() => {
    window.scrollTo(0, 0);
    const prevBg = document.body.style.backgroundColor;
    document.body.style.backgroundColor = '#120D09';
    return () => {
      document.body.style.backgroundColor = prevBg;
    };
  }, []);

  return (
    <div className="project-page-root w-full min-h-screen bg-[#120D09] text-white font-beausite selection:bg-white selection:text-black">
      
      {/* ─── 1. HERO SECTION: Exactly 100% Viewport Height (Cover + Description) ─── */}
      <section ref={heroRef} className="project-hero-section w-full min-h-screen md:h-screen md:min-h-[100dvh] flex flex-col justify-start overflow-hidden">
        
        {/* Full-width Cover image matching height (64.6vh) & object-center scale (1.0) */}
        {/* Parallax wrapper: translates down on scroll while unscaled container maintains boundary */}
        <div className="project-cover-wrapper relative w-full h-[64.6vh] min-h-[320px] overflow-hidden flex-shrink-0">
          <motion.div 
            className="w-full h-full will-change-transform"
            style={{ y: parallaxY }}
          >
            <picture>
              <source media="(max-width: 768px)" srcSet={sareeCoverMobile.replace(/ /g, '%20')} />
              <motion.img 
                src={sareeCover} 
                alt="SARE’E Cover"
                className="project-cover-img w-full h-full object-cover object-center block will-change-[transform,opacity]"
                initial={{ scale: seamlessEntry ? PROJECT_HERO_SCALE : introScaleFor(), opacity: 1 }}
                animate={{ scale: PROJECT_HERO_SCALE, opacity: 1 }}
                transition={{
                  scale: { duration: seamlessEntry ? 0.01 : 2.2, ease: [0.16, 1, 0.3, 1] },
                  opacity: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
                }}
                loading="eager"
              />
            </picture>
          </motion.div>
        </div>

        {/* Project Description beneath Cover Image: 14px (1vw) gap matching hero reference */}
        <div className="project-info-container w-full px-[10px] md:px-[0.8333vw] pt-[14px] md:pt-[1vw] flex-shrink-0">
          <div className="project-info-grid w-full grid grid-cols-12 gap-x-[16px] md:gap-x-[1.111vw]">
            
            {/* Column 1: Client Title & Metadata Table (3 cols) */}
            <div className="project-meta-col col-span-12 md:col-span-3">
              
              {/* Title with masked slide-up reveal */}
              <div className="overflow-hidden pb-[2px] -mb-[2px]">
                <motion.h1 
                  className="project-title text-[13px] md:text-[0.9vw] font-bold tracking-[-0.03em] uppercase text-white leading-[1.2]"
                  initial={{ y: '110%', opacity: 1 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 1.25, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  SARE’E<br />
                  Clothing Brand
                </motion.h1>
              </div>

              {/* Exact Metadata Table sitting beneath Title with 20px (1.4vw) gap */}
              <div className="project-meta-table mt-[20px] md:mt-[1.4vw] flex flex-col space-y-[4px] md:space-y-[0.3vw]">
                {[
                  { label: 'Year', value: '2025' },
                  { label: 'Location', value: 'Saudi Arabia' },
                  { label: 'Tags', value: 'Brand Development, Visual Identity' },
                  { label: 'Purpose', value: 'Clothing Brand' },
                ].map((item, idx) => (
                  <div key={item.label} className="overflow-hidden pb-[1px] -mb-[1px]">
                    <motion.div 
                      className="project-meta-row flex items-center text-[10px] md:text-[0.6944vw] font-semibold tracking-[-0.03em] text-white leading-none py-[1px]"
                      initial={{ y: '110%', opacity: 1 }}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{ duration: 1.15, delay: 0.60 + idx * 0.12, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <span className="project-meta-label w-[85px] md:w-[6vw] flex-shrink-0 text-white">{item.label}</span>
                      <span className="project-meta-value text-white">{item.value}</span>
                    </motion.div>
                  </div>
                ))}
              </div>

              {/* Action Buttons (Desktop & Mobile) */}
              <ProjectCtaButtons behanceUrl="https://www.behance.net/gallery/236587531/SAREE-Visual-Identity" />

            </div>

            {/* Column 2: Overview Description (9 cols) */}
            {/* Sequential line-by-line masked stagger cascading continuously across all paragraphs with inter-paragraph spacing */}
            <div className="project-description-col col-span-12 md:col-span-9 mt-[14px] md:mt-0">
              <MaskedWordStagger
                className="project-description-text text-[13px] md:text-[0.9vw] font-bold tracking-[-0.03em] text-white leading-[1.38] space-y-[16px] md:space-y-[1.15vw]"
                delay={0.50}
                stagger={0.065}
                duration={1.15}
                fade
                ease={[0.16, 1, 0.3, 1]}
              >
                <p>
                  SARE’E is a Saudi contemporary fashion label founded by Sara, driven by a vision to redefine modest dressing through a balance of modern elegance, cultural identity, and understated sophistication.
                </p>
                <p>
                  Designed for the modern Saudi woman, the brand brings together thoughtful silhouettes, refined details, and versatile essentials that transcend seasonal trends. Catering to both hijabi and non-hijabi women, SARE’E celebrates individuality through a distinctive aesthetic rooted in earthy tones, minimal expression, and timeless appeal.
                </p>
                <p>
                  More than clothing, SARE’E represents a considered approach to everyday dressing, where modesty meets contemporary style.
                </p>
              </MaskedWordStagger>
            </div>

          </div>
        </div>
      </section>

      {/* ─── 2. SHOWCASE GALLERY: Numbered sequence with decimal 2-column pairings ─── */}
      <div className="project-gallery-container w-full px-[10px] md:px-[0.8333vw] space-y-[12px] md:space-y-[0.8333vw] pb-[120px] md:pb-[8.3333vw]">
        
        <GalleryImage
          src={saree1}
          alt="SARE’E 1"
        />

        <GalleryImage
          src={saree2}
          alt="SARE’E 2"
        />

        <GalleryImage
          src={saree3}
          alt="SARE’E 3"
        />

        {/* Side by side: 4.1 on the left, 4.2 on the right */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-[12px] md:gap-[0.8333vw]">
          <GalleryImage
            src={saree41}
            alt="SARE’E 4.1"
          />
          <GalleryImage
            src={saree42}
            alt="SARE’E 4.2"
            delay={0.08}
          />
        </div>

        <GalleryImage
          src={saree5}
          alt="SARE’E 5"
        />

        <GalleryImage
          src={saree6}
          alt="SARE’E 6"
        />

        <ProjectGalleryVideo src={saree7} label="SARE’E 7" width={1920} height={900} />

        <GalleryImage
          src={saree8}
          alt="SARE’E 8"
        />

        <GalleryImage
          src={saree9}
          alt="SARE’E 9"
        />

        <GalleryImage
          src={saree10}
          alt="SARE’E 10"
        />

        <GalleryImage
          src={saree11}
          alt="SARE’E 11"
        />

        <GalleryImage
          src={saree12}
          alt="SARE’E 12"
        />

        <GalleryImage
          src={saree13}
          alt="SARE’E 13"
        />

      </div>

      {/* ─── Seamless Peek & Overscroll Transition to Next Project (NOURV) ─── */}
      <ProjectNextOverscroll 
        currentProject="project-saree"
        nextProject="project-nourv"
        nextPath="/projects/nourv"
        nextTitle="NOURV"
        onNavigate={onNavigate}
      />

    </div>
  );
}
