import React, { useRef, useEffect } from 'react';

/* A looping, muted background video that only plays while it is (nearly) on screen.
   A plain autoplay video keeps decoding even when scrolled far away. The About page has
   16 of them (the news carousel repeats its videos), which slowed every other video down. */
export default function VisibleVideo({ rootMargin = '200px', ...props }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.muted = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return <video ref={ref} muted loop playsInline {...props} />;
}
