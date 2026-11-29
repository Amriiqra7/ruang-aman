'use client';

import { useEffect, useRef } from 'react';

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
