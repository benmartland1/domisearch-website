import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ReviewsCarousel } from "@/components/home/ReviewsCarousel";
import { ArrowUpRight } from "@/components/Icons";
import { site } from "@/lib/site";
import { getTrustpilotReviewCount, trustpilotReviews } from "@/lib/trustpilot";

/*
 * Shared pieces of the light post-booking pages (/call-booked and
 * /recruitment-call-booked), in the main site's cream branding. Both routes
 * are bare (no global nav), so the page supplies its own .ds-site surface.
 */

export const BOOKED_THEME_COLOR = "#f8f7f1";

/** Anchor on the first next step - the "Add to Google Calendar" fallback scrolls here. */
export const INBOX_STEP_ID = "check-your-inbox";

export type NextStep = { id: string; title: string; body: string };

export function BookedPage({ children }: { children: ReactNode }) {
  return (
    <div
      data-surface="paper"
      className="ds-site min-h-screen overflow-x-clip bg-[color:var(--color-paper)] text-[color:var(--color-ink-2)]"
    >
      {children}
    </div>
  );
}

/** Logo, tick, "You're booked" headline and confirmation line; the video goes in `children`. */
export function BookedHero({
  firstName,
  bookedTime,
  children,
}: {
  firstName: string | null;
  bookedTime: string | null;
  children: ReactNode;
}) {
  return (
    <section className="relative">
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-backdrop-light" />

      <header className="relative mx-auto flex max-w-7xl items-center px-6 py-7 lg:px-10">
        <Link href="/" aria-label="DomiSearch home" className="flex items-center">
          <Image
            src="/brand/logo-dark-2026.png"
            alt="DomiSearch"
            width={155}
            height={24}
            priority
            className="h-[22px] w-auto sm:h-6"
          />
        </Link>
      </header>

      <div className="relative mx-auto max-w-4xl px-6 pb-16 pt-2 sm:pb-24 lg:px-10">
        <div className="text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[color:var(--color-forest)]">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden>
              <path
                d="M5 12.5l4.2 4.2L19 7"
                stroke="var(--color-domigreen)"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <h1 className="mt-5 text-balance text-[clamp(2.1rem,6vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.035em] text-[color:var(--color-ink)]">
            {firstName ? (
              <>
                You&apos;re booked,{" "}
                <span className="text-[color:var(--color-ink-3)]">{firstName}.</span>
              </>
            ) : (
              "You're booked."
            )}
          </h1>

          <p className="lede mx-auto mt-4 max-w-xl text-pretty text-[17px] leading-relaxed text-[color:var(--color-ink-2)] sm:text-[19px]">
            {bookedTime ? (
              <>
                Your call is confirmed for{" "}
                <strong className="font-medium text-[color:var(--color-ink)]">{bookedTime}</strong>
                , and the calendar invite is on its way.
              </>
            ) : (
              <>Your call is confirmed and the calendar invite is on its way.</>
            )}{" "}
            One thing before we speak &mdash; watch the short video below.
          </p>
        </div>

        {children}
      </div>
    </section>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[color:var(--color-pine)]">
      <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--color-pine)]" />
      {children}
    </span>
  );
}

export function NextSteps({ steps }: { steps: NextStep[] }) {
  return (
    <section className="border-t border-black/[0.07]">
      <div className="mx-auto max-w-5xl px-6 py-16 sm:py-24 lg:px-10">
        <div className="text-center">
          <SectionLabel>What happens next</SectionLabel>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {steps.map((step, i) => (
            <div
              key={step.title}
              id={step.id}
              className="h-full rounded-[1.5rem] border border-black/[0.08] bg-white p-7"
            >
              <div className="text-3xl font-bold tracking-tight text-[color:var(--color-forest)]">
                0{i + 1}
              </div>
              <h3 className="mt-5 text-lg font-medium tracking-tight text-[color:var(--color-ink)]">
                {step.title}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[color:var(--color-ink-2)]">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * The homepage's forest review band and full-text Trustpilot carousel. The
 * band styles are scoped to `.ds-site.ds-home .ds-page`, hence the wrappers.
 */
export async function ReviewsBand() {
  const reviewCount = await getTrustpilotReviewCount();
  return (
    <div className="ds-site ds-home">
      <div className="ds-page">
        <section className="ds-reviews ds-section ds-wrap ds-band-dark" aria-labelledby="reviews-heading">
          <div className="ds-voices-header">
            <div>
              <span className="ds-eyebrow">In our clients&rsquo; words</span>
              <h2 id="reviews-heading">
                What our <br />
                clients say.
              </h2>
            </div>
            <a className="ds-review-source" href={site.trustpilot} target="_blank" rel="noopener noreferrer">
              <strong>
                {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
              </strong>
              <span>
                Read them on Trustpilot <ArrowUpRight />
              </span>
            </a>
          </div>
          <ReviewsCarousel reviews={trustpilotReviews} />
        </section>
      </div>
    </div>
  );
}

export function BookedFooter() {
  return (
    <footer className="mx-auto max-w-3xl px-6 py-16 text-center lg:px-10">
      <p className="text-sm leading-relaxed text-[color:var(--color-ink-3)]">
        Need to move the call? Use the reschedule link in your confirmation email, or reply to it
        directly &mdash; it comes straight to {site.founder}.
      </p>
      <a
        href={`mailto:${site.email}`}
        className="mt-4 inline-block text-sm font-semibold text-[color:var(--color-pine)] hover:underline"
      >
        {site.email}
      </a>
    </footer>
  );
}
