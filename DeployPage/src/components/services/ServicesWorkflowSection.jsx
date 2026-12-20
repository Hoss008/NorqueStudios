import React from 'react';
import { motion } from 'framer-motion';
import { stagger2Hidden, stagger2In } from '../../utils/stagger2';
import useIsMobile from '../../utils/useIsMobile';
import './ServicesMobile.css';

const base = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

/* ========================================================================= */
/* NORQUE WORKFLOW OPTIONS CONFIGURATION ((01) to (05))                      */
/* Format:                                                                   */
/* - title: Option heading (e.g. "Start With Questions")                     */
/* - headline: First line under option (rendered BOLD, animates line 1)      */
/* - body: Array of lines (or multiline string) under headline               */
/*         Animates strictly line by line following the bold headline        */
/* You can edit these texts and line breaks directly below.                  */
/* ========================================================================= */
const WORKFLOW_STEPS = [
  {
    number: '(01)',
    title: 'Start With Questions',
    headline: 'Before we make anything, we make sense of everything.',
    body: [
      'We get to know your business, your ambitions, your audience, and',
      "the challenges you're trying to solve. This is where questions",
      'become clarity and ideas start finding direction.'
    ],
    media: `${base}images/services/workFlow/01.png`,
    bg: `${base}images/services/workFlow/01.png`
  },
  {
    number: '(02)',
    title: 'Find Your Direction',
    headline: 'Good work starts with knowing where to go.',
    body: [
      "We translate what we've learned into a clear strategy, defining",
      'the creative direction, project scope, priorities, and the',
      'foundation that will guide every decision ahead.'
    ],
    media: `${base}images/services/workFlow/02.png`,
    bg: `${base}images/services/workFlow/02.png`
  },
  {
    number: '(03)',
    title: 'Challenge the Obvious',
    headline: 'Where thinking takes its first tangible form.',
    body: [
      'Ideas turn into identities, experiences, interfaces, and visual',
      'systems. We explore, experiment, refine, and challenge the',
      'obvious until everything starts making sense.'
    ],
    media: `${base}images/services/workFlow/03.png`,
    bg: `${base}images/services/workFlow/03.png`
  },
  {
    number: '(04)',
    title: 'Make It Happen',
    headline: 'From what looks right to what works right.',
    body: [
      'We bring the approved direction to life through thoughtful',
      'development and implementation, making sure every detail',
      'performs as beautifully as it presents itself.'
    ],
    media: `${base}images/services/workFlow/04.png`,
    bg: `${base}images/services/workFlow/04.png`
  },
  {
    number: '(05)',
    title: 'Leave It Better',
    headline: "Not just finished. Ready for what's next.",
    body: [
      'We refine, test, prepare, and deliver everything with care.',
      "The result is more than a completed project; it's a foundation",
      'your business can continue building on.'
    ],
    media: `${base}images/services/workFlow/05.png`,
    bg: `${base}images/services/workFlow/05.png`
  }
];

const parseLines = (content) => {
  if (!content) return [];
  if (Array.isArray(content)) return content;
  if (typeof content === 'string') {
    if (content.includes('\n')) {
      return content.split('\n').map((l) => l.trim()).filter(Boolean);
    }
    return [content.trim()];
  }
  return [];
};

// Each row comes into view out of a blur
const ENTER_BLUR = 'blur(24px)';
const ENTER_TRANSITION = { duration: 1.2, ease: [0.315, -0.011, 0, 0.986] };

/* The page shows three of the steps, renumbered, on phones and desktop alike */
const SHOWN_STEPS = ['Find Your Direction', 'Make It Happen', 'Leave It Better'].map((title, i) => ({
  ...WORKFLOW_STEPS.find((step) => step.title === title),
  number: `(0${i + 1})`
}));

/* Phones (Figma "SERVICES - Mobile Version"): every step listed in the normal page flow, no scroll lock */
function WorkflowStack() {
  return (
    <section className="services-workflow-stack bg-black text-white">
      <h2 className="services-workflow-stack-title">NORQUE’s WORKFLOW</h2>
      {SHOWN_STEPS.map((step) => {
        const lines = [step.headline, ...parseLines(step.body)];
        const text = (line, i) => (
          <span key={line} className="block overflow-hidden">
            <motion.span className="block" variants={{ initial: stagger2Hidden, animate: stagger2In(i) }}>
              {line}
            </motion.span>
          </span>
        );
        return (
          <motion.div
            key={step.title}
            className="services-workflow-stack-step"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, amount: 0.3 }}
          >
            <h3>{step.number} {step.title}</h3>
            <img src={step.media} alt={step.title} loading="lazy" decoding="async" />
            <p className="services-workflow-stack-headline">{text(lines[0], 0)}</p>
            <p>{lines.slice(1).map((line, i) => text(line, i + 1))}</p>
          </motion.div>
        );
      })}
    </section>
  );
}

export default function ServicesWorkflowSection() {
  const isMobile = useIsMobile();
  if (isMobile) return <WorkflowStack />;

  // Sizes are the Figma frame's (1440 wide), scaled with the screen
  return (
    <section className="services-workflow-section relative w-full bg-black text-white px-[0.8333vw] pt-[8.3333vw] pb-[2.0833vw]">
      <h2 className="services-workflow-title text-[3.1944vw] font-semibold tracking-[-0.03em] leading-none text-white mb-[3.8889vw]">
        NORQUE’s WORKFLOW
      </h2>

      <div className="flex flex-col gap-[1.0417vw]">
        {SHOWN_STEPS.map((step) => (
          <motion.div
            key={step.title}
            className="services-workflow-step flex items-start h-[31.9444vw]"
            initial={{ filter: ENTER_BLUR }}
            whileInView={{ filter: 'blur(0px)' }}
            viewport={{ once: true, amount: 0.25 }}
            transition={ENTER_TRANSITION}
          >
            <span className="w-[8.2639vw] shrink-0 text-[1.5278vw] font-semibold tracking-[-0.03em] leading-[1.6667vw]">
              {step.number}
            </span>

            <div className="flex flex-col tracking-[-0.03em]">
              <h3 className="text-[1.5278vw] font-semibold leading-[1.6667vw] mb-[0.6944vw]">{step.title}</h3>
              <p className="text-[0.8333vw] font-bold leading-[0.8333vw] mb-[0.8333vw]">{step.headline}</p>
              <p className="text-[0.8333vw] font-medium leading-[0.8333vw]">
                {parseLines(step.body).map((line) => (
                  <span key={line} className="block whitespace-nowrap">{line}</span>
                ))}
              </p>
            </div>

            <img
              src={step.media}
              alt={step.title}
              loading="lazy"
              decoding="async"
              className="ml-auto w-[44.5139vw] h-[31.9444vw] object-cover rounded-[0.1389vw]"
            />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
