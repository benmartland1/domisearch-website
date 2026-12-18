import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "@/components/Icons";

/**
 * Serializers for the richer body blocks defined in
 * sanity/schemaTypes/richBlocks.ts, plus the table.
 *
 * All of it is server-rendered HTML and CSS: no client JavaScript and no chart
 * library. Every figure a chart shows is real text in the page, so it can be
 * read by a screen reader, copied, and crawled. Styles live in the "Article
 * blocks" section of app/globals.css.
 */

const nf = new Intl.NumberFormat("en-GB");
const fmt = (n: number) => nf.format(n);
const share = (value: number, total: number) =>
  total > 0 ? `${((value / total) * 100).toFixed(1).replace(/\.0$/, "")}%` : "";

/** Internal paths use next/link; anything else opens in a new tab. */
function SmartLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

// ---------------------------------------------------------------------------
// Inline text: table cells are plain strings, with [text](href) and **bold**.
// ---------------------------------------------------------------------------

const INLINE = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;

export function inlineText(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const match of text.matchAll(INLINE)) {
    const index = match.index ?? 0;
    if (index > last) out.push(text.slice(last, index));
    if (match[1] !== undefined) {
      const href = match[2];
      out.push(
        href.startsWith("/") ? (
          <Link key={key++} href={href}>
            {match[1]}
          </Link>
        ) : (
          <a key={key++} href={href}>
            {match[1]}
          </a>
        ),
      );
    } else {
      out.push(<strong key={key++}>{match[3]}</strong>);
    }
    last = index + match[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** The same string with the link and bold syntax removed. */
export function stripInline(text: string): string {
  return text.replace(INLINE, (_m, linkText, _href, bold) => linkText ?? bold ?? "");
}

// ---------------------------------------------------------------------------
// Table
// ---------------------------------------------------------------------------

export type TableValue = {
  caption?: string;
  header?: string[];
  rows?: { cells?: string[] }[];
  numeric?: boolean;
  layout?: "scroll" | "stacked";
  note?: string;
};

export function ArticleTable({ value }: { value: TableValue }) {
  const header = value.header ?? [];
  const rows = value.rows ?? [];
  // A row whose first cell is bold is a totals row.
  const isTotal = (cells: string[]) => /^\*\*.+\*\*$/.test((cells[0] ?? "").trim());

  return (
    <div className="table-wrap" data-layout={value.layout ?? "scroll"}>
      <div className="table-scroll" tabIndex={0} role="region" aria-label={value.caption ?? "Table"}>
        <table data-numeric={value.numeric ? "" : undefined}>
          {value.caption ? <caption className="sr-only">{value.caption}</caption> : null}
          <thead>
            <tr>
              {header.map((cell, i) => (
                <th key={i} scope="col">
                  {inlineText(cell)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => {
              const cells = row.cells ?? [];
              return (
                <tr key={r} data-total={isTotal(cells) ? "" : undefined}>
                  {cells.map((cell, c) =>
                    c === 0 ? (
                      <th key={c} scope="row" data-label={stripInline(header[c] ?? "")}>
                        {inlineText(cell)}
                      </th>
                    ) : (
                      <td key={c} data-label={stripInline(header[c] ?? "")}>
                        {inlineText(cell)}
                      </td>
                    ),
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {value.note ? <p className="table-note">{value.note}</p> : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Key facts
// ---------------------------------------------------------------------------

export type KeyFactsValue = { title?: string; items?: { label?: string; text?: string }[] };

export function KeyFacts({ value }: { value: KeyFactsValue }) {
  const items = (value.items ?? []).filter((i) => i.label || i.text);
  if (items.length === 0) return null;
  return (
    <section className="kf" aria-labelledby="key-facts">
      <h2 id="key-facts" className="kf__title">
        {value.title || "Key facts"}
      </h2>
      <ul className="kf__list">
        {items.map((item, i) => (
          <li key={i}>
            <strong>{item.label}</strong> <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Headline statistics
// ---------------------------------------------------------------------------

export type StatGridValue = {
  items?: { value?: string; label?: string; note?: string }[];
  caption?: string;
};

export function StatGrid({ value }: { value: StatGridValue }) {
  const items = (value.items ?? []).filter((i) => i.value);
  if (items.length === 0) return null;
  return (
    <figure className="stats">
      <dl className="stats__grid" data-count={items.length}>
        {items.map((item, i) => (
          <div key={i}>
            <dt>{item.label}</dt>
            <dd className="stats__value">{item.value}</dd>
            {item.note ? <dd className="stats__note">{item.note}</dd> : null}
          </div>
        ))}
      </dl>
      {value.caption ? <figcaption className="stats__caption">{value.caption}</figcaption> : null}
    </figure>
  );
}

// ---------------------------------------------------------------------------
// Charts
// ---------------------------------------------------------------------------

type ChartRow = { label?: string; note?: string; values?: number[]; total?: number };

export type ChartValue = {
  variant?: "bars" | "panels" | "stacked" | "heatmap";
  title?: string;
  description?: string;
  series?: string[];
  seriesTotals?: number[];
  rows?: ChartRow[];
  max?: number;
  footnote?: string;
};

/** A bar's length as a CSS width. Zero draws nothing; anything else is visible. */
function barWidth(value: number, scale: number): CSSProperties {
  if (!value || scale <= 0) return { width: 0 };
  const pct = Math.min(100, (value / scale) * 100);
  return { width: `max(3px, ${pct.toFixed(2)}%)` };
}

function Legend({ series }: { series: string[] }) {
  return (
    <ul className="chart__legend">
      {series.map((name, i) => (
        <li key={name}>
          <i data-s={i} aria-hidden="true" />
          {name}
        </li>
      ))}
    </ul>
  );
}

function BarsChart({ value }: { value: ChartValue }) {
  const series = value.series ?? [];
  const rows = value.rows ?? [];
  const fallback = value.max ?? Math.max(1, ...rows.flatMap((r) => r.values ?? []));
  return (
    <>
      {series.length > 1 ? <Legend series={series} /> : null}
      <div className="chart__rows">
        {rows.map((row, r) => {
          const scale = row.total ?? fallback;
          return (
            <div className="chart__row" key={r}>
              <div className="chart__label">
                {row.label}
                {row.note ? <small>{row.note}</small> : null}
              </div>
              <div className="chart__bars">
                {(row.values ?? []).map((v, i) => (
                  <div
                    className="chart__bar"
                    key={i}
                    data-tip={`${series[i] ?? row.label}: ${fmt(v)}${
                      row.total ? ` of ${fmt(row.total)} (${share(v, row.total)})` : ""
                    }`}
                  >
                    <span className="sr-only">{series[i]}: </span>
                    <span className="chart__track" aria-hidden="true">
                      <i data-s={i} style={barWidth(v, scale)} />
                    </span>
                    <span className="chart__value">
                      {fmt(v)}
                      {row.total ? <small> of {fmt(row.total)}</small> : null}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function PanelsChart({ value }: { value: ChartValue }) {
  const series = value.series ?? [];
  const rows = value.rows ?? [];
  const totals = value.seriesTotals ?? [];
  return (
    <div className="chart__panels" data-count={series.length}>
      {series.map((name, s) => {
        const scale = totals[s] ?? value.max ?? Math.max(1, ...rows.map((r) => r.values?.[s] ?? 0));
        return (
          <section className="chart__panel" key={name}>
            <h3 className="chart__panel-title">
              {name}
              {totals[s] ? <small>{fmt(totals[s])} answers</small> : null}
            </h3>
            {rows.map((row, r) => {
              const v = row.values?.[s] ?? 0;
              return (
                <div
                  className="chart__pbar"
                  key={r}
                  data-tip={`${row.label}: ${fmt(v)}${totals[s] ? ` of ${fmt(totals[s])} (${share(v, totals[s])})` : ""}`}
                >
                  <span className="chart__pname">{row.label}</span>
                  <span className="chart__track" aria-hidden="true">
                    <i data-s={0} style={barWidth(v, scale)} />
                  </span>
                  <span className="chart__value">{fmt(v)}</span>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}

function StackedChart({ value }: { value: ChartValue }) {
  const series = value.series ?? [];
  const rows = value.rows ?? [];
  const single = rows.length === 1;
  return (
    <>
      <div className="chart__stacks">
        {rows.map((row, r) => {
          const values = row.values ?? [];
          const total = row.total ?? values.reduce((a, b) => a + b, 0);
          return (
            <div className="chart__stackrow" key={r}>
              {!single || row.note ? (
                <div className="chart__label">
                  {!single ? row.label : null}
                  {row.note ? <small>{row.note}</small> : null}
                </div>
              ) : null}
              <div className="chart__stack" role="img" aria-label={`${row.label}: ${values
                .map((v, i) => `${series[i]} ${fmt(v)}`)
                .join(", ")}`}>
                {values.map((v, i) =>
                  v > 0 ? (
                    <span
                      key={i}
                      data-s={i}
                      style={{ flexGrow: v, flexBasis: 0 }}
                      data-tip={`${series[i]}: ${fmt(v)} of ${fmt(total)} (${share(v, total)})`}
                    >
                      {v / total >= 0.09 ? fmt(v) : null}
                    </span>
                  ) : null,
                )}
              </div>
              {single ? (
                <ul className="chart__legend chart__legend--values">
                  {series.map((name, i) => (
                    <li key={name}>
                      <i data-s={i} aria-hidden="true" />
                      <span>
                        {name}
                        <b>
                          {fmt(values[i] ?? 0)} <small>{share(values[i] ?? 0, total)}</small>
                        </b>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          );
        })}
      </div>
      {!single ? <Legend series={series} /> : null}
    </>
  );
}

function HeatmapChart({ value }: { value: ChartValue }) {
  const series = value.series ?? [];
  const rows = value.rows ?? [];
  const max = value.max ?? Math.max(1, ...rows.flatMap((r) => r.values ?? []));
  const level = (v: number) => (v <= 0 ? 0 : Math.max(1, Math.ceil((v / max) * 5)));
  return (
    <div className="table-scroll" tabIndex={0} role="region" aria-label={value.title ?? "Heatmap"}>
      <table className="chart__heat" role="table">
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">
              <span className="sr-only">Row</span>
            </th>
            {series.map((name) => (
              <th scope="col" role="columnheader" key={name}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map((row, r) => (
            <tr role="row" key={r}>
              <th scope="row" role="rowheader">
                {row.label}
                {row.note ? <small>{row.note}</small> : null}
              </th>
              {(row.values ?? []).map((v, i) => (
                <td role="cell" key={i} data-level={level(v)}>
                  {fmt(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Chart({ value }: { value: ChartValue }) {
  const variant = value.variant ?? "bars";
  return (
    <figure className={`chart chart--${variant}`}>
      <figcaption className="chart__head">
        <span className="chart__title">{value.title}</span>
        {value.description ? <span className="chart__desc">{value.description}</span> : null}
      </figcaption>
      {variant === "bars" ? <BarsChart value={value} /> : null}
      {variant === "panels" ? <PanelsChart value={value} /> : null}
      {variant === "stacked" ? <StackedChart value={value} /> : null}
      {variant === "heatmap" ? (
        <>
          <HeatmapChart value={value} />
          <div className="chart__scale" aria-hidden="true">
            <span>0</span>
            <i data-level={0} />
            <i data-level={1} />
            <i data-level={2} />
            <i data-level={3} />
            <i data-level={4} />
            <i data-level={5} />
            <span>{fmt(value.max ?? 0)}</span>
          </div>
        </>
      ) : null}
      {value.footnote ? <p className="chart__foot">{value.footnote}</p> : null}
    </figure>
  );
}

// ---------------------------------------------------------------------------
// Numbered steps
// ---------------------------------------------------------------------------

export type StepsValue = { items?: { title?: string; text?: string }[] };

export function Steps({ value }: { value: StepsValue }) {
  const items = (value.items ?? []).filter((i) => i.title);
  if (items.length === 0) return null;
  return (
    <ol className="steps">
      {items.map((item, i) => (
        <li key={i}>
          <span className="steps__num" aria-hidden="true">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div>
            <strong>{item.title}</strong>
            <p>{item.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

// ---------------------------------------------------------------------------
// Call to action
// ---------------------------------------------------------------------------

export type CtaValue = {
  eyebrow?: string;
  heading?: string;
  text?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
};

export function ArticleCta({ value }: { value: CtaValue }) {
  if (!value.heading || !value.primaryHref) return null;
  const external = !value.primaryHref.startsWith("/");
  return (
    <aside className="article-cta">
      {value.eyebrow ? <p className="article-cta__eyebrow">{value.eyebrow}</p> : null}
      <p className="article-cta__heading">{value.heading}</p>
      {value.text ? <p className="article-cta__text">{value.text}</p> : null}
      <div className="article-cta__actions">
        <SmartLink href={value.primaryHref} className="article-cta__button">
          {value.primaryLabel}
          <span aria-hidden="true">{external ? <ArrowUpRight /> : <ArrowRight />}</span>
        </SmartLink>
        {value.secondaryLabel && value.secondaryHref ? (
          <SmartLink href={value.secondaryHref} className="article-cta__link">
            {value.secondaryLabel}
          </SmartLink>
        ) : null}
      </div>
    </aside>
  );
}

// ---------------------------------------------------------------------------
// Case study card
// ---------------------------------------------------------------------------

export type CaseStudyValue = {
  eyebrow?: string;
  heading?: string;
  text?: string;
  stats?: { value?: string; label?: string }[];
  href?: string;
  linkLabel?: string;
};

export function CaseStudyCard({ value }: { value: CaseStudyValue }) {
  if (!value.heading || !value.href) return null;
  const stats = (value.stats ?? []).filter((s) => s.value);
  return (
    <aside className="cs-card">
      <div className="cs-card__copy">
        <p className="cs-card__eyebrow">{value.eyebrow || "Case study"}</p>
        <p className="cs-card__heading">{value.heading}</p>
        {value.text ? <p className="cs-card__text">{value.text}</p> : null}
        <SmartLink href={value.href} className="cs-card__link">
          {value.linkLabel || "Read the case study"}
          <span aria-hidden="true">
            <ArrowRight />
          </span>
        </SmartLink>
      </div>
      {stats.length > 0 ? (
        <dl className="cs-card__stats">
          {stats.map((s, i) => (
            <div key={i}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </aside>
  );
}
