import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import MaskedWordStagger from './MaskedWordStagger';
import { STAGGER_2 } from '../utils/stagger2';
import Footer from './Footer';

/* ========================================================================= */
/* TERMS & CONDITIONS PAGE                                                    */
/* Figma frame "TERMS AND CONDITIONS" (node 3409:862)                         */
/* A single reading column: columns 4 to 9 of the 12-column grid on desktop.  */
/* The title, date and intro stagger in line by line; the rest fades up.      */
/* Each block starts a beat after the one above it, once, when the page opens */
/* (nothing is triggered by scrolling).                                       */
/* The wording is edited here.                                                */
/* ========================================================================= */
const LAST_UPDATED = 'December 14, 2026';

const INTRO =
  'At NORQUE STUDIOS, we believe that good work starts with clear communication and shared expectations. We value transparency, mutual understanding, and keeping every part of the process straightforward.';

const OPENING = [
  'These Terms & Conditions outline the agreement between NORQUE STUDIOS (referred to as "the Studio", "we", or "us") and our clients (referred to as "the Client" or "you").',
  'By engaging our services, approving a proposal, or proceeding with a project, you acknowledge that you have read, understood, and agreed to the terms outlined in this document.',
  'These terms apply to all services provided by NORQUE STUDIOS unless otherwise agreed upon in writing.',
];

// A section has paragraphs, and may have a bullet list followed by closing paragraphs
const SECTIONS = [
  {
    title: 'Services & Scope of Work',
    paragraphs: [
      'Every project begins with an agreed scope of work that outlines the services, deliverables, timeline, and associated costs.',
      'The Studio is responsible for delivering only the services and deliverables explicitly stated in the approved proposal or project agreement.',
      'Any additional requests, features, or deliverables outside the agreed scope will be considered additional work and may require a separate quotation, revised timeline, and written approval before proceeding.',
    ],
  },
  {
    title: 'Project Initiation',
    paragraphs: ['A project is considered officially confirmed once the Client has:'],
    bullets: [
      'Approved the project proposal and scope of work.',
      'Accepted these Terms & Conditions.',
      'Completed the required initial payment.',
    ],
    after: ['The Studio will not be obligated to reserve project time or begin any work until these requirements have been fulfilled.'],
  },
  {
    title: 'Pricing & Payments',
    paragraphs: [
      'All project fees will be communicated in the approved quotation or proposal before the commencement of work.',
      'Payments will follow the agreed payment milestones. The Client is responsible for ensuring that payments are completed within the specified deadlines.',
      'Additional services, third-party expenses, or requests outside the agreed scope will be quoted separately.',
      "Any applicable transaction fees, currency conversion charges, or international transfer fees are the Client's responsibility unless otherwise agreed.",
      'The Studio reserves the right to pause ongoing work if a scheduled payment is overdue.',
    ],
  },
];

const STEP = 0.2; // seconds between one block starting and the next, top to bottom (as on the About page)

const BODY = 'text-[14px] md:text-[0.9722vw] font-medium tracking-[-0.03em] leading-[1.2] text-pretty';
const BODY_WIDTH = 'w-full md:w-[38.4542vw]';
const BODY_GAP = 'space-y-[17px] md:space-y-[1.1667vw]'; // one blank line between paragraphs

/* Rises into place while fading from 0 to 100%, once, when the page opens */
function FadeUp({ children, className = '', delay = 0 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: STAGGER_2.duration, ease: STAGGER_2.ease, delay }}
    >
      {children}
    </motion.div>
  );
}

function Paragraphs({ items }) {
  return (
    <div className={`${BODY} ${BODY_GAP}`}>
      {items.map((text) => (
        <p key={text}>{text}</p>
      ))}
    </div>
  );
}

export default function TermsPage({ onNavigate, onOpenContact }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="terms-page-container w-full min-h-screen bg-black text-white font-beausite selection:bg-white selection:text-black">
      {/* Room for the pinned navigation bar */}
      <div className="w-full h-[56px] md:h-[2.5vw]" aria-hidden="true" />

      <main className="w-full px-[10px] md:px-0 pt-[40px] md:pt-[4.9306vw] pb-[64px] md:pb-[6.8056vw]">
        <div className="w-full md:w-[48.75vw] md:ml-[25.625vw] flex flex-col gap-[12px] md:gap-[0.8333vw]">
          <MaskedWordStagger as="h1" className="text-[32px] md:text-[2.2222vw] font-bold tracking-[-0.03em] leading-none">
            Terms &amp; Conditions
          </MaskedWordStagger>

          <div className="flex flex-col gap-[16px] md:gap-[1.1111vw] pt-[24px] md:pt-[3.6111vw]">
            <MaskedWordStagger delay={STEP} className="text-[12px] md:text-[0.8333vw] font-bold tracking-[-0.03em] leading-none">
              Last updated: {LAST_UPDATED}
            </MaskedWordStagger>
            <MaskedWordStagger delay={STEP * 2} className="text-[20px] md:text-[1.8056vw] font-bold tracking-[-0.03em] leading-[1.1] md:leading-none text-pretty">
              {INTRO}
            </MaskedWordStagger>
          </div>

          <FadeUp delay={STEP * 3} className={`pt-[24px] md:pt-[2.5vw] ${BODY_WIDTH}`}>
            <Paragraphs items={OPENING} />
          </FadeUp>

          {SECTIONS.map((section, i) => (
            <FadeUp key={section.title} delay={STEP * (4 + i)} className={`pt-[24px] md:pt-[2.5vw] ${BODY_WIDTH}`}>
              <section className="flex flex-col gap-[16px] md:gap-[1.1111vw]">
                <h2 className="text-[20px] md:text-[1.6667vw] font-bold tracking-[-0.03em] leading-none">{section.title}</h2>
                <div>
                  <Paragraphs items={section.paragraphs} />
                  {section.bullets && (
                    <ul className={BODY}>
                      {section.bullets.map((bullet) => (
                        <li key={bullet} className="flex">
                          <span aria-hidden="true" className="shrink-0 w-[21px] md:w-[1.4583vw] pl-[5px] md:pl-[0.3472vw]">•</span>
                          <span className="flex-1 min-w-0">{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {section.after && (
                    <div className="pt-[17px] md:pt-[1.1667vw]">
                      <Paragraphs items={section.after} />
                    </div>
                  )}
                </div>
              </section>
            </FadeUp>
          ))}
        </div>
      </main>

      <Footer onNavigate={onNavigate} onOpenContact={onOpenContact} />
    </div>
  );
}
