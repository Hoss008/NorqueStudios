import React, { useRef, useState, useCallback, useEffect } from 'react';
import { normalizeWheelDelta } from '../../utils/wheelStepper';
import './OptionWheel.css';

const MOBILE_MAX_WIDTH = 768;

// Desktop wheel / touchpad: the wheel moves freely with the scroll, then settles on the nearest option
const WHEEL_ZONE_RATIO = 0.385;   // only the left 38.5% of the screen turns the wheel; the rest scrolls the page
const WHEEL_PX_PER_ROW = 260;     // scroll distance for one option (higher = less sensitive)
const WHEEL_MAX_EVENT_PX = 120;   // stops a hard flick from spinning too far
const WHEEL_SETTLE_MS = 320;      // quiet time before settling (longer = fewer sudden pulls to an option)
const WHEEL_FOLLOW_MS = 480;      // how closely the wheel trails the scroll (higher = smoother, floatier)
const WHEEL_SETTLE_EASE_MS = 650; // how slowly it eases onto the nearest option
const WHEEL_MIN_NUDGE = 0.15;     // a smaller scroll than this (in options) snaps back
const DRAG_SMOOTHING_MS = 60;     // how tightly the wheel follows a finger
const FLICK_GLIDE_MS = 300;      // how far a flick keeps travelling (velocity * this = extra rows)
const VELOCITY_WINDOW_MS = 120;   // only the last moments of the swipe decide the flick speed

// Phone wheel: centered drum. Options turn away from the viewer as they leave the middle.
const MOBILE_ROW_HEIGHT = 58;     // px between options
const MOBILE_STEP_RAD = 0.5;      // how far (radians) each option rotates round the drum
const MOBILE_MAX_RAD = 1.35;      // options past this just stack at the edge (and are faded out)
const MOBILE_PERSPECTIVE_PX = 520;

const isMobileViewport = () =>
  typeof window !== 'undefined' && window.innerWidth <= MOBILE_MAX_WIDTH;

export default function OptionWheel({
  items = [],
  defaultSelected = 0,
  selectedIndex: controlledIndex,
  onChange,
  textColor = '#555555',
  activeColor = '#ffffff',
  side = 'left',
  fontSize = 3, // in vw
  spacing = 1.5,
  curve = 1.6,
  tilt = 12,
  blur = 2,
  fade = 0.3,
  minOpacity = 0.08,
  smoothing = 390,
  inset = 180,
  loop = true,
  draggable = false,
  className = ''
}) {
  const rootRef = useRef(null);
  const itemRefs = useRef([]);
  const posRef = useRef(defaultSelected);
  const targetRef = useRef(defaultSelected);
  const rafRef = useRef(null);
  const lastRef = useRef(0);
  const cfgRef = useRef({});
  const onChangeRef = useRef(onChange);
  const selectedRef = useRef(defaultSelected);
  const dragRef = useRef(null);
  const dragMovedRef = useRef(false);
  const settlingRef = useRef(false);
  const [selectedIndex, setSelectedIndex] = useState(defaultSelected);
  const [isDragging, setIsDragging] = useState(false);

  const getVwPx = () => {
    if (typeof window === 'undefined') return 27;
    if (window.innerWidth <= 768) return 30;
    return (window.innerWidth * fontSize) / 100;
  };

  onChangeRef.current = onChange;
  cfgRef.current = {
    count: items.length,
    items,
    mobile: isMobileViewport(),
    rowH: isMobileViewport() ? MOBILE_ROW_HEIGHT : Math.max(getVwPx() * spacing, 24),
    curve,
    tilt,
    blur,
    fade,
    minOpacity,
    side,
    loop,
    smoothing,
    draggable
  };

  const runFrame = useCallback((now) => {
    // lastRef is null on the first frame of a run. Never let dt go negative: the wheel would step backwards.
    const dt = lastRef.current == null ? 1 / 60 : Math.max(0, Math.min((now - lastRef.current) / 1000, 0.05));
    lastRef.current = now;
    const cfg = cfgRef.current;
    // While a finger is on the wheel, follow it closely instead of using the slow desktop easing
    const tauMs = dragRef.current && dragMovedRef.current
      ? DRAG_SMOOTHING_MS
      : cfg.mobile
        ? cfg.smoothing // phones keep their own feel
        : settlingRef.current
          ? WHEEL_SETTLE_EASE_MS
          : WHEEL_FOLLOW_MS;
    const tau = Math.max(tauMs, 1) / 1000;
    const k = 1 - Math.exp(-dt / tau);

    const target = targetRef.current;
    const cur = posRef.current;
    let next = cur + (target - cur) * k;
    const settled = Math.abs(target - next) < 0.001;
    if (settled) next = target;
    posRef.current = next;

    const els = itemRefs.current;
    const n = cfg.count;
    const mirror = cfg.side === 'right' ? -1 : 1;
    const tiltRad = (cfg.tilt * Math.PI) / 180;
    const R = tiltRad > 0.0005 ? cfg.rowH / tiltRad : 0;

    for (let i = 0; i < n; i++) {
      const el = els[i];
      if (!el) continue;
      let d = i - next;
      if (cfg.loop && n > 1) {
        d = ((d % n) + n) % n;
        if (d > n / 2) d -= n;
      }
      const dist = Math.abs(d);
      if (cfg.mobile) {
        const ang = Math.max(-MOBILE_MAX_RAD, Math.min(MOBILE_MAX_RAD, d * MOBILE_STEP_RAD));
        const drumY = (cfg.rowH / MOBILE_STEP_RAD) * Math.sin(ang);
        el.style.transform = `perspective(${MOBILE_PERSPECTIVE_PX}px) translate(-50%, calc(${drumY.toFixed(2)}px - 50%)) rotateX(${((-ang * 180) / Math.PI).toFixed(2)}deg)`;
        el.style.opacity = String(Math.max(cfg.minOpacity, 1 - dist * cfg.fade));
        el.style.filter = cfg.blur > 0 ? `blur(${(dist * cfg.blur).toFixed(2)}px)` : 'none';
        el.style.setProperty('--ow-p', Math.max(0, 1 - Math.min(dist, 1)).toFixed(4));
        continue;
      }
      let x = 0;
      let y = d * cfg.rowH;
      let rot = 0;
      if (R > 0) {
        const ang = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, d * tiltRad));
        y = R * Math.sin(ang);
        x = -mirror * R * (1 - Math.cos(ang)) * cfg.curve;
        rot = (mirror * ang * 180) / Math.PI;
      }
      el.style.transform = `translate(${x.toFixed(2)}px, calc(${y.toFixed(2)}px - 50%)) rotate(${rot.toFixed(3)}deg)`;
      el.style.opacity = String(Math.max(cfg.minOpacity, 1 - dist * cfg.fade));
      el.style.filter = cfg.blur > 0 ? `blur(${(dist * cfg.blur).toFixed(2)}px)` : 'none';
      el.style.setProperty('--ow-p', Math.max(0, 1 - Math.min(dist, 1)).toFixed(4));
    }

    // Wrap the position back into range once it has stopped. Not while a finger/mouse is still held down:
    // the drag measures from where it started, so wrapping mid-drag would send the wheel spinning round.
    if (settled && cfg.loop && n > 1 && !dragRef.current) {
      const norm = ((target % n) + n) % n;
      posRef.current = norm;
      targetRef.current = norm;
    }

    rafRef.current = settled ? null : requestAnimationFrame(runFrame);
  }, []);

  const startLoop = useCallback(() => {
    // Already running: it will pick up the new target on its next frame. Restarting it on every
    // mouse move made slow drags stutter and step backwards.
    if (rafRef.current != null) return;
    lastRef.current = null;
    rafRef.current = requestAnimationFrame(runFrame);
  }, [runFrame]);

  const applyTarget = useCallback(
    (value, snap) => {
      const cfg = cfgRef.current;
      let v = value;
      if (!cfg.loop) v = Math.min(Math.max(v, 0), Math.max(cfg.count - 1, 0));
      if (snap) v = Math.round(v);
      targetRef.current = v;
      const idx = ((Math.round(v) % cfg.count) + cfg.count) % cfg.count;
      if (idx !== selectedRef.current) {
        selectedRef.current = idx;
        setSelectedIndex(idx);
        // Phones: a short tick as each option lands (iPhone browsers have no vibration support)
        if (cfg.mobile) navigator.vibrate?.(15);
        onChangeRef.current?.(idx, cfg.items[idx]);
      }
      startLoop();
    },
    [startLoop]
  );

  // Sync controlled index if provided
  useEffect(() => {
    if (controlledIndex !== undefined && controlledIndex !== selectedRef.current) {
      const cfg = cfgRef.current;
      if (cfg.loop && cfg.count > 1) {
        const cur = targetRef.current;
        const n = cfg.count;
        let diff = controlledIndex - (((cur % n) + n) % n);
        diff = ((diff % n) + n) % n;
        if (diff > n / 2) diff -= n;
        targetRef.current = cur + diff;
      } else {
        targetRef.current = controlledIndex;
      }
      selectedRef.current = controlledIndex;
      setSelectedIndex(controlledIndex);
      startLoop();
    }
  }, [controlledIndex, startLoop]);

  // True when the hero fills the viewport, or the page is still gliding and about to land there.
  // Without the second part, scrolling the wheel while the page is still settling would scroll the page.
  const isHeroFillingViewport = () => {
    if (typeof window === 'undefined') return true;
    if (window.scrollY <= 5) return true;

    const heroSec = rootRef.current?.closest('section');
    if (!heroSec) return window.scrollY <= 5;

    const rect = heroSec.getBoundingClientRect();
    if (rect.top >= -10 && rect.top <= 10) return true;

    const lenis = window.lenis;
    if (lenis && lenis.isScrolling && typeof lenis.targetScroll === 'number') {
      const heroTop = rect.top + window.scrollY; // where the page has to stop for the hero to fill the screen
      if (Math.abs(lenis.targetScroll - heroTop) <= 5) return true;
    }
    return false;
  };

  // Wheel / touchpad scrolling. Listens on window so the whole left zone works, including under the navbar
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    let settleTimer = null;
    let gestureStart = 0;

    const settle = () => {
      settleTimer = null;
      settlingRef.current = true;
      const moved = targetRef.current - gestureStart;
      let next = Math.round(targetRef.current);
      // A single mouse notch is less than half an option, so still move one step for it
      if (next === gestureStart && Math.abs(moved) >= WHEEL_MIN_NUDGE) next += Math.sign(moved);
      applyTarget(next, true);
    };

    const onWheel = (e) => {
      const cfg = cfgRef.current;
      if (cfg.mobile) return;

      // Only over the hero (or the navbar above it), never over overlays such as the contact panel
      const hero = el.closest('section');
      const overHero = hero?.contains(e.target) || e.target.closest?.('nav, header');
      const inZone = e.clientX < document.documentElement.clientWidth * WHEEL_ZONE_RATIO;

      // Outside the zone, or once the page is scrolled away from the hero, the page scrolls normally
      if (!overHero || !inZone || e.ctrlKey || !isHeroFillingViewport()) return;

      const delta = normalizeWheelDelta(e);
      const cur = targetRef.current;
      // When loop is disabled and at a boundary, release to page scroll once the wheel has settled
      const atBoundaryExit =
        !cfg.loop && ((cur >= cfg.count - 1 - 0.05 && delta > 0) || (cur <= 0.05 && delta < 0));
      if (atBoundaryExit && settleTimer == null) return;

      // Keep the event away from the page's smooth scroll
      e.preventDefault();
      e.stopPropagation();

      settlingRef.current = false;
      if (settleTimer == null) gestureStart = Math.round(cur);
      else clearTimeout(settleTimer);
      const clamped = Math.max(-WHEEL_MAX_EVENT_PX, Math.min(WHEEL_MAX_EVENT_PX, delta));
      applyTarget(cur + clamped / WHEEL_PX_PER_ROW, false);
      settleTimer = setTimeout(settle, WHEEL_SETTLE_MS);
    };

    window.addEventListener('wheel', onWheel, { passive: false, capture: true });
    return () => {
      window.removeEventListener('wheel', onWheel, { capture: true });
      clearTimeout(settleTimer);
    };
  }, [applyTarget]);

  const handlePointerDown = useCallback((e) => {
    // Swipe-to-spin is on for phones (free scrolling); desktop uses the scroll wheel unless draggable is set
    if (!cfgRef.current.draggable && !isMobileViewport()) return;
    dragRef.current = {
      y: e.clientY,
      start: targetRef.current,
      id: e.pointerId,
      samples: [{ t: performance.now(), y: e.clientY }]
    };
    dragMovedRef.current = false;
    setIsDragging(true);
  }, []);

  const handlePointerMove = useCallback(
    (e) => {
      const drag = dragRef.current;
      if (!drag) return;
      const dy = e.clientY - drag.y;
      if (!dragMovedRef.current && Math.abs(dy) > 4) {
        dragMovedRef.current = true;
        rootRef.current?.setPointerCapture(drag.id);
      }
      if (dragMovedRef.current) {
        const now = performance.now();
        drag.samples.push({ t: now, y: e.clientY });
        while (drag.samples.length > 2 && now - drag.samples[0].t > VELOCITY_WINDOW_MS) {
          drag.samples.shift();
        }
        applyTarget(drag.start - dy / cfgRef.current.rowH, false);
      }
    },
    [applyTarget]
  );

  const handlePointerEnd = useCallback(() => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    setIsDragging(false);
    if (!dragMovedRef.current) return;

    // Keep gliding in the direction of the flick, then settle on the nearest option
    const { samples } = drag;
    const first = samples[0];
    const last = samples[samples.length - 1];
    const elapsed = last.t - first.t;
    const idle = performance.now() - last.t;
    // Finger paused before lifting -> no flick, just settle
    const velocityPxPerMs = elapsed > 0 && idle < 80 ? (last.y - first.y) / elapsed : 0;
    const glideRows = (-velocityPxPerMs * FLICK_GLIDE_MS) / cfgRef.current.rowH;
    const maxGlide = Math.max(cfgRef.current.count - 1, 1);
    const clampedGlide = Math.max(-maxGlide, Math.min(maxGlide, glideRows));
    applyTarget(Math.round(targetRef.current + clampedGlide), true);
  }, [applyTarget]);

  const handleItemClick = useCallback(
    (index) => {
      if (dragMovedRef.current) return;
      settlingRef.current = false;
      const cfg = cfgRef.current;
      if (cfg.loop && cfg.count > 1) {
        const cur = targetRef.current;
        const n = cfg.count;
        let diff = index - (((cur % n) + n) % n);
        diff = ((diff % n) + n) % n;
        if (diff > n / 2) diff -= n;
        applyTarget(cur + diff, true);
      } else {
        applyTarget(index, true);
      }
    },
    [applyTarget]
  );

  const handleKeyDown = useCallback(
    (e) => {
      let delta = null;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') delta = -1;
      else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') delta = 1;
      if (delta == null) return;
      e.preventDefault();
      settlingRef.current = false;
      applyTarget(Math.round(targetRef.current) + delta, true);
    },
    [applyTarget]
  );

  useEffect(() => {
    applyTarget(targetRef.current, false);
  }, [items, fontSize, spacing, curve, tilt, blur, fade, minOpacity, side, loop, smoothing, applyTarget]);

  useEffect(
    () => () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    },
    []
  );

  return (
    <div
      ref={rootRef}
      role="listbox"
      tabIndex={0}
      aria-label="Service wheel"
      data-lenis-prevent-touch="true"
      className={`service-option-wheel${side === 'right' ? ' service-option-wheel--right' : ''}${isDragging ? ' service-option-wheel--dragging' : ''}${className ? ` ${className}` : ''}`}
      style={{
        '--ow-text-color': textColor,
        '--ow-active-color': activeColor,
        '--ow-font-size': `${fontSize}vw`,
        '--ow-inset': `${inset}px`
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onKeyDown={handleKeyDown}
    >
      {items.map((label, index) => (
        <div
          key={`${label}-${index}`}
          ref={(el) => {
            itemRefs.current[index] = el;
          }}
          role="option"
          aria-selected={selectedIndex === index}
          className={`service-option-wheel__item${selectedIndex === index ? ' service-option-wheel__item--selected' : ''}`}
          onClick={() => handleItemClick(index)}
        >
          {label}
        </div>
      ))}
    </div>
  );
}
