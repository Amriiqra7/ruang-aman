'use client';

import { useEffect, useRef } from 'react';

// Reveals its children once they scroll into view. Layout is untouched: the
// wrapper adds no size, spacing, or colour — only an opacity/transform state.
//
// Motion decisions:
// - A page reveal is seen rarely per session, so it earns an animation; the
//   180ms settle is short enough to stay out of the way.
// - Only `opacity` and `transform` animate, both compositor-only.
// - It starts at opacity 0 + translateY(12px), never scale(0): nothing real
//   appears out of nothing.
// - Reduced motion keeps the fade and drops the movement.
// - Elements already on screen at load are shown immediately instead of
//   waiting for an intersection that may never fire.
export default function Reveal({
  children,
  delay = 0,
  y = 12,
  duration = 420,
  as: Tag = 'div',
  style,
  ...rest
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      el.style.opacity = '1';
      el.style.transform = 'none';
      return undefined;
    }

    const show = () => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    };

    // The observer fires once, so scrolling back never re-hides content.
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            show();
            io.disconnect();
          }
        });
      },
      { rootMargin: '0px 0px -60px 0px', threshold: 0.05 }
    );
    io.observe(el);

    // Fallback: anything visible at first paint is shown without waiting.
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) show();

    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      style={{
        opacity: 0,
        transform: `translateY(${y}px)`,
        // Custom curve, not the weak built-in `ease`: starts fast, settles soft.
        transition: `opacity ${duration}ms cubic-bezier(0.23, 1, 0.32, 1) ${delay}ms, transform ${duration}ms cubic-bezier(0.23, 1, 0.32, 1) ${delay}ms`,
        willChange: 'opacity, transform',
        ...style,
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
