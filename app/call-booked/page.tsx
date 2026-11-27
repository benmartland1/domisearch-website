import type { Metadata , Viewport } from "next";
import { AddToGoogleCalendar } from "@/components/landing/AddToGoogleCalendar";
import { TrackSchedule } from "@/components/landing/TrackSchedule";
import { VslPlayer } from "@/components/landing/VslPlayer";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import {
  BOOKED_THEME_COLOR,
  BookedFooter,
  BookedHero,
  BookedPage,
  INBOX_STEP_ID,
  NextSteps,
  ReviewsBand,
  SectionLabel,
  type NextStep,
} from "@/components/booked/BookedLight";
import { getFeaturedCaseStudies } from "@/lib/case-studies";
import { buildGoogleCalendarUrl } from "@/lib/google-calendar";
import { businessNameFrom, firstNameFrom, formatBookedTime, one } from "@/lib/booking-params";
import { site } from "@/lib/site";

/** Cream page, matching the main site: keep the mobile browser chrome cream too. */
export const viewport: Viewport = { themeColor: BOOKED_THEME_COLOR, width: "device-width", initialScale: 1 };

export const metadata: Metadata = {
  title: "You're booked · DomiSearch",
  description: "Your call with DomiSearch is confirmed. Watch this before we speak.",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

const VSL_SRC = "/vsl/thank-you-vsl.mp4";
const VSL_POSTER = "/vsl/thank-you-vsl-poster.jpg";
const VSL_DURATION = "1:31";

const NEXT_STEPS: NextStep[] = [
  {
    id: INBOX_STEP_ID,
    title: "Check your inbox",
    body: "Your calendar invite and video link are already on their way. Accept it now so the slot is held.",
  },
  {
    id: "watch-the-video",
    title: "Watch the video above",
    body: "Ninety seconds on how the call runs and what we'll cover. It makes the 30 minutes we have together count.",
  },
  {
    id: "know-your-competitors",
    title: "Have your competitors in mind",
    body: "We'll run a check of how you show up in ChatGPT and Google against the firms you're up against. Knowing two or three names makes it far more useful.",
  },
];

export default async function ThankYouPage({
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

  // Calendly's redirect carries no join link today, so `location` is read
  // defensively - the description falls back to "it's in your email" without it.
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

  const [featuredCaseStudy] = getFeaturedCaseStudies(1);

  return (
    <BookedPage>
      {/* Fires the Meta `Schedule` conversion on load */}
      <TrackSchedule contentName="Discovery Call" />

      <BookedHero firstName={firstName} bookedTime={bookedTime}>
        <div className="relative mt-8">
          <VslPlayer
            src={VSL_SRC}
            poster={VSL_POSTER}
            duration={VSL_DURATION}
            tone="light"
            title={`A message from ${site.founder} before your call`}
            trackingName="Thank You VSL"
          />
        </div>

        <div className="mt-10">
          <AddToGoogleCalendar href={calendarUrl} fallbackTargetId={INBOX_STEP_ID} tone="light" />
        </div>
      </BookedHero>

      <NextSteps steps={NEXT_STEPS} />

      {/* ---------- Proof: case study ---------- */}
      {featuredCaseStudy && (
        <section className="border-t border-black/[0.07] bg-[color:var(--color-paper-2)]/50">
          <div className="mx-auto max-w-7xl px-6 py-16 sm:py-24 lg:px-10">
            <div className="text-center">
              <SectionLabel>While you wait</SectionLabel>
              <h2 className="mx-auto mt-4 max-w-2xl text-balance text-[clamp(1.8rem,4vw,2.8rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[color:var(--color-ink)]">
                Here&apos;s what this looks like{" "}
                <span className="text-[color:var(--color-ink-3)]">when it works</span>
              </h2>
            </div>
            <div className="mt-10 sm:mt-12">
              <CaseStudyCard caseStudy={featuredCaseStudy} variant="featured" />
            </div>
          </div>
        </section>
      )}

      <ReviewsBand />
      <BookedFooter />
    </BookedPage>
  );
}
