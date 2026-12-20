import React, { useRef, useEffect, useState } from 'react';

/* ========================================================================= */
/* SNAP INFINITE CAROUSEL                                                    */
/* - One item is centered; after `intervalMs` it glides to next (0 = never) */
/* - Swipe/drag in either direction, endlessly; a flick can carry 1–2 items  */
/* - On release it always settles on the closest item                        */
/* - Items are rendered in 3 copies so the loop never shows a seam           */
/* ========================================================================= */

const COPIES = 3;
const AUTO_GLIDE_MS = 1100;   // duration of the automatic move to the next card (eased in and out)
const RELEASE_GLIDE_MS = 520; // base duration of the settle after a swipe (grows a little with distance)
const FLICK_GLIDE_MS = 260;   // flick speed * this = extra distance travelled before snapping
const MAX_FLICK_ITEMS = 2;
const VELOCITY_WINDOW_MS = 120;

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

export default function SnapInfiniteCarousel({
  items,
  renderItem,                 // (item, index, copyIndex, cardWidth) => node
  maxCardWidth = 320,
  cardWidthRatio = 0.85,      // card width as a share of the carousel width, capped by maxCardWidth
  gap = 14,
  intervalMs = 3000,
  onActiveChange,
  className = ''
}) {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const [cardWidth, setCardWidth] = useState(maxCardWidth);

  const n = items.length;
  const posRef = useRef(0);           // where the track is now (in items, fractional while moving)
  const targetRef = useRef(0);        // where it is heading
  const tweenRef = useRef(null);      // the timed, eased move currently running (if any)
  const widthRef = useRef({ container: 0, card: maxCardWidth });
  const dragRef = useRef(null);
  const timerRef = useRef(null);
  const activeRef = useRef(0);
  const onActiveChangeRef = useRef(onActiveChange);
  onActiveChangeRef.current = onActiveChange;

  /* Measure the carousel and size the cards */
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const measure = () => {
      const container = el.getBoundingClientRect().width;
      const card = Math.min(maxCardWidth, Math.round(container * cardWidthRatio));
      widthRef.current = { container, card };
      setCardWidth(card);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [maxCardWidth, cardWidthRatio]);

  useEffect(() => {
    if (n === 0) return undefined;

    const step = () => widthRef.current.card + gap;

    // Keep numbers small: shifting by a whole loop is invisible because the copies are identical
    const normalize = () => {
      let shift = 0;
      while (targetRef.current - shift >= n) shift += n;
      while (targetRef.current - shift < 0) shift -= n;
      if (shift !== 0) {
        targetRef.current -= shift;
        posRef.current -= shift;
        if (tweenRef.current) {
          tweenRef.current.from -= shift;
          tweenRef.current.to -= shift;
        }
        if (dragRef.current) dragRef.current.startPos -= shift;
      }
    };

    const report = () => {
      const idx = ((Math.round(targetRef.current) % n) + n) % n;
      if (idx !== activeRef.current) {
        activeRef.current = idx;
        onActiveChangeRef.current?.(idx);
      }
    };

    // Move to `target` over `duration` ms with an easing curve
    const glideTo = (target, duration, ease) => {
      targetRef.current = target;
      tweenRef.current = { from: posRef.current, to: target, start: performance.now(), duration, ease };
    };

    const scheduleAuto = () => {
      clearTimeout(timerRef.current);
      if (!intervalMs) return; // 0: it only moves when swiped
      timerRef.current = setTimeout(() => {
        if (!dragRef.current && !document.hidden) {
          glideTo(Math.round(targetRef.current) + 1, AUTO_GLIDE_MS, easeInOutCubic);
          report();
        }
        scheduleAuto();
      }, intervalMs);
    };

    /* ─── Animation loop ─── */
    let raf;
    const frame = () => {
      const tween = tweenRef.current;
      if (tween && !(dragRef.current && dragRef.current.moved)) {
        const t = Math.min(1, (performance.now() - tween.start) / tween.duration);
        posRef.current = tween.from + (tween.to - tween.from) * tween.ease(t);
        if (t >= 1) {
          posRef.current = tween.to;
          tweenRef.current = null;
        }
      }
      normalize();

      const { container, card } = widthRef.current;
      if (trackRef.current && container > 0) {
        const centerIndex = n + posRef.current;
        const x = container / 2 - (centerIndex * step() + card / 2);
        trackRef.current.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    /* ─── Swipe / drag ─── */
    const root = rootRef.current;

    const onDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      dragRef.current = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        startPos: posRef.current,
        moved: false,
        samples: [{ t: performance.now(), x: e.clientX }]
      };
      tweenRef.current = null; // a finger on the track stops any running glide
      clearTimeout(timerRef.current);
    };

    const onMove = (e) => {
      const d = dragRef.current;
      if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (!d.moved) {
        // Vertical gestures belong to the page; only take over once it is clearly a sideways swipe
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
        d.moved = true;
        try { root.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
      const now = performance.now();
      d.samples.push({ t: now, x: e.clientX });
      while (d.samples.length > 2 && now - d.samples[0].t > VELOCITY_WINDOW_MS) d.samples.shift();

      const pos = d.startPos - dx / step();
      posRef.current = pos;
      targetRef.current = pos;
      normalize();
    };

    const onUp = (e) => {
      const d = dragRef.current;
      if (!d || (e && e.pointerId !== d.id)) return;
      dragRef.current = null;

      if (d.moved) {
        const first = d.samples[0];
        const lastSample = d.samples[d.samples.length - 1];
        const elapsed = lastSample.t - first.t;
        const idle = performance.now() - lastSample.t;
        const velocity = elapsed > 0 && idle < 80 ? (lastSample.x - first.x) / elapsed : 0; // px/ms
        const glide = (-velocity * FLICK_GLIDE_MS) / step();
        const clamped = Math.max(-MAX_FLICK_ITEMS, Math.min(MAX_FLICK_ITEMS, glide));
        // Settle on the closest item, carried a little further by the flick
        const from = Math.round(d.startPos);
        const settleAt = Math.max(
          from - MAX_FLICK_ITEMS,
          Math.min(from + MAX_FLICK_ITEMS, Math.round(posRef.current + clamped))
        );
        const distance = Math.abs(settleAt - posRef.current);
        glideTo(settleAt, RELEASE_GLIDE_MS + Math.min(distance, 2) * 150, easeOutCubic);
        normalize();
        report();
      } else {
        glideTo(Math.round(targetRef.current), RELEASE_GLIDE_MS, easeOutCubic);
      }
      scheduleAuto();
    };

    root.addEventListener('pointerdown', onDown);
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerup', onUp);
    root.addEventListener('pointercancel', onUp);

    report();
    scheduleAuto();

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timerRef.current);
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerup', onUp);
      root.removeEventListener('pointercancel', onUp);
    };
  }, [n, gap, intervalMs]);

  return (
    <div
      ref={rootRef}
      className={`w-full overflow-hidden select-none touch-pan-y ${className}`}
    >
      <div ref={trackRef} className="flex flex-nowrap w-max will-change-transform" style={{ gap }}>
        {Array.from({ length: COPIES }).map((_, copy) =>
          items.map((item, idx) => (
            <React.Fragment key={`c${copy}-${idx}`}>
              {renderItem(item, idx, copy, cardWidth)}
            </React.Fragment>
          ))
        )}
      </div>
    </div>
  );
}
