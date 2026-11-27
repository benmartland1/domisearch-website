import type { Metadata, Viewport } from "next";
import Link from "next/link";
import Image from "next/image";
import { AddToGoogleCalendar } from "@/components/landing/AddToGoogleCalendar";
import { FaqVideo } from "@/components/landing/FaqVideo";
import { TrackSchedule } from "@/components/landing/TrackSchedule";
import { TrustpilotRating } from "@/components/landing/TrustpilotRating";
import { VslPlayer } from "@/components/landing/VslPlayer";
import { Testimonials } from "@/components/Testimonials";
import { buildGoogleCalendarUrl } from "@/lib/google-calendar";
import { businessNameFrom, firstNameFrom, formatBookedTime, one } from "@/lib/booking-params";
import { site } from "@/lib/site";

/** Dark landing page: keep the browser chrome dark. */
export const viewport: Viewport = { themeColor: "#090909", width: "device-width", initialScale: 1 };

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

const NOTE_LINE_1 = "Ex-recruiter";
const NOTE_LINE_2 = "(5 years in the industry)";

const arrowStroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/**
 * Handwritten note in the left gutter beside the VSL, arrow curling into the
 * frame towards Jake. Only on wide screens, where the gutter has room.
 */
function GutterNote() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute right-[calc(100%+4px)] top-[14%] z-20 hidden w-[290px] text-[color:var(--color-domigreen)] xl:block"
    >
      <p className="hand-note -rotate-[5deg] whitespace-nowrap text-right text-[28px]">
        {NOTE_LINE_1}
        <br />
        {NOTE_LINE_2}
      </p>
      <svg viewBox="0 0 130 80" className="-mr-10 ml-auto mt-1 block w-[150px] overflow-visible" {...arrowStroke}>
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
        {NOTE_LINE_1}
        <br />
        {NOTE_LINE_2}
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

  return (
    <div className="relative">
      {/* Fires the Meta `Schedule` conversion on load */}
      <TrackSchedule contentName="Recruitment Discovery Call" />

      <header className="mx-auto flex max-w-7xl items-center px-6 py-7 lg:px-10">
        <Link href="/" aria-label="DomiSearch home" className="flex items-center">
          <Image
            src="/brand/logo.png"
            alt="DomiSearch"
            width={178}
            height={28}
            priority
            className="logo-mark h-[22px] w-auto sm:h-7"
          />
        </Link>
      </header>

      {/* ---------- Confirmation + VSL ---------- */}
      <section className="relative mx-auto max-w-4xl px-6 pt-2 lg:px-10">
        <span
          aria-hidden
          className="glow pointer-events-none"
          style={{
            width: 760,
            height: 520,
            background: "var(--color-domigreen)",
            top: -140,
            left: "50%",
            transform: "translateX(-50%)",
            opacity: 0.16,
          }}
        />

        <div className="relative text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[color:var(--color-domigreen)]">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" aria-hidden>
              <path
                d="M5 12.5l4.2 4.2L19 7"
                stroke="var(--color-charcoal)"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <h1 className="display mt-5 text-balance text-[clamp(2.1rem,6vw,3.6rem)]">
            {firstName ? `You're booked, ${firstName}.` : "You're booked."}
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-pretty text-lg leading-relaxed text-[color:var(--color-fog)]/80">
            {bookedTime ? (
              <>
                Your call is confirmed for{" "}
                <strong className="font-[600] text-[color:var(--color-glacier)]">
                  {bookedTime}
                </strong>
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
            title="A message from Jake Duffy, co-founder of DomiSearch, before your call"
            trackingName="Recruitment Thank You VSL"
          />
        </div>

        <div className="mt-10">
          <AddToGoogleCalendar href={calendarUrl} fallbackTargetId={INBOX_STEP_ID} />
        </div>
      </section>

      {/* ---------- FAQ videos ---------- */}
      <section className="mx-auto mt-24 max-w-5xl px-6 lg:px-10">
        <div className="text-center">
          <h2 className="eyebrow">Your questions, answered</h2>
          <p className="mx-auto mt-5 max-w-2xl text-balance text-2xl font-[500] leading-snug tracking-tight text-[color:var(--color-glacier)] sm:text-3xl">
            What recruitment firms ask us before the call.
          </p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {FAQ_VIDEOS.map((faq, i) => (
            <FaqVideo
              key={faq.slug}
              src={`${MEDIA}/${faq.slug}.mp4`}
              poster={`${MEDIA}/${faq.slug}-poster.jpg`}
              question={faq.question}
              duration={faq.duration}
              trackingName={`Recruitment FAQ ${i + 1}`}
            />
          ))}
        </div>
      </section>

      {/* ---------- What happens next ---------- */}
      <section className="mx-auto mt-24 max-w-5xl px-6 lg:px-10">
        <h2 className="eyebrow text-center">What happens next</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {NEXT_STEPS.map((step, i) => (
            <div key={step.title} id={step.id} className="card h-full p-7">
              <div className="display text-3xl text-[color:var(--color-domigreen)]">
                0{i + 1}
              </div>
              <h3 className="mt-5 text-lg font-[600] text-[color:var(--color-glacier)]">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[color:var(--color-fog)]/75">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Proof: Trustpilot + testimonials ---------- */}
      <section className="mx-auto mt-24 max-w-3xl px-6 lg:px-10">
        <TrustpilotRating />
      </section>

      <Testimonials tone="dark" />

      <footer className="mx-auto mt-28 max-w-3xl px-6 pb-24 text-center lg:px-10">
        <p className="text-sm leading-relaxed text-[color:var(--color-fog)]/60">
          Need to move the call? Use the reschedule link in your confirmation email, or reply to it
          directly &mdash; it comes straight to {site.founder}.
        </p>
        <a
          href={`mailto:${site.email}`}
          className="mt-4 inline-block text-sm font-medium text-[color:var(--color-domigreen)] hover:underline"
        >
          {site.email}
        </a>
      </footer>
    </div>
  );
}
