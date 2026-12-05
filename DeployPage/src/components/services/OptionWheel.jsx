import React, { useRef, useState, useCallback, useEffect } from 'react';
import { createGestureWheelStepper, normalizeWheelDelta } from '../../utils/wheelStepper';
import './OptionWheel.css';

const MOBILE_MAX_WIDTH = 768;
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
    const dt = Math.min((now - lastRef.current) / 1000, 0.05);
    lastRef.current = now;
    const cfg = cfgRef.current;
    // While a finger is on the wheel, follow it closely instead of using the slow desktop easing
    const tau = (dragRef.current && dragMovedRef.current ? DRAG_SMOOTHING_MS : Math.max(cfg.smoothing, 1)) / 1000;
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

    if (settled && cfg.loop && n > 1) {
      const norm = ((target % n) + n) % n;
      posRef.current = norm;
      targetRef.current = norm;
    }

    rafRef.current = settled ? null : requestAnimationFrame(runFrame);
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
    }
    lastRef.current = performance.now();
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

  // Helper to check if the hero section is currently 100% filling the viewport
  const isHeroFillingViewport = () => {
    if (typeof window === 'undefined') return true;
    if (window.scrollY <= 5) return true;

    const heroSec = rootRef.current?.closest('section');
    if (!heroSec) return window.scrollY <= 5;

    const rect = heroSec.getBoundingClientRect();
    return rect.top >= -10 && rect.top <= 10;
  };

  // Wheel / touchpad scrolling, registered on rootRef only so it requires hovering over wheel
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const stepper = createGestureWheelStepper({
      threshold: 48,
      minCooldownMs: 220,
      settleMs: 130
    });

    const handleMouseEnter = () => {
      if (window.lenis && typeof window.lenis.stop === 'function') {
        window.lenis.stop();
      }
    };

    const handleMouseLeave = () => {
      stepper.reset();
      if (window.lenis && typeof window.lenis.start === 'function') {
        window.lenis.start();
      }
    };

    const onWheel = (e) => {
      const cfg = cfgRef.current;
      const delta = normalizeWheelDelta(e);
      const cur = targetRef.current;
      const isAtFinalOption = !cfg.loop && cur >= cfg.count - 1 - 0.05;
      const isAtFirstOption = !cfg.loop && cur <= 0.05;

      // 1) When the hero section is NOT 100% filling the viewport (page is scrolled away),
      // allow the page to scroll freely in either direction even if hovering on the wheel
      if (!isHeroFillingViewport()) {
        stepper.reset();
        if (window.lenis && typeof window.lenis.start === 'function') {
          window.lenis.start();
        }
        return;
      }

      // 2) When loop is disabled and at a boundary, release to page scroll once gesture has settled
      const atBoundaryExit = (isAtFinalOption && delta > 0) || (isAtFirstOption && delta < 0);
      if (atBoundaryExit && !stepper.isLocked()) {
        if (window.lenis && typeof window.lenis.start === 'function') {
          window.lenis.start();
        }
        return;
      }

      // 3) Otherwise strictly scroll only the wheel (1 option per swipe) and disable page smooth scroll
      if (window.lenis && typeof window.lenis.stop === 'function') {
        window.lenis.stop();
      }
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) {
        e.stopImmediatePropagation();
      }

      if (atBoundaryExit) {
        stepper.consume(delta, Infinity);
        return;
      }

      const stepThreshold = Math.min(Math.max(cfg.rowH * 0.65, 42), 65);
      const step = stepper.consume(delta, stepThreshold);
      if (step !== 0) {
        applyTarget(Math.round(cur) + step, true);
      }
    };

    el.addEventListener('mouseenter', handleMouseEnter);
    el.addEventListener('mouseleave', handleMouseLeave);
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('mouseenter', handleMouseEnter);
      el.removeEventListener('mouseleave', handleMouseLeave);
      el.removeEventListener('wheel', onWheel);
      stepper.destroy();
      if (window.lenis && typeof window.lenis.start === 'function') {
        window.lenis.start();
      }
    };
  }, [applyTarget]);

  const handlePointerDown = useCallback((e) => {
    // Swipe-to-spin is on for phones (free scrolling); desktop keeps one-option-per-gesture unless draggable is set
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
      data-lenis-prevent="true"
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
