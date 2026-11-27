import type { Metadata, Viewport } from "next";
import Link from "next/link";
import Image from "next/image";
import { AddToGoogleCalendar } from "@/components/landing/AddToGoogleCalendar";
import { FaqVideo } from "@/components/landing/FaqVideo";
import { TrackSchedule } from "@/components/landing/TrackSchedule";
import { VslPlayer } from "@/components/landing/VslPlayer";
import { ReviewsCarousel } from "@/components/home/ReviewsCarousel";
import { ArrowUpRight } from "@/components/Icons";
import { buildGoogleCalendarUrl } from "@/lib/google-calendar";
import { businessNameFrom, firstNameFrom, formatBookedTime, one } from "@/lib/booking-params";
import { site } from "@/lib/site";
import { getTrustpilotReviewCount, trustpilotReviews } from "@/lib/trustpilot";

/** Cream page, matching the main site: keep the mobile browser chrome cream too. */
export const viewport: Viewport = { themeColor: "#f8f7f1", width: "device-width", initialScale: 1 };

export const metadata: Metadata = {
  title: "You're booked · DomiSearch",
  description: "Your call with DomiSearch is confirmed. Watch this before we speak.",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

const MEDIA = "/vsl/recruitment";

/** The VSL defaults to 1.15x, so the runtime shown is the time it takes to watch. */
const VSL_PLAYBACK_RATE = 1.15;
const VSL_DURATION = "2:37";

const FAQ_VIDEOS = [
  { slug: "faq-1", question: "Are hiring managers actually using AI to find recruiters?", duration: "1:46" },
  { slug: "faq-2", question: "How do we get recommended by ChatGPT?", duration: "0:56" },
  { slug: "faq-3", question: "Isn't this just SEO?", duration: "0:56" },
  { slug: "faq-4", question: "What happens in the first 90 days?", duration: "0:48" },
];

/** Anchor on the first step - the "Add to Google Calendar" fallback scrolls here. */
const INBOX_STEP_ID = "check-your-inbox";

const NEXT_STEPS = [
  {
    id: INBOX_STEP_ID,
    title: "Check your inbox",
    body: "Your calendar invite and video link are already on their way. Accept it now so the slot is held.",
  },
  {
    id: "watch-the-videos",
    title: "Watch the videos above",
    body: "The short one first, then whichever questions matter most to you. It means the 30 minutes we have together go on your firm, not on the basics.",
  },
  {
    id: "know-your-competitors",
    title: "Have your competitors in mind",
    body: "We'll check how you show up in ChatGPT and Google against the agencies you lose placements to. Two or three names makes it far more useful.",
  },
];

const NOTE = "Ex-recruiter";

const arrowStroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/**
 * Handwritten note in the left gutter beside the VSL, arrow curling towards
 * the frame and stopping short of it. Only on wide screens, where the gutter has room.
 */
function GutterNote() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute right-[calc(100%+28px)] top-[16%] z-20 hidden w-[200px] text-[color:var(--color-forest)] xl:block"
    >
      <p className="hand-note -rotate-[5deg] whitespace-nowrap text-right text-[28px]">
        {NOTE}
      </p>
      <svg viewBox="0 0 130 80" className="-mr-[34px] ml-auto mt-1 block w-[120px] overflow-visible" {...arrowStroke}>
        <path d="M24 6c-6 28 14 52 54 58 16 2 30 0 44-5" />
        <path d="M108 50l14 9-13 10" />
      </svg>
    </div>
  );
}

/**
 * The same note drawn on the poster itself for narrower screens, where there
 * is no gutter. It disappears once the video starts.
 */
function PosterNote() {
  return (
    <div className="absolute left-[4%] top-[5%] text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] xl:hidden">
      <p className="hand-note -rotate-[5deg] text-[clamp(17px,3.6vw,30px)]">
        {NOTE}
      </p>
      <svg
        viewBox="0 0 150 60"
        className="ml-[18%] mt-1 block w-[clamp(70px,16vw,170px)] overflow-visible"
        {...arrowStroke}
      >
        <path d="M6 4c6 26 34 44 132 44" />
        <path d="M126 38l13 10-13 9" />
      </svg>
    </div>
  );
}

export default async function RecruitmentCallBookedPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const firstName = firstNameFrom(
    one(params.invitee_first_name),
    one(params.invitee_full_name),
  );
  const bookedTime = formatBookedTime(one(params.event_start_time));

  const calendarUrl = buildGoogleCalendarUrl({
    startRaw: one(params.event_start_time),
    endRaw: one(params.event_end_time),
    businessName: businessNameFrom(
      one(params.business_name),
      one(params.company),
      one(params.company_name),
    ),
    meetingUrl: one(params.location) ?? one(params.event_location) ?? null,
  });

  const reviewCount = await getTrustpilotReviewCount();

  return (
    <div
      data-surface="paper"
      className="ds-site min-h-screen overflow-x-clip bg-[color:var(--color-paper)] text-[color:var(--color-ink-2)]"
    >
      {/* Fires the Meta `Schedule` conversion on load */}
      <TrackSchedule contentName="Recruitment Discovery Call" />

      {/* ---------- Confirmation + VSL ---------- */}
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

        <div className="relative mx-auto max-w-4xl px-6 pb-16 pt-2 lg:px-10 sm:pb-24">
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

          <div className="relative mt-7">
            <GutterNote />
            <VslPlayer
              src={`${MEDIA}/vsl.mp4`}
              poster={`${MEDIA}/vsl-poster.jpg`}
              duration={VSL_DURATION}
              playbackRate={VSL_PLAYBACK_RATE}
              showPill={false}
              posterOverlay={<PosterNote />}
              tone="light"
              title="A message from Jake Duffy, co-founder of DomiSearch, before your call"
              trackingName="Recruitment Thank You VSL"
            />
          </div>

          <div className="mt-10">
            <AddToGoogleCalendar href={calendarUrl} fallbackTargetId={INBOX_STEP_ID} tone="light" />
          </div>
        </div>
      </section>

      {/* ---------- FAQ videos ---------- */}
      <section className="border-t border-black/[0.07] bg-[color:var(--color-paper-2)]/50">
        <div className="mx-auto max-w-5xl px-6 py-16 sm:py-24 lg:px-10">
          <div className="text-center">
            <SectionLabel>Your questions, answered</SectionLabel>
            <h2 className="mx-auto mt-4 max-w-2xl text-balance text-[clamp(1.8rem,4vw,2.8rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[color:var(--color-ink)]">
              What recruitment firms ask us{" "}
              <span className="text-[color:var(--color-ink-3)]">before the call</span>
            </h2>
          </div>
          <div className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-2">
            {FAQ_VIDEOS.map((faq, i) => (
              <FaqVideo
                key={faq.slug}
                src={`${MEDIA}/${faq.slug}.mp4`}
                poster={`${MEDIA}/${faq.slug}-poster.jpg`}
                question={faq.question}
                duration={faq.duration}
                trackingName={`Recruitment FAQ ${i + 1}`}
                tone="light"
              />
            ))}
          </div>
        </div>
      </section>

      {/* ---------- What happens next ---------- */}
      <section className="border-t border-black/[0.07]">
        <div className="mx-auto max-w-5xl px-6 py-16 sm:py-24 lg:px-10">
          <div className="text-center">
            <SectionLabel>What happens next</SectionLabel>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {NEXT_STEPS.map((step, i) => (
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

      {/* ---------- Reviews: the homepage's forest band and full-text carousel ---------- */}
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
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[color:var(--color-pine)]">
      <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--color-pine)]" />
      {children}
    </span>
  );
}
