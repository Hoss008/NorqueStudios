import React from 'react';
import MaskedWordStagger from '../MaskedWordStagger';

/**
 * Text set between gallery images: a centred column in the middle of the page, each section with an optional heading
 * above its text. Each piece reveals line by line when it scrolls into view.
 */
export default function ProjectGalleryText({ sections }) {
  const type = 'text-[13px] md:text-[0.9vw] font-bold tracking-[-0.03em] text-white leading-[1.38]';
  return (
    <div className="project-quote-block w-full py-[34px] md:py-[4.1667vw] flex flex-col items-center text-center space-y-[34px] md:space-y-[2.7778vw]">
      {sections.map((section) => (
        <div key={section.text} className="w-full md:w-[48.75vw] flex flex-col space-y-[10px] md:space-y-[0.6944vw]">
          {section.heading && (
            <MaskedWordStagger as="h2" className={`w-full uppercase ${type}`}>
              {section.heading}
            </MaskedWordStagger>
          )}
          <MaskedWordStagger className={`w-full project-description-text ${type}`}>
            {section.text}
          </MaskedWordStagger>
        </div>
      ))}
    </div>
  );
}
