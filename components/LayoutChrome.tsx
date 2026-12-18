"use client";

import { usePathname } from "next/navigation";

/**
 * Renders the global site chrome (header/footer/padding) on normal routes,
 * and nothing - a bare full-bleed surface - on dedicated landing pages that
 * must have no nav and no competing links (e.g. paid-traffic lead magnets).
 *
 * Header/Footer are passed in as already-server-rendered nodes so they stay
 * server components; this wrapper only decides whether to include them.
 */
const BARE_ROUTES = [
  "/ai-visibility-report",
  "/aesthetics",
  "/ai-visibility-roadmap",
  "/taxd-case-study",
  // Post-booking page: no nav, nothing competing with the VSL.
  "/call-booked",
  "/recruitment-call-booked",
  // Vertical landing pages — cream surfaces with their own light nav, so the
  // dark global header would clash.
  "/recruitment",
  "/accountants",
  "/healthcare",
  // The AEO service page uses the homepage's own ticker, nav and footer.
  "/services/aeo",
  // "Our approach" is built the same way as the AEO page.
  "/methodology",
  // The audit page is built the same way as the AEO and approach pages.
  "/visibility-audit",
  // Sanity Studio renders its own full-viewport UI.
  "/studio",
  // The onboarding questionnaire, served on onboarding.domisearch.com. It has
  // its own chrome and must have nothing competing with the current question.
  "/onboarding",
];

export function LayoutChrome({
  header,
  footer,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // The homepage is the approved design with its own banner, nav and footer.
  const bare =
    pathname === "/" ||
    BARE_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));

  if (bare) {
    return <main className="relative z-10">{children}</main>;
  }

  return (
    <div className="ds-site" data-surface="paper">
      {header}
      <main className="relative z-10">{children}</main>
      {footer}
    </div>
  );
}
