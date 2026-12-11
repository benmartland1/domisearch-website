"use client";

import { Cta } from "./Cta";
import { MobileCollapse } from "./Mobile";

/**
 * The single programme card on the vertical pages: the programme and its
 * exclusivity on the left, what you get on the right. No price is published;
 * it is scoped on a call.
 */

export type PricingPlan = {
  name: string;
  /** Rendered as a pill floating over the card's top edge, not inside it. */
  label: string;
  tagline: string;
  blocks: readonly { heading: string; items: readonly string[] }[];
  /** The exclusivity note under the term. */
  territory: string;
};

export function PricingCard({ plan, href }: { plan: PricingPlan; href: string }) {
  return (
    /* Not overflow-hidden: the floating label hangs past the top edge. */
    <div className="relative rounded-2xl border-2 border-[color:var(--color-domigreen)] bg-white p-6 shadow-[0_34px_70px_-30px_rgba(1,232,144,0.45)] sm:p-10">
      <span className="absolute left-6 top-0 inline-flex max-w-[calc(100%-3rem)] -translate-y-1/2 items-center rounded-full bg-[color:var(--color-domigreen)] px-3.5 py-1.5 text-[10px] font-bold uppercase leading-tight tracking-[0.16em] text-[color:var(--color-charcoal)] shadow-[0_6px_18px_-6px_rgba(1,232,144,0.9)] sm:left-10">
        {plan.label}
      </span>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-0">
        {/* ---- The programme ---- */}
        <div className="flex flex-col lg:pr-12">
          <h3 className="mt-2 text-[19px] font-medium tracking-tight text-[color:var(--color-ink)] sm:mt-0 sm:text-[21px]">
            {plan.name}
          </h3>

          {/* No published price: the programme is scoped to the territory on a call. */}
          <p className="mt-5 text-[clamp(1.9rem,4.4vw,2.4rem)] font-bold leading-[1.05] tracking-[-0.04em] text-[color:var(--color-ink)]">
            Scoped on a call
          </p>
          <p className="mt-2.5 text-[12px] font-semibold text-[color:var(--color-ink-3)]">
            Priced to your territory and scope. 3 month minimum term (6 recommended), then rolling monthly. No setup fees.
          </p>

          <div aria-hidden className="mt-6 border-t border-black/[0.07]" />

          <p className="mt-5 text-[16px] font-medium leading-snug tracking-tight text-[color:var(--color-pine)]">
            {plan.tagline}
          </p>
          <p className="mt-4 rounded-xl bg-[color:var(--color-pine)]/[0.08] px-3.5 py-3 text-[13px] font-semibold leading-relaxed text-[color:var(--color-pine)]">
            {plan.territory}
          </p>

          <div aria-hidden className="hidden grow lg:block" />
          <Cta href={href} className="mt-7 w-full" />
        </div>

        {/* ---- What you get ---- */}
        <div className="border-t border-black/[0.07] pt-6 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
          <MobileCollapse label="See what&apos;s included" closeLabel="Hide details">
            <div className="grid gap-8 md:grid-cols-2 md:gap-10">
              {plan.blocks.map((block) => (
                <div key={block.heading}>
                  <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[color:var(--color-ink-3)]">
                    <span
                      aria-hidden
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--color-domigreen)]"
                    />
                    {block.heading}
                  </p>
                  <ul className="mt-4 space-y-3">
                    {block.items.map((f) => (
                      <li
                        key={f}
                        className="flex gap-2.5 text-[14px] leading-[1.45] text-[color:var(--color-ink-2)]"
                      >
                        <span
                          aria-hidden
                          className="mt-px flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[color:var(--color-domigreen)]/15"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            className="h-[11px] w-[11px] text-[color:var(--color-pine)]"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="m5 13 4 4L19 7" />
                          </svg>
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </MobileCollapse>
        </div>
      </div>
    </div>
  );
}
