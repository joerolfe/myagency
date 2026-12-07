"use client";

import { useEffect, useRef } from "react";

interface Props {
  to: number;
  from?: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

/**
 * A number that counts up when it scrolls into view. It is rendered with the finished
 * figure, which is what phones (and visitors who prefer reduced motion) keep; larger
 * screens reset it to `from` once loaded and count up from there. The count writes to
 * the element directly, so it doesn't re-render React on every frame.
 */
export default function CountUp({
  to,
  from = 0,
  duration = 1400,
  prefix = "",
  suffix = "",
  className = "",
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(max-width: 767px), (pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;

    const show = (n: number) => { el.textContent = `${prefix}${n}${suffix}`; };
    show(from);

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const startTime = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - (1 - progress) ** 3;
          show(Math.round(from + (to - from) * eased));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      show(to);
    };
  }, [to, from, duration, prefix, suffix]);

  return (
    <span ref={ref} className={className}>
      {prefix}{to}{suffix}
    </span>
  );
}
