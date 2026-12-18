"use client";

import { useEffect, useRef, useState } from "react";

const DURATION_MS = 1500;
/** Lets the card's own scroll reveal get going before the figure starts. */
const START_DELAY_MS = 250;

/**
 * A whole-number figure that counts up from zero the first time it scrolls
 * into view. The server HTML holds the real figure, and it is only ever reset
 * after hydration and while still below the fold, so crawlers and no-JS
 * readers always get the true number and nothing on screen flickers.
 * Its width is held at the final figure's width so the line never reflows.
 */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.95) return;

    el.style.display = "inline-block";
    el.style.minWidth = `${el.offsetWidth}px`;
    setShown(0);

    let raf = 0;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => {
          const start = performance.now();
          const tick = (now: number) => {
            const t = Math.min((now - start) / DURATION_MS, 1);
            setShown(Math.round(value * (1 - Math.pow(1 - t, 3))));
            if (t < 1) raf = requestAnimationFrame(tick);
            else {
              el.style.removeProperty("display");
              el.style.removeProperty("min-width");
            }
          };
          raf = requestAnimationFrame(tick);
        }, START_DELAY_MS);
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      setShown(value);
    };
  }, [value]);

  return (
    <span ref={ref}>{shown}</span>
  );
}
