"use client";

import type { ReactNode } from "react";

export type ProgressState = "idle" | "sending" | "done";

/** How long the finished bar and tick stay up before the form shows its success state. */
export const DONE_HOLD_MS = 900;

/** Wait for the finished bar to be seen (shorter for reduced motion). */
export function holdDone() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return new Promise((r) => setTimeout(r, reduce ? 400 : DONE_HOLD_MS));
}

/**
 * A submit button that becomes its own progress bar: while sending, a fill
 * creeps across it; when the request lands, the fill completes and a tick
 * shows; on error the fill drains back and the label returns.
 * The button keeps the caller's own classes, so it looks like any other.
 */
export function ProgressButton({
  state,
  className,
  children,
  sendingLabel,
  doneLabel,
}: {
  state: ProgressState;
  className: string;
  children: ReactNode;
  sendingLabel: string;
  doneLabel: string;
}) {
  const busy = state !== "idle";
  return (
    <button
      type="submit"
      className={`progress-button ${className}`}
      data-state={state}
      aria-disabled={busy || undefined}
      onClick={(e) => {
        if (busy) e.preventDefault();
      }}
    >
      <span aria-hidden className="progress-button-fill" />
      <span className="progress-button-label">{children}</span>
      <span className="progress-button-status" aria-live="polite">
        {state === "sending" ? sendingLabel : null}
        {state === "done" ? (
          <>
            <svg viewBox="0 0 24 24" aria-hidden className="h-[1.1em] w-[1.1em]" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path className="progress-button-tick" d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} />
            </svg>
            {doneLabel}
          </>
        ) : null}
      </span>
    </button>
  );
}
