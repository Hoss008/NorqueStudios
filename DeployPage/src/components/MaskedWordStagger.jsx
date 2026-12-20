import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { STAGGER_2, stagger2Hidden, stagger2Out } from '../utils/stagger2';

/* ========================================================================= */
/* UNIVERSAL MASKED LINE STAGGER COMPONENT                                   */
/* Automatically detects line breaks across text, paragraphs & inline links  */
/* Staggers line-by-line in sequential order across all paragraphs           */
/* Preserves inter-paragraph spacing (e.g. space-y-[1.5278vw])                */
/* Animates with "stagger 2" (utils/stagger2.js) unless props override it    */
/* ========================================================================= */

const lineVariants = {
  hidden: (custom = {}) => ({
    ...stagger2Hidden,
    ...(custom.from ? { y: custom.from } : null),
    opacity: custom.fade ? 0 : 1,
  }),
  visible: (custom = {}) => ({
    y: '0%',
    opacity: 1,
    transition: {
      duration: custom.duration ?? STAGGER_2.duration,
      ease: custom.ease ?? STAGGER_2.ease,
      delay: (custom.delay ?? 0) + (custom.index ?? 0) * (custom.stagger ?? STAGGER_2.lineDelay),
    },
  }),
  // plays when the block is removed inside an <AnimatePresence>
  exit: (custom = {}) => (custom.out ?? stagger2Out)(custom.index ?? 0),
};

function tokenizeNode(node) {
  const tokens = [];

  function walk(child) {
    if (child == null || child === false) return;

    if (typeof child === 'string' || typeof child === 'number') {
      const str = String(child);
      const parts = str.split(/(\s+)/);
      parts.forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          tokens.push({ type: 'space', value: ' ' });
        } else {
          tokens.push({ type: 'word', value: part });
        }
      });
    } else if (React.isValidElement(child)) {
      if (child.type === 'br') {
        tokens.push({ type: 'br', value: child });
      } else {
        tokens.push({ type: 'element', value: child });
      }
    } else if (Array.isArray(child)) {
      child.forEach(walk);
    }
  }

  walk(node);
  return tokens;
}

export default function MaskedWordStagger({
  children,
  className = '',
  delay = 0,
  stagger = STAGGER_2.lineDelay,
  duration,
  ease,
  amount = 0.05,
  fade = false, // true = also fade in
  from, // how far below its mask a line starts, if the default is not enough
  out, // exit state per line, if not stagger 2's
  as: Component = 'div',
}) {
  const containerRef = useRef(null);
  const [lineLayout, setLineLayout] = useState(null);
  // Held as state (not whileInView) so lines added after the reveal (font load, resize) show up too
  const inView = useInView(containerRef, { once: true, amount });

  // Normalize children into array of paragraphs
  const rawChildren = React.Children.toArray(children);
  const hasBlockParagraphs = rawChildren.some(
    (c) => React.isValidElement(c) && (c.type === 'p' || c.type === 'div')
  );

  // Extract spacing class (e.g. space-y-[1.5278vw]) or default for block paragraphs
  const spaceMatch = className.match(/(?:[a-z0-9-]+:)*space-y-\S+/g);
  const spaceClass = spaceMatch
    ? spaceMatch.join(' ')
    : hasBlockParagraphs
    ? 'space-y-[1.5278vw]'
    : '';

  // Clean container className so space-y is applied directly to the paragraphs wrapper
  const containerClassName = spaceMatch
    ? spaceMatch.reduce((rest, cls) => rest.replace(cls, ''), className).trim()
    : className;

  const paragraphs = hasBlockParagraphs
    ? rawChildren
        .filter((c) => React.isValidElement(c))
        .map((c) => ({
          key: c.key,
          className: c.props.className || '',
          tokens: tokenizeNode(c.props.children),
        }))
    : [
        {
          key: 'p-0',
          className: '',
          tokens: tokenizeNode(children),
        },
      ];

  const measureLines = () => {
    if (!containerRef.current) return;

    const paragraphEls = containerRef.current.querySelectorAll('[data-p-idx]');
    if (!paragraphEls || paragraphEls.length === 0) return;

    let globalLineCount = 0;
    const computedParagraphs = [];

    paragraphEls.forEach((pEl, pIdx) => {
      const paragraphData = paragraphs[pIdx];
      if (!paragraphData) return;

      const tokenEls = Array.from(pEl.querySelectorAll('[data-t-idx], [data-t-br]'));
      const lines = [];
      let currentLine = [];
      let currentLineTop = null;
      let lastBreakWasBr = false;

      tokenEls.forEach((el) => {
        if (el.hasAttribute('data-t-br')) {
          if (currentLine.length > 0) {
            lines.push(currentLine);
            currentLine = [];
            currentLineTop = null;
            lastBreakWasBr = true;
          }
          return;
        }

        const tIdx = parseInt(el.getAttribute('data-t-idx'), 10);
        const top = Math.round(el.getBoundingClientRect().top);

        if (currentLineTop === null || Math.abs(top - currentLineTop) > 4) {
          if (currentLine.length > 0) {
            lines.push(currentLine);
            lastBreakWasBr = false;
          }
          currentLine = [tIdx];
          currentLineTop = top;
        } else {
          currentLine.push(tIdx);
        }
      });

      if (currentLine.length > 0) {
        lines.push(currentLine);
      }

      // No word alone on a paragraph's last line: bring the word before it down too (not across a written <br />,
      // and only if that leaves at least two words above)
      const lastLine = lines[lines.length - 1];
      const lineAbove = lines[lines.length - 2];
      if (!lastBreakWasBr && lastLine?.length === 1 && lineAbove?.length > 2) {
        lastLine.unshift(lineAbove.pop());
      }

      // Convert index arrays to token slice ranges
      const resolvedLines = lines.map((tokenIdxList) => {
        const start = tokenIdxList[0];
        const end = tokenIdxList[tokenIdxList.length - 1];
        const lineTokens = paragraphData.tokens.slice(start, end + 1);
        const lineGlobalIndex = globalLineCount++;
        return {
          globalIndex: lineGlobalIndex,
          tokens: lineTokens,
        };
      });

      computedParagraphs.push({
        key: paragraphData.key,
        className: paragraphData.className,
        lines: resolvedLines,
      });
    });

    setLineLayout(computedParagraphs);
  };

  useLayoutEffect(() => {
    measureLines();
    if (document.fonts) {
      document.fonts.ready.then(() => {
        measureLines();
      });
    }
  }, [children]);

  useEffect(() => {
    if (!containerRef.current) return;

    let lastWidth = containerRef.current.clientWidth;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = entry.contentRect.width;
        if (Math.abs(width - lastWidth) > 2) {
          lastWidth = width;
          measureLines();
        }
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, [paragraphs]);

  return (
    <Component className={`relative ${containerClassName}`}>
      <motion.div
        ref={containerRef}
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        exit="exit"
        className="w-full relative"
      >
        {/* Permanent hidden measurement DOM rendered with exact text metrics & spacing */}
        <div
          className={`opacity-0 pointer-events-none select-none absolute top-0 left-0 w-full ${spaceClass}`}
          aria-hidden="true"
        >
          {paragraphs.map((p, pIdx) => (
            <div key={p.key || pIdx} data-p-idx={pIdx} className={p.className}>
              {p.tokens.map((token, tIdx) => {
                if (token.type === 'space') {
                  return ' ';
                }
                if (token.type === 'br') {
                  return <br key={tIdx} data-t-br="true" />;
                }
                return (
                  // words may not break at a hyphen: a split word would be counted on its first line, making that line too wide
                  <span key={tIdx} data-t-idx={tIdx} className={token.type === 'word' ? 'inline whitespace-nowrap' : 'inline'}>
                    {token.value}
                  </span>
                );
              })}
            </div>
          ))}
        </div>

        {/* Active Line-by-Line Stagger DOM with inter-paragraph spacing */}
        {lineLayout && (
          <div className={spaceClass}>
            {lineLayout.map((p, pIdx) => (
              <div key={p.key || pIdx} className={p.className}>
                {p.lines.map((line) => (
                  <div
                    key={line.globalIndex}
                    className="overflow-hidden pb-[0.08em] -mb-[0.08em] block"
                  >
                    <motion.div
                      variants={lineVariants}
                      custom={{ index: line.globalIndex, delay, stagger, duration, ease, fade, from, out }}
                      className="block whitespace-nowrap"
                    >
                      {line.tokens.map((token, i) => {
                        if (token.type === 'space') {
                          return ' ';
                        }
                        if (token.type === 'br') {
                          return null;
                        }
                        return (
                          <React.Fragment key={i}>
                            {token.value}
                          </React.Fragment>
                        );
                      })}
                    </motion.div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </Component>
  );
}

export { MaskedWordStagger as MaskedLineStagger };
