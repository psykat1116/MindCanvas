"use client";
import { useEffect, useRef } from "react";

import { prefersReducedMotion } from "@/lib/motion";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** In milliseconds, to bring neighbours in one after another. */
  delay?: number;
}

/** Eases its content in the first time it is scrolled to. */
const Reveal = ({ children, className, delay = 0 }: RevealProps) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || prefersReducedMotion()) return;
    let animation: Animation | undefined;

    const observer = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        if (isIntersecting) {
          // Without an animation it was on screen from the start: leave it be
          animation?.play();
          observer.disconnect();
        } else if (!animation) {
          // Hidden only once it's known to be off screen, so it never flashes
          animation = element.animate(
            [{ opacity: 0, transform: "translateY(24px)" }, {}],
            {
              delay,
              duration: 800,
              easing: "cubic-bezier(0.2, 0.7, 0.2, 1)",
              fill: "backwards",
            }
          );
          animation.pause();
        }
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      animation?.cancel();
    };
  }, [delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

export default Reveal;
