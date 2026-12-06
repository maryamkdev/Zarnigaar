"use client";

import { useEffect, useRef } from "react";

export function Reveal({
  children,
  delay = 0,
  className,
  id,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      element.getBoundingClientRect().top < window.innerHeight) return;

    // First-screen content is always visible, including before hydration.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      element.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 600, delay: delay * 1000, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" });
      observer.disconnect();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [delay]);
  return (
    <div
      ref={ref}
      id={id}
      className={className}
    >
      {children}
    </div>
  );
}
