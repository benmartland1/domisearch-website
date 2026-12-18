"use client";

import { useEffect } from "react";

/** Gap between siblings in a `data-reveal="children"` group. */
const STAGGER_MS = 110;
/** Longest transition (see approved.css) plus a little, before styles are handed back. */
const SETTLE_MS = 1000;

/**
 * Homepage scroll reveals. Mounted once; finds every `[data-reveal]` inside
 * `.ds-home` and eases it in the first time it scrolls into view.
 *
 *  - `data-reveal`            the element itself fades and rises
 *  - `data-reveal="children"` each direct child does, one after another
 *
 * Everything is in the server HTML and visible by default. An element is only
 * hidden here, after hydration, and only if it is still below the fold, so
 * no-JS readers and crawlers get the full page and nothing on screen flickers.
 * Off entirely for reduced motion. Once revealed, the attributes are removed
 * so the element's own hover transitions and transforms apply again.
 */
export function RevealOnScroll() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const fold = window.innerHeight * 0.95;
    /** Trigger element → the elements it reveals. */
    const groups = new Map<Element, HTMLElement[]>();

    document.querySelectorAll<HTMLElement>(".ds-home [data-reveal]").forEach((el) => {
      if (el.getBoundingClientRect().top < fold) return; // already on screen (or above): leave it
      const targets =
        el.dataset.reveal === "children"
          ? Array.from(el.children).filter((c): c is HTMLElement => c instanceof HTMLElement)
          : [el];
      targets.forEach((t) => (t.dataset.revealState = "pending"));
      groups.set(el, targets);
    });
    if (!groups.size) return;

    const timers: number[] = [];
    const settle = (t: HTMLElement) => {
      delete t.dataset.revealState;
      t.style.removeProperty("--reveal-delay");
    };
    const show = (trigger: Element, animate: boolean) => {
      const targets = groups.get(trigger);
      if (!targets) return;
      groups.delete(trigger);
      io.unobserve(trigger);
      targets.forEach((t, i) => {
        if (!animate) return settle(t);
        t.style.setProperty("--reveal-delay", `${i * STAGGER_MS}ms`);
        t.dataset.revealState = "in";
        timers.push(window.setTimeout(() => settle(t), SETTLE_MS + i * STAGGER_MS));
      });
      if (!groups.size) window.removeEventListener("scroll", onScroll);
    };

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && show(e.target, true)),
      { rootMargin: "0px 0px -12% 0px" },
    );
    groups.forEach((_, trigger) => io.observe(trigger));

    // A jump (anchor link, End key) can carry a section past the viewport
    // without it ever intersecting. Anything now above the fold just appears.
    let queued = false;
    function onScroll() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        groups.forEach((_, trigger) => {
          if (trigger.getBoundingClientRect().bottom < 0) show(trigger, false);
        });
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      timers.forEach(clearTimeout);
      groups.forEach((targets) => targets.forEach(settle));
    };
  }, []);

  return null;
}
