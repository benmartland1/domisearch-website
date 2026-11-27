"use client";

import { useRef, useState } from "react";
import { trackMeta } from "@/lib/meta";

type Props = {
  src: string;
  poster: string;
  /** The question the video answers - shown as the card heading. */
  question: string;
  /** Human-readable runtime, e.g. "0:56". */
  duration: string;
  /** Label sent with the Meta `ViewContent` event fired on first play. */
  trackingName: string;
  /** "light" for cream pages: white card, ink heading. */
  tone?: "dark" | "light";
};

/**
 * Compact poster-first video card for the FAQ answers on the post-booking
 * pages. Same loading rule as VslPlayer: nothing is fetched until play.
 * Starting one pauses any other playing video so two never talk at once.
 */
export function FaqVideo({ src, poster, question, duration, trackingName, tone = "dark" }: Props) {
  const light = tone === "light";
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  function play() {
    const video = videoRef.current;
    if (!video) return;
    setStarted(true);
    trackMeta("ViewContent", { content_name: trackingName, content_type: "video" });
    void video.play().catch(() => {
      /* Autoplay blocked - native controls are visible, let the user retry. */
    });
  }

  function pauseOthers() {
    document.querySelectorAll("video").forEach((v) => {
      if (v !== videoRef.current && !v.paused) v.pause();
    });
  }

  return (
    <div
      className={
        light
          ? "flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-black/[0.08] bg-white transition-shadow duration-300 hover:shadow-[0_18px_44px_-24px_rgba(17,60,45,0.35)]"
          : "card flex h-full flex-col overflow-hidden"
      }
    >
      <div className="relative bg-black">
        <video
          ref={videoRef}
          className="block aspect-video w-full"
          poster={poster}
          preload="none"
          playsInline
          controls={started}
          title={question}
          onPlay={() => {
            setStarted(true);
            pauseOthers();
          }}
        >
          <source src={src} type="video/mp4" />
          Your browser doesn&apos;t support embedded video.{" "}
          <a href={src}>Download the video</a> instead.
        </video>

        {!started && (
          <button
            type="button"
            onClick={play}
            aria-label={`Play video: ${question}`}
            className="group absolute inset-0 grid place-items-center bg-black/30 transition-colors duration-300 hover:bg-black/40"
          >
            <span className="grid h-14 w-14 place-items-center rounded-full bg-[color:var(--color-domigreen)] shadow-[0_14px_40px_-12px_rgba(1,232,144,0.7)] transition-transform duration-300 group-hover:scale-105">
              <svg viewBox="0 0 24 24" className="ml-0.5 h-6 w-6" aria-hidden>
                <path d="M8 5.5v13l11-6.5-11-6.5z" fill="var(--color-charcoal)" />
              </svg>
            </span>
            <span className="absolute bottom-3 right-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-medium text-white">
              {duration}
            </span>
          </button>
        )}
      </div>

      <h3
        className={`p-6 text-lg leading-snug ${
          light ? "font-medium tracking-tight text-[color:var(--color-ink)]" : "font-[600] text-[color:var(--color-glacier)]"
        }`}
      >
        {question}
      </h3>
    </div>
  );
}
