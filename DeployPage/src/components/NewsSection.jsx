import phoneSrc from '../utils/phoneSrc';
import React from 'react';
import { motion } from 'framer-motion';
import studioJuzenasWebsiteGif from '../assets/home/news/Studio-Juzenas-Website.webp';
import modishStudioGif from '../assets/home/news/Modish-Studio.webp';
import studioJuzenasBrandingImg from '../assets/home/news/Studio-Juzenas-Branding.webp';
import stephensonFeatureGif from '../assets/home/news/STEPHENSON-Feature.webp';

/* ========================================================================= */
/* NEWS SECTION COMPONENT ("WHAT’S HAPPENING NOW")                           */
/* 4-column studio updates showcase matching Figma / reference specification  */
/* ========================================================================= */
const newsItems = [
  {
    id: 1,
    title: 'Next chapter of an architecture studio in Lithuania',
    description: 'We’re working alongside Lithuanian architect Justas Južėnas to shape the next chapter of his architecture studio. From its visual identity to its digital presence.',
    image: studioJuzenasWebsiteGif,
    alt: 'Studio Juzėnas Website Preview',
  },
  {
    id: 2,
    title: 'Catch us in Saudi Arabia',
    description: 'A new collaboration with Modish Studio. We’re working on refining the studio’s brand presence, bringing its architectural approach into a more distinctive and cohesive visual language.',
    image: modishStudioGif,
    alt: 'Modish Studio Project Preview',
  },
  {
    id: 3,
    title: 'Building an Identity Around Architecture',
    description: 'Currently developing the visual identity for a Lithuanian architecture studio. An exercise in restraint, exploring the relationship between typography, composition, and architectural thinking.',
    image: studioJuzenasBrandingImg,
    alt: 'Studio Juzėnas Branding Identity Preview',
  },
  {
    id: 4,
    title: 'Featured by Behance',
    description: 'One of our projects has been selected and featured by the Behance curation team in the Branding category. A milestone we’re proud of and another reminder that thoughtful design finds its way.',
    image: stephensonFeatureGif,
    alt: 'Stephenson Feature by Behance Preview',
  },
];

// Container variant - reveals child cards smoothly
const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

// Smooth card animation variant
const cardVariants = {
  hidden: {
    y: 30,
    opacity: 0,
  },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.8,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

/* ─── Individual News Card: Plays animated GIF continuously ─── */
function NewsCard({ item, onNavigate }) {
  const isStephenson = item.id === 4 || (item.title && item.title.toLowerCase().includes('behance'));

  return (
    <motion.article 
      variants={cardVariants}
      onClick={() => {
        if (isStephenson && onNavigate) {
          onNavigate('project-stephenson');
        }
      }}
      className={`news-home-card w-full will-change-[transform,opacity] flex flex-col group ${isStephenson ? 'cursor-pointer' : 'cursor-default'}`}
    >
      {/* Image Frame - 1:1 Aspect Ratio with Rounded Corners */}
      <div className="news-home-card-media relative w-full overflow-hidden rounded-[2px] md:rounded-[0.1389vw] bg-[#121212] aspect-square">
        <div className="w-full h-full relative transition-transform duration-500 ease-out group-hover:scale-[1]">
          <img
            src={phoneSrc(item.image)}
            alt={item.alt}
            className="w-full h-full object-cover rounded-[2px] md:rounded-[0.1389vw] select-none pointer-events-none"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      {/* Text Metadata */}
      <div className="news-home-card-meta pt-[0.6944vw] space-y-[0.3472vw] motion-blur-target flex flex-col">
        <h3 className="news-home-card-title text-[13px] md:text-[0.6944vw] font-semibold tracking-[-0.03em] text-white leading-[1.25]">
          {item.title}
        </h3>
        <p className="news-home-card-desc text-[12px] md:text-[0.625vw] font-semibold tracking-[-0.016em] text-[#747474] leading-[1.2]">
          {item.description}
        </p>
      </div>
    </motion.article>
  );
}

export default function NewsSection({ onNavigate }) {
  return (
    <section className="news-home-section w-full bg-black pt-[2.7778vw] pb-[0vw]">
      {/* Universal Container Margin: 12px (0.8333vw) */}
      <div className="news-home-container w-full px-[0.8333vw]">
        {/* Section Header */}
        <div className="news-home-header flex justify-between items-end mb-[1.6667vw] motion-blur-target">
          <h2 className="news-home-title text-[3.1944vw] font-semibold tracking-[-0.03em] leading-none text-white select-none uppercase">
            WHAT’S HAPPENING NOW
          </h2>
          <span className="news-home-subtitle text-[0.6944vw] font-semibold tracking-[-0.03em] text-[#747474] pb-[0.2778vw] select-none">
            Below you will find latest news
          </span>
        </div>

        {/* 4-Column Updates Grid */}
        <motion.div 
          className="news-home-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[0.8333vw]"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
        >
          {newsItems.map((item) => (
            <NewsCard key={item.id} item={item} onNavigate={onNavigate} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
