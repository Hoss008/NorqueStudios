import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import MaskedWordStagger from '../MaskedWordStagger';
import ProjectGalleryImage from './ProjectGalleryImage';
import ProjectGalleryText from './ProjectGalleryText';
import ProjectNextOverscroll from './ProjectNextOverscroll';
import ProjectCtaButtons from './ProjectCtaButtons';
import './ProjectMobile.css';

// Gallery files are numbered in page order; the first one is an animated GIF
import nourvCover from '../../assets/projects/nourv/NRV Cover.webp';
import nourvCoverMobile from '../../assets/projects/nourv/NRV Cover Mobile.webp';
import nourv1 from '../../assets/projects/nourv/NRV 1.webp';
import nourv2 from '../../assets/projects/nourv/NRV 2.webp';
import nourv3 from '../../assets/projects/nourv/NRV 3.webp';
import nourv4 from '../../assets/projects/nourv/NRV 4.webp';
import nourv5 from '../../assets/projects/nourv/NRV 5.webp';
import nourv6 from '../../assets/projects/nourv/NRV 6.webp';
import nourv7 from '../../assets/projects/nourv/NRV 7.webp';
import nourv8 from '../../assets/projects/nourv/NRV 8.webp';
import nourv9 from '../../assets/projects/nourv/NRV 9.webp';
import nourv10 from '../../assets/projects/nourv/NRV 10.webp';
import nourv12 from '../../assets/projects/nourv/NRV 12.webp';
import { introScaleFor, PROJECT_HERO_SCALE } from './projectSequence';

const GalleryImage = ProjectGalleryImage;

/* ========================================================================= */
/* NOURV SINGLE PROJECT SHOWCASE PAGE                                        */
/* Background: #170509 (deep wine from the brand)                            */
/* Animations: 1:1 match with the other project pages                        */
/* ========================================================================= */
export default function NourvProjectPage({ onNavigate }) {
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
    document.body.style.backgroundColor = '#170509';
    return () => {
      document.body.style.backgroundColor = prevBg;
    };
  }, []);

  return (
    <div className="project-page-root w-full min-h-screen bg-[#170509] text-white font-beausite selection:bg-white selection:text-black">
      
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
              <source media="(max-width: 768px)" srcSet={nourvCoverMobile.replace(/ /g, '%20')} />
              <motion.img 
                src={nourvCover} 
                alt="NOURV Cover"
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
                  NOURV<br />
                  Clothing Brand
                </motion.h1>
              </div>

              {/* Exact Metadata Table sitting beneath Title with 20px (1.4vw) gap */}
              <div className="project-meta-table mt-[20px] md:mt-[1.4vw] flex flex-col space-y-[4px] md:space-y-[0.3vw]">
                {[
                  { label: 'Year', value: '2025' },
                  { label: 'Location', value: 'Saudi Arabia' },
                  { label: 'Tags', value: 'Brand Development, Packaging' },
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
              <ProjectCtaButtons behanceUrl="https://www.behance.net/gallery/221143095/NOURV-Clothing-Brand" />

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
                  NOURV is a Saudi-based fashion brand that embodies sophistication, confidence, and impeccable quality. Designed for the modern woman, NOURV blends timeless elegance with contemporary fashion, offering a curated selection of refined styles that celebrate individuality and strength.
                </p>
              </MaskedWordStagger>
            </div>

          </div>
        </div>
      </section>

      {/* ─── 2. SHOWCASE GALLERY: Numbered sequence with decimal 2-column pairings ─── */}
      <div className="project-gallery-container w-full px-[10px] md:px-[0.8333vw] space-y-[12px] md:space-y-[0.8333vw] pb-[120px] md:pb-[8.3333vw]">
        
        <GalleryImage
          src={nourv1}
          alt="NOURV 1"
        />

        <ProjectGalleryText sections={[{ text: "NOURV prioritizes premium fabrics, meticulous tailoring, and attention to detail, ensuring every piece is as luxurious as it is wearable. The brand’s collections range from structured formal skirts paired with sharp blazers to effortlessly chic dresses and modern, trend-forward blazer outfits perfect for women who embrace style as a form of self-expression." }]} />

        <GalleryImage
          src={nourv2}
          alt="NOURV 2"
        />

        <GalleryImage
          src={nourv3}
          alt="NOURV 3"
        />

        <ProjectGalleryText
          sections={[
            { heading: 'Brand Vision', text: "To become the leading Saudi fashion house known for unparalleled craftsmanship, innovation, and modern elegance, setting new standards in luxury fashion across the region and beyond." },
            { heading: 'Brand Objective', text: "To redefine modern fashion with high-quality, well-crafted designs that empower women to express confidence, elegance, and individuality. NOURV is dedicated to offering sophisticated and trend-forward pieces that blend timeless style with contemporary aesthetics." },
          ]}
        />

        <GalleryImage
          src={nourv4}
          alt="NOURV 4"
        />

        <GalleryImage
          src={nourv5}
          alt="NOURV 5"
        />

        <GalleryImage
          src={nourv6}
          alt="NOURV 6"
        />

        <GalleryImage
          src={nourv7}
          alt="NOURV 7"
        />

        <GalleryImage
          src={nourv8}
          alt="NOURV 8"
        />

        <GalleryImage
          src={nourv9}
          alt="NOURV 9"
        />

        <GalleryImage
          src={nourv10}
          alt="NOURV 10"
        />

        <GalleryImage
          src={nourv12}
          alt="NOURV 12"
        />

      </div>

      {/* ─── Seamless Peek & Overscroll Transition to Next Project (MMS) ─── */}
      <ProjectNextOverscroll 
        currentProject="project-nourv"
        nextProject="project-mms"
        nextPath="/projects/mms"
        nextTitle="MMS ARCHITECTS™"
        onNavigate={onNavigate}
      />

    </div>
  );
}
