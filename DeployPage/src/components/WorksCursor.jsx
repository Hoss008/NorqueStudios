import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { STAGGER_1 } from '../utils/stagger1';
import { CURSOR_EASE } from '../utils/cursorHeaviness';
import cursorCircle from '../assets/works/hovered-cursor.svg'; // Figma: "Hovered Cursor" (circle with the arrow cut out)

/* Works slider: while the mouse is anywhere over the slider area (the gaps between projects too), the real cursor is
   hidden and replaced by the arrow circle from Figma: the circle shows the inverse of whatever is under
   it, and the arrow is a hole that shows it unchanged. It trails the mouse with the same heaviness as the About
   cursors (see utils/cursorHeaviness.js). Hover-capable desktop screens only. */
const SIZE_VW = 1.2826; // 18.47px in the 1440px design
const [x1, y1, x2, y2] = STAGGER_1.ease;
const EASE_IN = STAGGER_1.ease;
const EASE_OUT = [1 - x2, 1 - y2, 1 - x1, 1 - y1]; // the same curve played backwards
const DESKTOP = '(hover: hover) and (min-width: 769px)';

export default function WorksCursor({ containerRef }) {
  const elRef = useRef(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const pointer = useRef(null);
  const insideRef = useRef(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    let raf;

    const draw = () => {
      if (elRef.current) elRef.current.style.transform = `translate3d(${current.current.x.toFixed(2)}px, ${current.current.y.toFixed(2)}px, 0)`;
    };
    const tick = () => {
      const c = current.current, t = target.current;
      c.x += (t.x - c.x) * CURSOR_EASE;
      c.y += (t.y - c.y) * CURSOR_EASE;
      draw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // Is the pointer over the slider area right now? (Also true across the gaps between projects.)
    const sync = () => {
      const p = pointer.current;
      let inside = false;
      if (p && mq.matches && containerRef.current) {
        const el = document.elementFromPoint(p.x, p.y);
        inside = !!el && containerRef.current.contains(el);
      }
      document.documentElement.classList.toggle('works-cursor-hidden', inside);
      if (inside === insideRef.current) return;
      insideRef.current = inside;
      if (inside) { current.current = { ...target.current }; draw(); } // appear right under the mouse
      setShown(inside);
    };
    const onMove = (e) => {
      pointer.current = { x: e.clientX, y: e.clientY };
      target.current = { x: e.clientX, y: e.clientY };
      sync();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', sync, { passive: true });
    // The slider moves, filters change and views swap under a still mouse, so look again now and then
    const poll = setInterval(sync, 150);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(poll);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', sync);
      document.documentElement.classList.remove('works-cursor-hidden');
    };
  }, [containerRef]);

  return createPortal(
    /* The blend sits on this outer box: it makes its own stacking context, so a blend on the image inside would
       have nothing to invert. White + "difference" = the inverse of what is underneath */
    <div ref={elRef} aria-hidden="true" className="fixed top-0 left-0 pointer-events-none mix-blend-difference" style={{ zIndex: 2147483000, willChange: 'transform' }}>
      <AnimatePresence>
        {shown && (
          <motion.img
            key="circle"
            src={cursorCircle}
            alt=""
            draggable={false}
            className="block max-w-none"
            style={{ width: `${SIZE_VW}vw`, height: `${SIZE_VW}vw`, marginLeft: `${-SIZE_VW / 2}vw`, marginTop: `${-SIZE_VW / 2}vw` }}
            initial={{ scale: 0 }}
            animate={{ scale: 1, transition: { duration: 0.35, ease: EASE_IN } }}
            exit={{ scale: 0, transition: { duration: 0.25, ease: EASE_OUT } }}
          />
        )}
      </AnimatePresence>
    </div>,
    document.body
  );
}
