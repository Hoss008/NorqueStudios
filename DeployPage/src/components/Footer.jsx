import React, { useRef, useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import MainLogo from './MainLogo';
import NorqueCircleLogo from './NorqueCircleLogo';
import MaskedWordStagger from './MaskedWordStagger';
import MagnetLines from './MagnetLines';
import './Footer.css';

/* Phones: the magnet field is hidden (and not even mounted, so it costs no CPU/battery) */
const MOBILE_QUERY = '(max-width: 768px)';

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return isMobile;
}

/* Phone footer entrance: the same masked rise as the menu, top row first */
const RISE_EASE = [0.43, 0, 0, 1];
const RISE_SECONDS = 1.6;
const RISE_DELAY = 0.06; // between elements that come into view together

// Each element starts when it scrolls into view; those arriving together still follow one another
let lastArrival = 0;
let queued = 0;
function nextDelay() {
  const now = performance.now();
  queued = now - lastArrival < RISE_DELAY * 1000 ? queued + 1 : 0;
  lastArrival = now;
  return queued * RISE_DELAY;
}

// Each mask hugs its own element: text is clipped to its letters (ascender to descender), not the taller line box
const TEXT_MASK = 'inset(calc(50% - 0.6em) -2px)';

function Rise({ className = '', mask = TEXT_MASK, children }) {
  const ref = useRef(null); // the mask is what's watched: the content itself starts hidden below it
  const inView = useInView(ref, { once: true, amount: 0.5 }); // the mask itself trims the box, so not a full 1
  const [delay, setDelay] = useState(null);
  useEffect(() => {
    if (inView) setDelay(nextDelay());
  }, [inView]);

  return (
    <span ref={ref} className={`block ${className}`} style={{ clipPath: mask }}>
      <motion.span
        className="block h-full"
        initial={{ y: '100%' }}
        animate={{ y: delay === null ? '100%' : '0%' }}
        transition={{ duration: RISE_SECONDS, ease: RISE_EASE, delay: delay ?? 0 }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/* ========================================================================= */
/* MAGNET LINES CONFIGURATION VARIABLES                                      */
/* Custom controls for https://reactbits.dev/backgrounds/magnet-lines        */
/* Adjust these parameters below to change how the interactive field behaves */
/* ========================================================================= */
const MAGNET_LINES_CONFIG = {
  // Visuals & Layout
  lineColor: '#ffffff',       // Line color (hex, rgb, or css color)
  accentColor: undefined,     // Highlight accent color on cursor interaction (e.g. '#ffffff' or '#f43f5e')
  lineWidth: '0.1389vw',      // Thickness of each line in vw
  lineHeight: '1.25vw',       // Length of each line in vw
  spacing: '2.0833vw',        // Spacing distance between lines in vw (consistent count across devices)
  rows: undefined,            // Number of rows (leave undefined for auto-fill)
  columns: undefined,         // Number of columns (leave undefined for auto-fill)
  shape: 'line',              // Shape of elements: 'line' | 'arrow' | 'needle'
  baseAngle: -10,             // Resting angle of lines in degrees (e.g. -10, 0, 45)
  fade: 0.65,                 // Distance-based opacity fade (0 to 1)
  edgeFade: 0,                // Edge vignette / fade at container boundaries (0 to 1)
  rainbow: false,             // Rainbow spectral color mode (true | false)

  // Motion & Physics
  mode: 'spiral',              // Magnetic pattern: 'orbit' | 'attract' | 'spiral' | 'dipole'
  radius: '13.8889vw',        // Radius of cursor interaction zone in vw
  reach: 0,                   // Effective distance lines follow cursor (0 = entire field)
  scatter: 0,                 // Random angle scatter at rest (0 to 1)
  stretch: 0.4,               // Line elongation when moving (0 to 2)
  inertia: 0.35,              // Smoothness / swing delay (0 = instant, 1 = heavy lag)
  bounce: 0.3,                // Overshoot wobble when settling (0 = none, 1 = high bounce)
  ripple: 0.3,                // Radial outward delay from cursor (0 to 1)

  // Behaviors & Animation
  clickPulse: true,           // Send outward spin shockwave on mouse click
  intro: true,                // Staggered reveal animation when element first loads
  idle: false,                // Ambient floating motion when cursor leaves the area

  // 3D Perspective Tilt
  tiltX: 0,                   // 3D tilt around X-axis in degrees (-70 to 70)
  tiltY: 0,                   // 3D tilt around Y-axis in degrees (-70 to 70)
  maxDevicePixelRatio: 2,     // Maximum device pixel ratio for performance
};

/* ========================================================================= */
/* UNIVERSAL FOOTER COMPONENT                                                */
/* Project inquiry callout, interactive magnet lines, vector logo & links    */
/* ========================================================================= */
export default function Footer({ onNavigate, onOpenContact }) {
  const isMobile = useIsMobile();

  if (isMobile) {
    const goTo = (page) => (e) => {
      if (onNavigate) { e.preventDefault(); onNavigate(page); }
    };
    const openContact = (e) => {
      e.preventDefault();
      if (onOpenContact) onOpenContact();
    };
    const links = [
      { label: 'About', href: '/about', onClick: goTo('about') },
      { label: 'Works', href: '/projects', onClick: goTo('works') },
      { label: 'Services', href: '/services', onClick: goTo('services') },
      { label: 'Contact', href: '#contact', onClick: openContact },
      { label: 'Behance', href: 'https://www.behance.net/norquestudios/', external: true },
      { label: 'Linked In', href: 'https://www.linkedin.com/company/https-norquestudios.com-/', external: true },
      { label: 'Instagram', href: 'https://www.instagram.com/norquestudios/', external: true }
    ];

    /* Figma phone footer ("Home Page - Mobile Version") */
    return (
      <footer id="contact" className="about-footer-section w-full bg-black motion-blur-target">
        <div className="about-footer-container w-full">
          <p className="about-footer-mobile-heading"><Rise>Navigate</Rise></p>
          <nav className="about-footer-mobile-nav">
            {links.map(({ label, href, onClick, external }, i) => (
              <a
                key={label}
                href={href}
                onClick={onClick}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                <Rise>{label}</Rise>
              </a>
            ))}
          </nav>

          <Rise className="about-footer-mobile-mark" mask="inset(0)">
            <NorqueCircleLogo className="block w-full h-full" />
          </Rise>

          <div className="about-footer-mobile-legal">
            <span>
              <Rise>© 2026 NORQUESTUDIOS.</Rise>
              <Rise>ALL RIGHTS RESERVED</Rise>
            </span>
            <div>
              <a href="/terms" onClick={goTo('terms')}><Rise>TERMS AND CONDITIONS</Rise></a>
              <a href="#privacy"><Rise>PRIVACY POLICY</Rise></a>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer id="contact" className="about-footer-section w-full min-h-screen bg-black motion-blur-target flex flex-col justify-between">
      {/* Universal Container Margin: 12px (0.8333vw) */}
      <div className="about-footer-container w-full px-[0.8333vw] flex flex-col justify-between flex-1">
        {/* ─── 1. Top Callout Section ─── */}
        <div className="about-footer-callout border-t border-[#363636] pt-[1.6667vw]">
                    <div className="flex items-start justify-between">
            {/* Fixed width: the line stagger measures its lines against it */}
            <MaskedWordStagger className="w-[16vw] shrink-0 text-[2.1528vw] font-semibold tracking-[-0.03em] leading-none text-white">
              TELL US<br />
              ABOUT<br />
              YOUR IDEA!
            </MaskedWordStagger>
            <button
              type="button"
              onClick={onOpenContact}
              /* top margin: levels the button with the top of the capitals in "TELL US", not the line box */
              className="mt-[0.2626vw] h-[2.9167vw] px-[1.5278vw] rounded-full bg-white text-black text-[0.9722vw] font-semibold tracking-[-0.03em] leading-none whitespace-nowrap cursor-pointer select-none hover:opacity-80 transition-opacity"
            >
              CONTACT US
            </button>
          </div>
        </div>

        {/* ─── 2. Interactive Magnet Lines Element (Fits Red Box) ─── */}
                <div className="about-footer-magnet-lines w-full my-[1.5vw] flex-1 min-h-[22vw] overflow-hidden flex flex-col">
          <MagnetLines
            {...MAGNET_LINES_CONFIG}
            className="w-full flex-1"
          />
        </div>

        {/* ─── 3. Bottom Giant Brand Mark & Legal Directory ─── */}
        <div className="w-full">
          {/* Full-Width Brand Vector */}
          <div className="about-footer-logo-wrap w-full mb-[0.6944vw]">
            <MainLogo className="w-full h-auto text-white" />
          </div>

          {/* Directory Bar & Copyright Notice */}
          <div className="about-footer-directory pt-[0.6944vw] pb-[1.6667vw] flex flex-col md:flex-row justify-between items-start md:items-center gap-y-4">
            {/* Primary Navigation & Social Directory */}
            <div className="about-footer-nav flex flex-wrap items-center gap-x-[0.9722vw] text-[0.6944vw] font-semibold tracking-normal text-white">
              <a 
                href="/about" 
                onClick={(e) => { if (onNavigate) { e.preventDefault(); onNavigate('about'); } }} 
                className="hover:opacity-60 transition-opacity"
              >
                ABOUT
              </a>
              <a 
                href="/projects" 
                onClick={(e) => { if (onNavigate) { e.preventDefault(); onNavigate('works'); } }} 
                className="hover:opacity-60 transition-opacity"
              >
                WORKS
              </a>
              <a 
                href="/services" 
                onClick={(e) => { if (onNavigate) { e.preventDefault(); onNavigate('services'); } }} 
                className="hover:opacity-60 transition-opacity"
              >
                SERVICES
              </a>
              <a 
                href="#contact" 
                onClick={(e) => { 
                  e.preventDefault(); 
                  if (onOpenContact) {
                    onOpenContact();
                  } else {
                    const el = document.getElementById('contact'); 
                    if (el) el.scrollIntoView({ behavior: 'smooth' }); 
                  }
                }} 
                className="hover:opacity-60 transition-opacity"
              >
                CONTACT
              </a>
              <a 
                href="https://www.behance.net/norquestudios/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:opacity-60 transition-opacity"
              >
                BEHANCE
              </a>
              <a 
                href="https://www.linkedin.com/company/https-norquestudios.com-/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:opacity-60 transition-opacity"
              >
                LINKEDIN
              </a>
              <a 
                href="https://www.instagram.com/norquestudios/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:opacity-60 transition-opacity"
              >
                INSTAGRAM
              </a>
              <a 
                href="/terms" 
                onClick={(e) => { if (onNavigate) { e.preventDefault(); onNavigate('terms'); } }} 
                className="about-footer-legal-link text-[#797979] hover:text-white transition-colors">
                • TERMS &amp; CONDITIONS
              </a>
              <a href="#privacy" className="about-footer-legal-link text-[#797979] hover:text-white transition-colors">
                • PRIVACY POLICY
              </a>
            </div>

            {/* Copyright */}
            <div className="text-right">
              <span
                className="about-footer-copyright text-[0.6944vw] font-semibold tracking-[-0.03em] text-white select-none cursor-default"
              >
                © 2026 NORQUESTUDIOS. ALL RIGHTS RESERVED.
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
