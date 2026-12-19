import React from 'react';
import { motion } from 'framer-motion';
import VisibleVideo from '../VisibleVideo';

/**
 * A looping video in a project gallery, with the same unblur and scale-settle entrance as ProjectGalleryImage.
 * width and height are the video's own pixel size: they hold its space before it has loaded.
 */
export default function ProjectGalleryVideo({ src, label, width, height, delay = 0 }) {
  return (
    <div className="relative w-full overflow-hidden">
      <motion.div
        className="w-full will-change-[transform,filter]"
        style={{ aspectRatio: `${width} / ${height}` }}
        initial={{ filter: 'blur(10px)', scale: 1.08 }}
        whileInView={{ filter: 'blur(0px)', scale: 1 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 1.4, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        <VisibleVideo src={src} aria-label={label} preload="auto" className="w-full h-full object-cover block" />
      </motion.div>
    </div>
  );
}
