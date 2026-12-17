"use client";

import { useRef, type ReactNode } from "react";

/** Max pixels the button itself moves toward the cursor. */
const PULL = 6;

/**
 * An external CTA that leans toward a mouse cursor. The button moves a little;
 * its label and arrow (direct element children) lean further, so the content
 * reads as being drawn to the cursor. Mouse only; off for reduced motion.
 * Uses the `translate` property so the button's own hover lift still applies.
 */
export function MagneticCta({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null);

  function onPointerMove(e: React.PointerEvent<HTMLAnchorElement>) {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5; // -0.5 … 0.5
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.dataset.magnet = "on";
    el.style.setProperty("--mx", `${(x * 2 * PULL).toFixed(2)}px`);
    el.style.setProperty("--my", `${(y * 2 * PULL * 0.6).toFixed(2)}px`);
  }

  function onPointerLeave() {
    const el = ref.current;
    if (!el) return;
    delete el.dataset.magnet;
    el.style.setProperty("--mx", "0px");
    el.style.setProperty("--my", "0px");
  }

  return (
    <a
      ref={ref}
      href={href}
      className={`ds-magnetic ${className ?? ""}`}
      target="_blank"
      rel="noopener noreferrer"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {children}
    </a>
  );
}
