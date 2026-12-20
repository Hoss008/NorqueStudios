import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';
import Lenis from 'lenis';
import { motion, AnimatePresence } from 'framer-motion';
import { preloadPage } from './utils/mediaPreloader';
import { PROJECT_HERO_HEIGHT_VH, PHONE_COVER_RATIO, PHONE_PEEK_SCALE } from './components/projects/projectSequence';
import HomePage from './components/HomePage';
const AboutPage = React.lazy(() => import('./components/AboutPage'));
const TermsPage = React.lazy(() => import('./components/TermsPage'));
const ServicesPage = React.lazy(() => import('./components/ServicesPage'));
const WorksPage = React.lazy(() => import('./components/WorksPage'));
const MmsProjectPage = React.lazy(() => import('./components/projects/MmsProjectPage'));
const AxisProjectPage = React.lazy(() => import('./components/projects/AxisProjectPage'));
const StephensonProjectPage = React.lazy(() => import('./components/projects/StephensonProjectPage'));
const FusionFormProjectPage = React.lazy(() => import('./components/projects/FusionFormProjectPage'));
const SareeProjectPage = React.lazy(() => import('./components/projects/SareeProjectPage'));
const NourvProjectPage = React.lazy(() => import('./components/projects/NourvProjectPage'));
import SplashScreen from './components/SplashScreen';
import Navbar from './components/Navbar';
import PhoneNotice from './components/PhoneNotice';
import ContactTab from './components/ContactTab';

let globalIntroHasPlayed = false;

// Helper to detect if device or viewport is a mobile phone
function checkIsPhone() {
  if (typeof window === 'undefined') return false;
  const isMobileUA = /Android.*Mobile|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  const isSmallScreen = window.innerWidth < 768;
  return isMobileUA || isSmallScreen;
}

// Helper to determine logical page identifier from URL pathname
function getLogicalPage(pathname) {
  const p = (pathname || '').replace(/\/+$/, '').toLowerCase();
  if (!p || p === '') return 'home';
  if (p === '/about') return 'about';
  if (p === '/terms') return 'terms';
  if (p === '/services') return 'services';
  if (p === '/projects' || p === '/works') return 'works';
  if (p === '/projects/mms' || p === '/project-mms') return 'project-mms';
  if (p === '/projects/axis' || p === '/project-axis') return 'project-axis';
  if (p === '/projects/stephenson' || p === '/project-stephenson') return 'project-stephenson';
  if (p === '/projects/fusion-form' || p === '/project-fusion-form' || p === '/projects/fusion') return 'project-fusion-form';
  if (p === '/projects/saree' || p === '/project-saree') return 'project-saree';
  if (p === '/projects/nourv' || p === '/project-nourv') return 'project-nourv';
  return 'home';
}

// Tab titles: the page name first, so it stays visible in a narrow tab
const SITE_TITLE = 'NRQ — STDS';
const pageTitle = (name) => `${name} - ${SITE_TITLE}`;
const PAGE_TITLES = {
  home: SITE_TITLE,
  about: pageTitle('About'),
  terms: pageTitle('Terms & Conditions'),
  works: pageTitle('Works'),
  services: pageTitle('Services'),
  'project-mms': pageTitle('MMS Architects™'),
  'project-axis': pageTitle('AXIS® RE'),
  'project-stephenson': pageTitle('Stephenson®'),
  'project-fusion-form': pageTitle('Fusion Form®'),
  'project-saree': pageTitle('SARE’E'),
  'project-nourv': pageTitle('NOURV'),
};

/* ========================================================================= */
/* ROOT APPLICATION COMPONENT                                                */
/* ========================================================================= */
/* Project-to-project glide (scrolling past the bottom of a project): the next project's cover rises to the top while the
   current page rides up with it. Tune the speed here. */
const PROJECT_DOCK_MS = 1150;                      // longer = heavier
const PROJECT_DOCK_EASE = [0.7, 0, 0.2, 1];        // starts slowly (weight to get moving), then a long, soft settle
const PROJECT_DOCK_EASING = `cubic-bezier(${PROJECT_DOCK_EASE.join(', ')})`; // the same curve, for the page's own animation

// Swallows the wheel input (the user's scroll momentum) that is still arriving after a project switch, until the wheel has
// been quiet for a moment, so the new project opens at the top instead of being carried down by the old scroll.
function swallowResidualWheel({ quietMs = 180, maxMs = 4000 } = {}) {
  const started = performance.now();
  let last = started;
  const onWheel = (event) => {
    last = performance.now();
    event.preventDefault();
    event.stopPropagation();
  };
  window.addEventListener('wheel', onWheel, { capture: true, passive: false });
  return new Promise((resolve) => {
    const check = () => {
      const now = performance.now();
      if (now - last >= quietMs || now - started >= maxMs) {
        window.removeEventListener('wheel', onWheel, { capture: true });
        resolve();
      } else {
        setTimeout(check, 40);
      }
    };
    check();
  });
}

/* Sits beside the routes inside Suspense, so it only reports once the new page has really replaced the old one (a
   page's code can arrive a moment after the route changes, with the old page still on screen) */
function ShownPage({ page, shownRef }) {
  useEffect(() => {
    shownRef.current = page;
  }, [page, shownRef]);
  return null;
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const [displayedLocation, setDisplayedLocation] = useState(location);
  const displayedLocationRef = useRef(displayedLocation);
  displayedLocationRef.current = displayedLocation;
  const latestLocationRef = useRef(location);
  latestLocationRef.current = location;

  const currentPage = getLogicalPage(displayedLocation.pathname);
  const shownPageRef = useRef(currentPage); // the page actually on screen (see ShownPage)

  useEffect(() => {
    document.title = PAGE_TITLES[currentPage] || SITE_TITLE;
  }, [currentPage]);

  // If visitor directly hits an inner page (e.g. /projects or /services), skip splash intro
  const isDirectNonHome = typeof window !== 'undefined' && location.pathname !== '/' && location.pathname !== '';
  const [hasIntroPlayed, setHasIntroPlayed] = useState(() => globalIntroHasPlayed || isDirectNonHome);
  const [isIntroStarted, setIsIntroStarted] = useState(() => globalIntroHasPlayed || isDirectNonHome);
  const [isBoxRevealComplete, setIsBoxRevealComplete] = useState(false);
  const [isSplashComplete, setIsSplashComplete] = useState(() => globalIntroHasPlayed || isDirectNonHome);

  /* ─── State Management ─── */
  const [pendingSection, setPendingSection] = useState(null);
  const [isPageTransitioning, setIsPageTransitioning] = useState(false);
  const [transitionStage, setTransitionStage] = useState('idle'); // 'idle' | 'dimming' | 'black' | 'revealing'
  const transitionStageRef = useRef('idle');
  const [projectDock, setProjectDock] = useState(null);
  const dockGlideStartedRef = useRef(false);
  const dockBoxRef = useRef(null);
  const dockImgRef = useRef(null);

  // The whole current page rides up with the cover, as one continuous scroll (the cover rises to the top while everything
  // above it leaves through the top). Started from here so it begins in the very frame the gliding cover appears, with the
  // same duration and curve, which keeps the two locked together.
  useEffect(() => {
    if (!projectDock) { dockGlideStartedRef.current = false; return; }
    if (dockGlideStartedRef.current || projectDock.stage !== 'docking') return;
    dockGlideStartedRef.current = true;
    const timing = { duration: PROJECT_DOCK_MS, easing: PROJECT_DOCK_EASING, fill: 'forwards' };
    const { from, to, startScale, startOpacity, targetScale } = projectDock;
    // Everything below is created in the same moment, so the page, the cover and its image share one clock
    if (projectDock.phone) {
      // Phone: only transform and clip-path move (no layout work each frame). The box is already the finished cover's
      // size; it rides up while its clip opens, and the picture stays centred in whatever is showing
      const hidden = to.height - from.height;
      dockBoxRef.current?.animate(
        [
          { transform: `translate3d(0, ${from.top}px, 0)`, clipPath: `inset(0px 0px ${hidden}px 0px)` },
          { transform: 'translate3d(0, 0px, 0)', clipPath: 'inset(0px 0px 0px 0px)' }
        ],
        timing
      );
      dockImgRef.current?.animate(
        [{ transform: `translate3d(0, ${-hidden / 2}px, 0) scale(${startScale})` }, { transform: 'translate3d(0, 0px, 0) scale(1)' }],
        timing
      );
    }
    if (!projectDock.phone && dockBoxRef.current) {
      dockBoxRef.current.animate(
        [
          { top: `${from.top}px`, left: `${from.left}px`, width: `${from.width}px`, height: `${from.height}px` },
          { top: `${to.top}px`, left: `${to.left}px`, width: `${to.width}px`, height: `${to.height}px` }
        ],
        timing
      );
    }
    if (!projectDock.phone && dockImgRef.current) {
      dockImgRef.current.animate(
        [{ transform: `scale(${startScale})`, opacity: startOpacity }, { transform: `scale(${targetScale})`, opacity: 1 }],
        timing
      );
    }
    const oldPage = document.querySelector('.project-page-root');
    if (oldPage) {
      const lift = -new DOMMatrix(getComputedStyle(oldPage).transform).m42; // the rubber-band lift already applied
      oldPage.style.willChange = 'transform';
      oldPage.animate(
        [
          { transform: `translate3d(0, ${-lift}px, 0)` },
          { transform: `translate3d(0, ${-(lift + from.top)}px, 0)` }
        ],
        timing
      );
    }
  }, [projectDock]);
  const isTransitioningRef = useRef(false);
  const [isNavScrollVisible, setIsNavScrollVisible] = useState(true);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const lenisRef = useRef(null);

  const handleOpenContact = () => {
    setIsContactOpen(true);
  };

  const handleCloseContact = () => {
    setIsContactOpen(false);
  };

  /* ─── Resume page smooth-scroll when the page changes or the splash finishes ─── */
  useEffect(() => {
    if (lenisRef.current && (currentPage !== 'works' || isPhone) && isSplashComplete) {
      lenisRef.current.start();
    }
  }, [currentPage, isSplashComplete]);

  /* ─── Hash Listener: #contact ─── */
  useEffect(() => {
    const handleHash = () => {
      if (typeof window === 'undefined') return;
      if (window.location.hash === '#contact') {
        history.replaceState(null, '', window.location.pathname + window.location.search);
        setIsContactOpen(true);
      }
    };

    window.addEventListener('hashchange', handleHash);
    handleHash();

    return () => {
      window.removeEventListener('hashchange', handleHash);
    };
  }, []);

  /* ─── Scroll Locking when Contact Tab is Open ─── */
  useEffect(() => {
    if (isContactOpen) {
      if (lenisRef.current) lenisRef.current.stop();
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      if (currentPage !== 'works' || isPhone) {
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
        if (lenisRef.current && isSplashComplete) {
          lenisRef.current.start();
        }
      }
    }
  }, [isContactOpen, currentPage, isSplashComplete]);

  /* ─── Idle Route Preloading: Download secondary routes after initial load ─── */
  useEffect(() => {
    const preload = () => {
      import('./components/AboutPage');
      import('./components/ServicesPage');
      import('./components/WorksPage');
      import('./components/projects/MmsProjectPage');
      import('./components/projects/AxisProjectPage');
      import('./components/projects/StephensonProjectPage');
      import('./components/projects/FusionFormProjectPage');
      import('./components/projects/SareeProjectPage');
      import('./components/projects/NourvProjectPage');
    };
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(preload);
    } else {
      setTimeout(preload, 2500);
    }
  }, []);

  /* ─── Intro Animation Synchronization ─── */
  useEffect(() => {
    if (globalIntroHasPlayed || isDirectNonHome) {
      setIsIntroStarted(true);
      return;
    }
    const timer = setTimeout(() => {
      setIsIntroStarted(true);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  const handleIntroComplete = () => {
    globalIntroHasPlayed = true;
    setHasIntroPlayed(true);
  };

  const handleSplashComplete = () => {
    globalIntroHasPlayed = true;
    setIsSplashComplete(true);
  };

  /* ─── Disable scrolling until splash screen finishes on home page ─── */
  useEffect(() => {
    if (isSplashComplete) {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      if (!globalIntroHasPlayed) {
        window.scrollTo(0, 0);
        if (lenisRef.current && (currentPage !== 'works' || isPhone)) {
          lenisRef.current.scrollTo(0, { immediate: true });
          lenisRef.current.start();
        }
      }
      return;
    }

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    window.scrollTo(0, 0);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
      lenisRef.current.stop();
    }

    const preventScroll = (e) => {
      e.preventDefault();
    };

    const preventScrollKeys = (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.code)) {
        e.preventDefault();
      }
    };

    window.addEventListener('wheel', preventScroll, { passive: false });
    window.addEventListener('touchmove', preventScroll, { passive: false });
    window.addEventListener('keydown', preventScrollKeys, { passive: false });

    const fallbackTimer = setTimeout(() => {
      setIsSplashComplete(true);
    }, 3200);

    return () => {
      window.removeEventListener('wheel', preventScroll);
      window.removeEventListener('touchmove', preventScroll);
      window.removeEventListener('keydown', preventScrollKeys);
      clearTimeout(fallbackTimer);
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [isSplashComplete]);

  const waitForPage = (page, maxMs = 4000) =>
    new Promise((resolve) => {
      const started = performance.now();
      const check = () => {
        if (shownPageRef.current === page || performance.now() - started >= maxMs) resolve();
        else requestAnimationFrame(check);
      };
      check();
    });

  const runCurtainTransition = async (targetLogical, swapRouteFn) => {
    // 1. FREEZE CURRENT SCROLL: The current page stays in its exact scroll position
    if (lenisRef.current) {
      lenisRef.current.stop();
    }
    setIsPageTransitioning(true);

    // 2. DIM TO BLACK: Screen fades to solid black over current frozen view
    transitionStageRef.current = 'dimming';
    setTransitionStage('dimming');
    await new Promise((resolve) => setTimeout(resolve, 360));
    transitionStageRef.current = 'black';
    setTransitionStage('black');

    // 3. PRELOAD ALL MEDIA & CHUNK: Screen stays dimmed/black while next page loads
    await preloadPage(targetLogical);

    // 4. NOW LOAD THE NEXT PAGE: Update route & reset scroll behind black curtain
    if (getLogicalPage(displayedLocationRef.current.pathname) === 'home') {
      setIsBoxRevealComplete(false);
    }
    await swapRouteFn();
    await waitForPage(targetLogical); // stay black until the old page is gone

    // Reset scroll to 0 (or pending target) while screen is 100% black
    window.scrollTo(0, 0);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    }

    // Brief frame wait so React mounts the new component DOM and paints initial frame
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

    // 5. REVEAL: Screen fades in from black
    setIsNavScrollVisible(true);
    transitionStageRef.current = 'revealing';
    setTransitionStage('revealing');
    await new Promise((resolve) => setTimeout(resolve, 430));

    // 6. FINISHED: Clean up state & resume Lenis
    transitionStageRef.current = 'idle';
    setTransitionStage('idle');
    setIsPageTransitioning(false);
    isTransitioningRef.current = false;

    if (lenisRef.current) {
      lenisRef.current.resize();
      if ((targetLogical !== 'works' || checkIsPhone()) && isSplashComplete) {
        lenisRef.current.start();
      }
    }
  };

  /* ======================================================================= */
  /* 3. NAVIGATION & SMOOTH SCROLL (LENIS)                                   */
  /* ======================================================================= */
  const handleNavigate = async (targetPage, sectionId = null, options = {}) => {
    const pageToPath = {
      home: '/',
      about: '/about',
      terms: '/terms',
      services: '/services',
      works: '/projects',
      projects: '/projects',
      'project-mms': '/projects/mms',
      'project-axis': '/projects/axis',
      'project-stephenson': '/projects/stephenson',
      'project-fusion-form': '/projects/fusion-form',
      'project-saree': '/projects/saree',
      'project-nourv': '/projects/nourv'
    };

    const targetPath = pageToPath[targetPage] || (targetPage.startsWith('/') ? targetPage : `/${targetPage}`);

    const isCurrent = 
      targetPath === location.pathname || 
      (targetPath === '/services' && location.pathname === '/services') ||
      (targetPath === '/projects' && location.pathname === '/works') ||
      (targetPath === '/projects/mms' && location.pathname === '/project-mms') ||
      (targetPath === '/projects/axis' && location.pathname === '/project-axis') ||
      (targetPath === '/projects/stephenson' && location.pathname === '/project-stephenson') ||
      (targetPath === '/projects/fusion-form' && (location.pathname === '/project-fusion-form' || location.pathname === '/projects/fusion')) ||
      (targetPath === '/projects/saree' && location.pathname === '/project-saree') ||
      (targetPath === '/projects/nourv' && location.pathname === '/project-nourv');

    if (isCurrent) {
      if (sectionId) {
        const el = document.getElementById(sectionId);
        if (el) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(el, { duration: 1.2 });
          } else {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }
      } else {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { duration: 1 });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
      return;
    }

    // Guard against multi-clicks while transition is active
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;

    // Seamless project-to-project peek dock transition (no black dim/undim curtain)
    if (options?.coverRect && options?.nextMeta) {
      const { coverRect, nextMeta } = options;
      const targetLogical = getLogicalPage(targetPath);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw <= 768;
      // Exactly the height of the next project's own cover (h-[64.6vh] with a 320px minimum), so the box ends on it with no jump
      // (phones: the cover keeps the portrait picture's own shape and is not zoomed)
      const phoneWidth = document.documentElement.clientWidth;
      const targetHeight = isMobile ? phoneWidth * PHONE_COVER_RATIO : Math.max(320, vh * (PROJECT_HERO_HEIGHT_VH / 100));
      // The image settles from the zoom the project's intro starts at down to its hero zoom, as the box grows into the cover
      const targetScale = isMobile ? 1 : nextMeta.heroScale || nextMeta.coverScale || 1;
      const startScale = isMobile ? PHONE_PEEK_SCALE : nextMeta.introScale || targetScale;
      const startOpacity = 1;

      if (lenisRef.current) {
        lenisRef.current.stop();
      }
      const residualWheelDone = swallowResidualWheel();
      // Phone: a finger still on the screen (or its momentum) must not scroll the page during the glide
      const holdTouch = (event) => event.preventDefault();
      if (isMobile) {
        window.addEventListener('touchmove', holdTouch, { passive: false, capture: true });
        document.documentElement.style.overflow = 'hidden';
      }
      setIsPageTransitioning(true);
      document.body.style.backgroundColor = nextMeta.bg;
      document.documentElement.style.backgroundColor = nextMeta.bg;

      setProjectDock({
        bg: nextMeta.bg,
        cover: nextMeta.cover,
        from: {
          top: coverRect.top,
          left: coverRect.left,
          width: coverRect.width,
          height: coverRect.height,
        },
        to: {
          top: 0,
          left: 0,
          width: isMobile ? phoneWidth : vw,
          height: targetHeight,
        },
        startScale,
        startOpacity,
        targetScale,
        phone: isMobile,
        stage: 'docking',
      });

      // (The current page rides up with the cover: see the effect on projectDock below, which starts both in the same frame.)

      // Swap the route underneath only once the glide has finished (the cover then sits exactly where the new hero is)
      const preloadPromise = preloadPage(targetLogical, { skipMinTimer: true });
      const cover = new Image();
      cover.src = nextMeta.cover;
      const decoded = cover.decode().catch(() => {}); // ready to paint before the real hero takes over
      await Promise.all([preloadPromise, decoded, new Promise((resolve) => setTimeout(resolve, PROJECT_DOCK_MS))]);

      // Hide the old page BEFORE the scroll jumps back to the top: mounting the new page can hold the screen for a moment,
      // and without this its top would show for that moment (a flash of the previous page)
      const leavingPage = document.querySelector('.project-page-root');
      if (leavingPage) leavingPage.style.visibility = 'hidden';

      setPendingSection(sectionId);
      navigate(targetPath, { state: { seamlessProjectEntry: true } });

      window.scrollTo(0, 0);
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      }

      if (isMobile) {
        await waitForPage(targetLogical); // keep the gliding cover until the new page is really there and painted
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      }
      await new Promise((resolve) => setTimeout(resolve, 60));
      setIsNavScrollVisible(true);
      setProjectDock((prev) => (prev ? { ...prev, stage: 'clearing' } : null));
      await new Promise((resolve) => setTimeout(resolve, 150));

      setProjectDock(null);
      if (isMobile) {
        window.removeEventListener('touchmove', holdTouch, { capture: true });
        document.documentElement.style.overflow = '';
      }
      document.documentElement.style.backgroundColor = '';
      setIsPageTransitioning(false);
      isTransitioningRef.current = false;

      // Let the previous scroll's momentum die out before the new page can scroll
      await residualWheelDone;
      window.scrollTo(0, 0);
      if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true });

      if (lenisRef.current) {
        lenisRef.current.resize();
        if ((targetLogical !== 'works' || isPhone) && isSplashComplete) {
          lenisRef.current.start();
        }
      }
      return;
    }

    const targetLogical = getLogicalPage(targetPath);
    await runCurtainTransition(targetLogical, () => {
      setPendingSection(sectionId);
      navigate(targetPath);
    });
  };

  // Handle native browser back/forward (popstate) navigation with the same page transition
  useEffect(() => {
    if (location.pathname === displayedLocationRef.current.pathname) {
      if (
        location.search !== displayedLocationRef.current.search ||
        location.hash !== displayedLocationRef.current.hash
      ) {
        setDisplayedLocation(location);
      }
      return;
    }

    if (isTransitioningRef.current) {
      if (transitionStageRef.current !== 'dimming') {
        setDisplayedLocation(location);
      }
      return;
    }

    isTransitioningRef.current = true;
    const targetLogical = getLogicalPage(latestLocationRef.current.pathname);
    runCurtainTransition(targetLogical, () => {
      setDisplayedLocation(latestLocationRef.current);
    });
  }, [location]);

  // Reset Lenis and document overflow lock for zero-scroll pages
  useEffect(() => {
    if (isPageTransitioning) return;
    if (currentPage === 'works') {
      if (!isPhone) {
        if (lenisRef.current) lenisRef.current.stop();
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
      } else {
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
        if (lenisRef.current) {
          lenisRef.current.resize();
          if (isSplashComplete) {
            lenisRef.current.start();
          }
        }
      }
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      if (lenisRef.current) {
        lenisRef.current.resize();
        if (isSplashComplete) {
          lenisRef.current.start();
        }
      }
    }
  }, [currentPage, isSplashComplete, isPageTransitioning]);

  useEffect(() => {
    // Disable automatic browser scroll restoration on refresh/mount
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    // Initialize Lenis Smooth Scroll with velocity-driven vertical motion blur
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
    });
    lenis.scrollTo(0, { immediate: true });
    lenisRef.current = lenis;
    window.lenis = lenis;
    if (!isSplashComplete || (currentPage === 'works' && !checkIsPhone())) {
      lenis.stop();
    }

    let targetBlur = 0;
    let currentBlur = 0;
    let animationFrameId = null;
    let lastScrollY = 0;
    let accumulatedDelta = 0;

    lenis.on('scroll', ({ velocity, scroll }) => {
      const absV = Math.abs(velocity || 0);
      targetBlur = Math.min(absV * 0.22, 3.8);

      const currentScroll = scroll;
      const diff = currentScroll - lastScrollY;

      if (currentScroll <= 15) {
        setIsNavScrollVisible(true);
        accumulatedDelta = 0;
      } else if (diff > 0) {
        accumulatedDelta = Math.max(0, accumulatedDelta) + diff;
        if (accumulatedDelta > 10) {
          setIsNavScrollVisible(false);
        }
      } else if (diff < 0) {
        accumulatedDelta = Math.min(0, accumulatedDelta) + diff;
        if (accumulatedDelta < -8) {
          setIsNavScrollVisible(true);
        }
      }

      lastScrollY = currentScroll;
    });

    const isSafari = typeof navigator !== 'undefined' && /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

    function raf(time) {
      lenis.raf(time);

      const isMobile = typeof window !== 'undefined' && (
        window.innerWidth <= 768 ||
        /Android.*Mobile|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      );

      if (!isSafari && !isMobile) {
        currentBlur += (targetBlur - currentBlur) * 0.28;
        targetBlur *= 0.92;

        const feBlur = document.getElementById('scroll-motion-blur-fe');

        if (feBlur) {
          if (currentBlur > 0.08) {
            feBlur.setAttribute('stdDeviation', `0 ${currentBlur.toFixed(2)}`);
            if (!document.body.classList.contains('is-scrolling')) {
              document.body.classList.add('is-scrolling');
            }
          } else if (document.body.classList.contains('is-scrolling')) {
            document.body.classList.remove('is-scrolling');
            feBlur.setAttribute('stdDeviation', '0 0');
            currentBlur = 0;
            targetBlur = 0;
          }
        }
      } else if (document.body.classList.contains('is-scrolling')) {
        document.body.classList.remove('is-scrolling');
        const feBlur = document.getElementById('scroll-motion-blur-fe');
        if (feBlur) feBlur.setAttribute('stdDeviation', '0 0');
        currentBlur = 0;
        targetBlur = 0;
      }

      animationFrameId = requestAnimationFrame(raf);
    }

    animationFrameId = requestAnimationFrame(raf);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      document.body.classList.remove('is-scrolling');
      lenis.destroy();
      lenisRef.current = null;
      window.lenis = null;
    };
  }, []);

  // Lets a scroll-locked section (e.g. the Services workflow on phones) show/hide the navbar,
  // since the page itself isn't scrolling there to trigger the normal scroll-direction logic
  useEffect(() => {
    const onNavVisibility = (e) => setIsNavScrollVisible(!!e.detail?.visible);
    window.addEventListener('norque:nav-visibility', onNavVisibility);
    return () => window.removeEventListener('norque:nav-visibility', onNavVisibility);
  }, []);

  // Handle pending scroll target after page navigation completes
  useEffect(() => {
    if (pendingSection) {
      const timer = setTimeout(() => {
        const el = document.getElementById(pendingSection);
        if (el) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(el, { duration: 1.2 });
          } else {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }
        setPendingSection(null);
      }, 750);
      return () => clearTimeout(timer);
    }
  }, [displayedLocation.pathname, pendingSection]);

  /* ─── Mobile Phone Gate State ─── */
  const [isPhone, setIsPhone] = useState(checkIsPhone);

  useEffect(() => {
    const handleResize = () => {
      setIsPhone(checkIsPhone());
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  const isMobileAllowedPage =
    currentPage === 'about' ||
    currentPage === 'terms' ||
    currentPage === 'home' ||
    currentPage === 'works' ||
    currentPage === 'services' ||
    currentPage.startsWith('project-');

  useEffect(() => {
    if (isPhone && !isMobileAllowedPage) {
      if (lenisRef.current) lenisRef.current.stop();
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      if (lenisRef.current && isSplashComplete) {
        lenisRef.current.start();
      }
    }
  }, [isPhone, isMobileAllowedPage, isSplashComplete]);

  /* ======================================================================= */
  /* MAIN RENDER WITH CINEMATIC PAGE TRANSITIONS                             */
  /* ======================================================================= */
  if (isPhone && !isMobileAllowedPage) {
    return <PhoneNotice />;
  }

  return (
    <div className={`relative min-h-screen ${
      currentPage === 'project-mms'
        ? 'bg-[#0a0e17]'
        : currentPage === 'project-axis'
          ? 'bg-[#170103]'
          : currentPage === 'project-stephenson'
            ? 'bg-[#100C0B]'
            : currentPage === 'project-fusion-form'
              ? 'bg-[#0a0a0b]'
              : currentPage === 'project-saree'
              ? 'bg-[#120D09]'
              : currentPage === 'project-nourv'
              ? 'bg-[#170509]'
              : 'bg-black'
    } text-white font-beausite selection:bg-white selection:text-black`}>
      {/* Initial splash screen on first visit to home page */}
      {!globalIntroHasPlayed && !isDirectNonHome && (
        <SplashScreen onComplete={handleSplashComplete} />
      )}

      {/* Pinned Global Header Navigation (36px = 2.5vw proportional ratio) */}
      <Navbar 
        key={currentPage}
        isPinned={true}
        isVisible={
          (currentPage === 'home'
            ? (isIntroStarted || hasIntroPlayed)
            : true) && isNavScrollVisible
        }
        isIntroStarted={true}
        activePage={currentPage} 
        onNavigate={handleNavigate}
        onOpenContact={handleOpenContact}
        isPageTransitioning={isPageTransitioning}
      />

      {/* ─── Directional Vertical Motion Blur Filter Definition ─── */}
      <svg
        aria-hidden="true"
        style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden', pointerEvents: 'none' }}
      >
        <defs>
          <filter id="scroll-motion-blur" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
            <feGaussianBlur id="scroll-motion-blur-fe" in="SourceGraphic" stdDeviation="0 0" edgeMode="duplicate" />
          </filter>
        </defs>
      </svg>

      {/* ─── Seamless Project-to-Project Cover Dock Overlay ─── */}
      {projectDock && (
        <motion.div
          aria-hidden="true"
          className="fixed inset-0 z-30 pointer-events-auto"
          initial={{ opacity: 1 }}
          animate={{ opacity: projectDock.stage === 'clearing' ? 0 : 1 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
        >
          {/* Peek cover gliding up to the top hero slot (animated in the effect above, together with the page) */}
          <div
            ref={dockBoxRef}
            className="fixed overflow-hidden"
            style={projectDock.phone
              ? {
                  top: 0,
                  left: 0,
                  width: projectDock.to.width,
                  height: projectDock.to.height,
                  transform: `translate3d(0, ${projectDock.from.top}px, 0)`,
                  clipPath: `inset(0px 0px ${projectDock.to.height - projectDock.from.height}px 0px)`,
                }
              : { top: projectDock.from.top, left: projectDock.from.left, width: projectDock.from.width, height: projectDock.from.height }}
          >
            <img
              ref={dockImgRef}
              src={projectDock.cover}
              alt=""
              className="w-full h-full object-cover object-center block"
              style={{
                transform: projectDock.phone
                  ? `translate3d(0, ${(projectDock.from.height - projectDock.to.height) / 2}px, 0) scale(${projectDock.startScale})`
                  : `scale(${projectDock.startScale})`,
                opacity: projectDock.startOpacity,
              }}
            />
          </div>
        </motion.div>
      )}

      {/* ─── Seamless Dimmed-Black Page Transition Curtain ─── */}
      <motion.div
        aria-hidden="true"
        className="fixed inset-0 bg-black pointer-events-none"
        style={{
          zIndex: 9995,
          pointerEvents: transitionStage !== 'idle' ? 'auto' : 'none',
        }}
        initial={{ opacity: 0 }}
        animate={{
          opacity: transitionStage === 'dimming' || transitionStage === 'black' ? 1 : 0,
        }}
        transition={{
          duration: transitionStage === 'dimming' ? 0.35 : 0.42,
          ease: transitionStage === 'dimming' ? [0.4, 0, 0.2, 1] : [0.22, 1, 0.36, 1],
        }}
      />

      {/* ─── Page Content (Excludes Pinned Navbar and Pinned GIF) ─── */}
      <main className="w-full">
        <React.Suspense fallback={<div className="w-full min-h-screen bg-black" />}>
          <ShownPage page={currentPage} shownRef={shownPageRef} />
          <Routes location={displayedLocation}>
            <Route 
              path="/" 
              element={
                <HomePage 
                  onNavigate={handleNavigate} 
                  onOpenContact={handleOpenContact}
                  hasIntroPlayed={hasIntroPlayed}
                  onIntroComplete={handleIntroComplete}
                  onBoxRevealComplete={setIsBoxRevealComplete}
                />
              } 
            />
            <Route 
              path="/about" 
              element={
                <AboutPage 
                  onNavigate={handleNavigate} 
                  onOpenContact={handleOpenContact}
                />
              } 
            />
            <Route 
              path="/terms" 
              element={
                <TermsPage 
                  onNavigate={handleNavigate} 
                  onOpenContact={handleOpenContact}
                />
              } 
            />
            <Route 
              path="/services" 
              element={
                <ServicesPage 
                  onNavigate={handleNavigate} 
                  onOpenContact={handleOpenContact}
                />
              } 
            />
            <Route 
              path="/projects" 
              element={
                <WorksPage 
                  onNavigate={handleNavigate} 
                />
              } 
            />
            <Route 
              path="/works" 
              element={
                <WorksPage 
                  onNavigate={handleNavigate} 
                />
              } 
            />
            <Route 
              path="/projects/mms" 
              element={
                <MmsProjectPage 
                  onNavigate={handleNavigate} 
                />
              } 
            />
            <Route 
              path="/project-mms" 
              element={
                <MmsProjectPage 
                  onNavigate={handleNavigate} 
                />
              } 
            />
            <Route 
              path="/projects/axis" 
              element={
                <AxisProjectPage 
                  onNavigate={handleNavigate} 
                />
              } 
            />
            <Route 
              path="/project-axis" 
              element={
                <AxisProjectPage 
                  onNavigate={handleNavigate} 
                />
              } 
            />
            <Route 
              path="/projects/stephenson" 
              element={
                <StephensonProjectPage 
                  onNavigate={handleNavigate} 
                />
              } 
            />
            <Route 
              path="/project-stephenson" 
              element={
                <StephensonProjectPage 
                  onNavigate={handleNavigate} 
                />
              } 
            />
            <Route 
              path="/projects/nourv" 
              element={
                <NourvProjectPage 
                  onNavigate={handleNavigate} 
                />
              } 
            />
            <Route 
              path="/project-nourv" 
              element={
                <NourvProjectPage 
                  onNavigate={handleNavigate} 
                />
              } 
            />
            <Route 
              path="/projects/saree" 
              element={
                <SareeProjectPage 
                  onNavigate={handleNavigate} 
                />
              } 
            />
            <Route 
              path="/project-saree" 
              element={
                <SareeProjectPage 
                  onNavigate={handleNavigate} 
                />
              } 
            />
            <Route 
              path="/projects/fusion-form" 
              element={
                <FusionFormProjectPage 
                  onNavigate={handleNavigate} 
                />
              } 
            />
            <Route 
              path="/project-fusion-form" 
              element={
                <FusionFormProjectPage 
                  onNavigate={handleNavigate} 
                />
              } 
            />
            <Route 
              path="/projects/fusion" 
              element={
                <FusionFormProjectPage 
                  onNavigate={handleNavigate} 
                />
              } 
            />
            <Route 
              path="*" 
              element={<Navigate to="/" replace />} 
            />
          </Routes>
        </React.Suspense>
      </main>

      {/* ─── Global Sliding Contact Us Side Tab ─── */}
      <ContactTab 
        isOpen={isContactOpen} 
        onClose={handleCloseContact} 
      />

    </div>
  );
}
