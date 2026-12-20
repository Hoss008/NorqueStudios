import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CompactLogo from './CompactLogo';

/* ========================================================================= */
/* PHONE NAVBAR + MENU (Figma "NEW MENU")                                    */
/* - At the top the bar belongs to the page and scrolls away with it         */
/* - Past the hero only MENU returns, on a small scroll up                   */
/* - The menu is a black layer wiping down; links rise once it has finished  */
/* ========================================================================= */
const EASE = [0.43, 0, 0, 1];
const LAYER_SECONDS = 0.8;
const LINK_SECONDS = 1.6;
// Mask bottom sits on the baseline, so a link stops the moment it is fully visible
const LINK_MASK = 'inset(0 -2px 5.5px 0)';
const LINK_START = 0.55; // the layer already looks full here, so no visible wait
const LINK_DELAY = 0.04; // between links, bottom one first
const META_START = LINK_START - 0.2; // clock and footer text set off just ahead of the links

const LINKS = [
  { label: 'Home', href: '/', page: 'home' },
  { label: 'About', href: '/about', page: 'about' },
  { label: 'Works', href: '/projects', page: 'works' },
  { label: 'Services', href: '/services', page: 'services' },
  { label: 'Contact', href: '#contact', page: 'contact' },
  // second group, set apart by a wider space; its "g" hangs below the baseline, so that mask reaches lower
  { label: 'Instagram', href: 'https://www.instagram.com/norquestudios/', external: true, gapBefore: true, mask: 'inset(0 -2px -4px 0)' },
  { label: 'Behance', href: 'https://www.behance.net/norquestudios/', external: true },
];

const toggleClass =
  'text-[14px] font-semibold tracking-[-0.03em] leading-[10px] text-white uppercase pl-3 py-3 -my-3 select-none cursor-pointer';

/* One small line of the menu (clock, footer text) rising out of its own mask, same curve as the links.
   `row` counts from the bottom. 20px down is wholly below the mask, so nothing shows before it moves */
function Rise({ row = 0, children }) {
  return (
    <span className="block" style={{ clipPath: 'inset(-2px -2px)' }}>
      <motion.span
        className="block"
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        transition={{ duration: LINK_SECONDS, ease: EASE, delay: META_START + row * LINK_DELAY }}
      >
        {children}
      </motion.span>
    </span>
  );
}

function Bar({ time, onLogo, buttonLabel, onButton }) {
  return (
    <div className="flex items-start justify-between px-[10px] pt-[11px]">
      <div className="flex flex-col items-start">
        <a href="/" onClick={onLogo} className="inline-flex select-none" aria-label="Norque Studios Home">
          <CompactLogo className="w-[145px] h-[15.5px] text-white" />
        </a>
        {time && (
          <span className="text-[10px] font-semibold tracking-[-0.03em] leading-[7px] text-white uppercase mt-[10px] tabular-nums select-none">
            <Rise row={2}>{time.replace('GMT+2', 'GMT')}</Rise>
          </span>
        )}
      </div>
      <button type="button" onClick={onButton} className={toggleClass}>
        {buttonLabel}
      </button>
    </div>
  );
}

export default function MobileNav({ time, activePage, onNavigate, onOpenContact, isPageTransitioning }) {
  const [isOpen, setIsOpen] = useState(false);
  const [showMenuButton, setShowMenuButton] = useState(false);
  const lastY = useRef(0);
  const travelled = useRef(0);

  useEffect(() => {
    const heroHeight = () => document.querySelector('.hero-section')?.offsetHeight || window.innerHeight;
    lastY.current = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      const diff = y - lastY.current;
      lastY.current = y;
      if (!diff) return;
      // Distance moved in the current direction
      travelled.current = Math.sign(diff) === Math.sign(travelled.current) ? travelled.current + diff : diff;

      if (y <= heroHeight()) setShowMenuButton(false);
      else if (travelled.current < -6) setShowMenuButton(true);
      else if (travelled.current > 6) setShowMenuButton(false);
    };
    // Scroll-locked sections (Services workflow) ask for the navbar themselves
    const onRequest = (e) => setShowMenuButton(!!e.detail?.visible && window.scrollY > heroHeight());

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('norque:nav-visibility', onRequest);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('norque:nav-visibility', onRequest);
    };
  }, []);

  // Hold the page still while the menu is open
  useEffect(() => {
    if (!isOpen) return undefined;
    window.lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
      window.lenis?.start();
    };
  }, [isOpen]);

  const go = (link) => (e) => {
    if (link.external) {
      setIsOpen(false);
      return;
    }
    e.preventDefault();
    setIsOpen(false);
    if (link.page === 'contact') onOpenContact?.();
    else if (link.page !== activePage) onNavigate?.(link.page);
  };

  return (
    <div className="font-beausite">
      {/* Top of the page: not sticky */}
      <motion.header
        className="absolute top-0 left-0 right-0 z-20"
        initial={{ opacity: 0 }}
        animate={{ opacity: isPageTransitioning ? 0 : 1 }}
        transition={{ duration: 0.5 }}
      >
        <Bar onLogo={go({ page: 'home' })} buttonLabel="Menu" onButton={() => setIsOpen(true)} />
      </motion.header>

      {/* Past the hero: MENU alone */}
      <motion.div
        className="fixed top-0 right-0 z-40 flex items-start px-[10px] pt-[11px] mix-blend-difference"
        initial={false}
        animate={{ opacity: showMenuButton && !isPageTransitioning ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        style={{ pointerEvents: showMenuButton ? 'auto' : 'none', visibility: showMenuButton ? 'visible' : 'hidden' }}
      >
        <button type="button" onClick={() => setIsOpen(true)} className={toggleClass}>
          Menu
        </button>
      </motion.div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="menu"
            className="fixed inset-0 z-50 bg-black flex flex-col touch-none select-none"
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: LAYER_SECONDS, ease: EASE }}
          >
            {/* Same position as the bar at the top, so NRQ — STDS never moves */}
            <Bar time={time} onLogo={go({ page: 'home' })} buttonLabel="Close" onButton={() => setIsOpen(false)} />

            <nav className="absolute left-0 bottom-[184px] flex flex-col items-start gap-[7px] px-[10px]">
              {LINKS.map((link, i) => (
                <div key={link.label} className={link.gapBefore ? 'mt-[23px]' : ''} style={{ clipPath: link.mask || LINK_MASK }}>
                  <motion.a
                    href={link.href}
                    onClick={go(link)}
                    {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="block text-[38px] leading-[38px] font-semibold tracking-[-0.03em] text-white"
                    initial={{ y: '100%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: LINK_SECONDS, ease: EASE, delay: LINK_START + (LINKS.length - 1 - i) * LINK_DELAY }}
                  >
                    {link.label}
                  </motion.a>
                </div>
              ))}
            </nav>

            <div className="mt-auto flex items-end justify-between px-[10px] pb-[20px] text-[12px] leading-[14px] font-semibold tracking-[-0.03em] text-white">
              <span>
                <Rise row={1}>© 2026 NORQUESTUDIOS.</Rise>
                <Rise>ALL RIGHTS RESERVED</Rise>
              </span>
              <div className="flex flex-col items-end gap-[7px]">
                <a href="/terms" onClick={go({ page: 'terms' })}><Rise row={1}>TERMS AND CONDITIONS</Rise></a>
                <a href="#privacy"><Rise>PRIVACY POLICY</Rise></a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
