import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@/components/Icons";
import { CTA } from "@/components/CTA";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { ResultCaseStudyCard } from "@/components/ResultCaseStudyCard";
import { SiteNav } from "@/components/SiteNav";
import { Ticker } from "@/components/home/Ticker";
import { RESULTS } from "@/content/results";
import { serviceSchema, faqSchema, breadcrumbSchema } from "@/lib/schema";
import { site } from "@/lib/site";

/*
 * The AI search visibility audit page. Built like /services/aeo and
 * /methodology: the homepage's ticker, nav, footer and section classes
 * (components/home/approved.css), so it is a bare route in LayoutChrome.
 *
 * The sample audit is FICTIONAL and must stay labelled as fictional wherever
 * it appears: Firm A, B and C are not real businesses and the table is not a
 * record of real answers. Do not add figures, prices or client names to it.
 * No pricing anywhere on this page.
 */

export const viewport: Viewport = {
  themeColor: "#f8f7f1",
  width: "device-width",
  initialScale: 1,
};

// The root layout appends " · DomiSearch".
const TITLE = "AI Search Visibility Audit and Sample Report";
const DESCRIPTION =
  "See what an AI search audit covers, read a sample report and find out what we can check together on a free 30-minute call with DomiSearch.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/visibility-audit" },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_GB",
    title: "What does an AI search visibility audit include?",
    description: DESCRIPTION,
    url: "/visibility-audit",
    images: [
      {
        url: "/brand/og-visibility-audit.png",
        width: 1200,
        height: 630,
        alt: "AI search visibility audit: a sample report from DomiSearch",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "What does an AI search visibility audit include?",
    description: DESCRIPTION,
    images: ["/brand/og-visibility-audit.png"],
  },
};

const ENGINES = [
  { name: "ChatGPT", icon: "/engines/openai.svg" },
  { name: "Gemini", icon: "/engines/gemini.svg" },
  { name: "Perplexity", icon: "/engines/perplexity.svg" },
  { name: "Claude", icon: "/engines/claude.svg" },
  { name: "Google AI Overviews", icon: "/engines/google.svg" },
];

const FACTS = [
  {
    title: "Start with a buyer question",
    body: "Bring us a service, a market and the kind of enquiry you want more of.",
  },
  {
    title: "Check the recommendation",
    body: "A business can appear in an answer as a supplier, an example, a source of information or an option the buyer should rule out.",
  },
  {
    title: "See the evidence",
    body: "We look at the pages behind the answer and show you where the information is useful, incomplete or out of date.",
  },
  {
    title: "Meet us for 30 minutes",
    body: "The first call is free. If there’s a fit, we can take you through a deeper audit and a proposed 90-day plan.",
  },
];

const CALL_STEPS = [
  {
    title: "You tell us about a client you’d happily work with again",
    body: "What were they trying to do when they first called you? Where did they need help? Was there anything about the job that ruled out most of the alternatives?",
  },
  {
    title: "We turn that into the question a buyer would ask",
    body: "The more specific the situation, the more useful the check. We’ll agree the wording with you so it sounds like something a client would actually type.",
  },
  {
    title: "We check it together",
    body: "We can see whether your business appears, which other names come up and whether the reasons given for choosing them stand up when we open the sources.",
  },
];

type Standing = "partial" | "absent" | "none";

// FICTIONAL sample. See the note at the top of this file.
const SAMPLE_ROWS: {
  platform: string;
  icon: string;
  firms: string[];
  standing: Standing;
  standingLabel: string;
  evidence: string;
}[] = [
  {
    platform: "ChatGPT",
    icon: "/engines/openai.svg",
    firms: ["Firm B", "Firm C"],
    standing: "absent",
    standingLabel: "Not named",
    evidence: "Firm B’s story about a first finance director appointment.",
  },
  {
    platform: "Gemini",
    icon: "/engines/gemini.svg",
    firms: ["Firm A", "Firm B"],
    standing: "partial",
    standingLabel: "Named, interim work only",
    evidence: "Firm A’s regional page. The answer only describes its interim work.",
  },
  {
    platform: "Perplexity",
    icon: "/engines/perplexity.svg",
    firms: ["Firm C"],
    standing: "absent",
    standingLabel: "Not named",
    evidence: "A manufacturing directory and a partner biography.",
  },
  {
    platform: "Claude",
    icon: "/engines/claude.svg",
    firms: ["Firm B"],
    standing: "absent",
    standingLabel: "Not named",
    evidence: "No source link is visible for the claim about sale preparation.",
  },
  {
    platform: "Google AI Overviews",
    icon: "/engines/google.svg",
    firms: [],
    standing: "none",
    standingLabel: "Nothing to assess",
    evidence: "Record this separately from an answer that left Firm A out.",
  },
];

const INVESTIGATE = [
  {
    title: "The questions your clients ask",
    body: "We agree which services, locations and types of client matter most. We use sales conversations and real briefs where available. We separate questions that name you from those that give an AI tool a free choice of suppliers.",
    why: "A named question tells us whether the description is accurate. An open question tells us whether a buyer might discover you in the first place.",
  },
  {
    title: "The answers and the pages behind them",
    body: "We record the date, platform, question, businesses named and the wording that matters to the buyer. When links are available, we open them. We also distinguish pages an engine consulted from links it displayed alongside a claim.",
    why: "A link to a homepage may confirm a company exists while offering little support for a claim about specialist experience. Where the evidence is missing, we flag what we couldn’t verify.",
  },
  {
    title: "Access and website checks",
    body: "We check whether the relevant pages are accessible, whether the site consistently describes the business and whether a visitor can follow a clear route from a service to supporting evidence. We review indexing, page structure, internal links and technical settings where access allows.",
    why: "If a key page is blocked, the developer needs a precise URL and a way to confirm the fix. If the page loads but says very little, the person we need first may be the consultant who delivered the work.",
  },
  {
    title: "A short list of changes in order",
    body: "An audit should help you decide which jobs to do this week and which can wait. For each recommendation, we identify the buyer question, the evidence behind the change, the page involved and how we’d check the result.",
    why: "You can see why each job is on the list, and you have a way to tell whether it helped.",
  },
];

const REVERSE = [
  {
    title: "Ask",
    body: "We put the buyer question to each platform, worded the way a client would ask it.",
  },
  {
    title: "Record",
    body: "We note the date, the platform, the businesses named and what the answer says about each of them.",
  },
  {
    title: "Open the sources",
    body: "Where an answer shows its sources, we read those pages and note what they say that yours don’t.",
  },
  {
    title: "Compare",
    body: "We set the findings against your own website and decide which gap deserves attention first.",
  },
  {
    title: "Change",
    body: "The finding becomes a specific job on a specific page, built on work you’ve actually done.",
  },
  {
    title: "Check again",
    body: "We repeat the original question and record whether the answer has changed.",
  },
];

const OPTIONS = [
  {
    name: "A self-service scan",
    learn: "Whether a tool can read a page and which issues it flags. Coverage varies by tool.",
    next: "Your team checks the findings against real buyer questions.",
  },
  {
    name: "A free discovery call",
    learn: "How your business appears in an example answer and whether deeper investigation would help.",
    next: "We agree whether there’s a useful piece of work to scope.",
    start: true,
  },
  {
    name: "A managed programme",
    learn: "Where patterns recur, which pages need work and what changes after publication.",
    next: "We agree responsibilities for research, implementation, approvals and reporting.",
  },
];

// The six areas of the programme, named as on /services/aeo.
const PROGRAMME = [
  "AI visibility and competitor baseline",
  "Buyer-question and cited-source research",
  "Technical foundations and structured data",
  "Service-page improvements",
  "Content that answers buyer questions",
  "Daily tracking, change reviews and monthly reporting",
];

const faqs = [
  {
    question: "Can you check my business if I don’t know what to ask?",
    answer:
      "Yes. Tell us about a recent enquiry you’d like to repeat. We’ll turn the client’s situation into a question and check that it sounds like something a buyer would actually ask.",
  },
  {
    question: "Do I need to give you admin access?",
    answer:
      "For an initial look at public answers and web pages, no. A deeper investigation may need access to search performance data, analytics or technical settings. We’ll explain which finding we’re trying to verify before asking for access.",
  },
  {
    question: "What do I get for free?",
    answer:
      "The first call gives you a chance to review an example and discuss what it means for your business. A full technical review, written deliverables, website changes and ongoing tracking depend on the scope we agree with you.",
  },
  {
    question: "Which AI platforms do you check?",
    answer:
      "ChatGPT, Gemini, Perplexity, Claude and Google AI Overviews. Not every platform shows an answer or its sources for every question, so we record what was and wasn’t available for each check.",
  },
  {
    question: "Is the sample audit on this page a real client?",
    answer:
      "No. Firm A, Firm B and Firm C are fictional, and so are the results in the table. The example shows how we’d turn what we find into a decision about a website. For verified results, read the case studies linked on this page.",
  },
  {
    question: "Can an audit explain exactly why a competitor appeared?",
    answer:
      "It can identify a relevant page, a stronger example or a factual difference worth investigating. The sources available to us only show part of how an answer was produced, so we separate the evidence from our interpretation.",
  },
  {
    question: "What if I get a different answer when I try it myself?",
    answer:
      "Save your version with the date, location and wording you used. We’ll compare the two and look for details that persist across checks. Sometimes the names change while the same misunderstanding about a service keeps appearing.",
  },
  {
    question: "Can you guarantee that AI platforms will recommend us after an audit?",
    answer:
      "No. No one controls what an AI platform says, and answers vary from one day to the next. An audit gives you evidence, a short list of changes in order and a way to check whether each one helped.",
  },
  {
    question: "How do you tell whether the work brings in clients?",
    answer:
      "We look at identifiable visits, relevant enquiries and what the sales team learns from buyers. If a client heard about you from a colleague and then checked your credentials in ChatGPT, both steps are worth recording.",
  },
];

function Arrow() {
  return (
    <span className="ds-arrow" aria-hidden="true">
      <ArrowUpRight />
    </span>
  );
}

function BookButton({ label = "Book a free 30-minute call" }: { label?: string }) {
  return (
    <a className="ds-button" href={site.calendly} target="_blank" rel="noopener noreferrer">
      {label} <Arrow />
    </a>
  );
}

export default function VisibilityAuditPage() {
  const caseStudies = ["international-recruitment-firm", "taxd-ai-search"]
    .map((slug) => RESULTS.find((r) => r.slug === slug))
    .filter((r): r is (typeof RESULTS)[number] => Boolean(r));

  return (
    <div className="ds-site ds-home ds-aeo ds-method ds-audit" data-surface="paper">
      <JsonLd
        data={[
          serviceSchema({
            name: "AI Search Visibility Audit",
            description:
              "An AI search visibility audit shows which businesses come up when a potential client asks who to hire, what the answer says about them and which sources it draws on, across ChatGPT, Gemini, Perplexity, Claude and Google AI Overviews.",
            url: `${site.url}/visibility-audit`,
            serviceType: "AI search visibility audit",
          }),
          faqSchema(faqs),
          breadcrumbSchema([
            { name: "Home", url: site.url },
            { name: "AI Search Visibility", url: `${site.url}/services/aeo` },
            { name: "AI search visibility audit", url: `${site.url}/visibility-audit` },
          ]),
        ]}
      />

      <div className="ds-page">
        <Ticker />
        <SiteNav />
      </div>

      <main className="ds-page">
        {/* ===== Hero + key facts ===== */}
        <section className="ds-wrap ds-aeo-hero ds-method-hero ds-audit-hero" aria-labelledby="audit-title">
          <div className="ds-aeo-hero-copy">
            <nav className="ds-audit-crumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link href="/services/aeo">AI Search Visibility</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Visibility audit</span>
            </nav>
            <span className="ds-eyebrow">AI search visibility audit</span>
            <h1 id="audit-title">
              What does an AI search visibility audit{" "}
              <span className="ds-underlined">include?</span>
            </h1>
            <p className="ds-lead">
              An AI search visibility audit shows which businesses come up when a potential client asks
              who to hire, what the answer says about them and which sources it draws on. At
              DomiSearch, we use those findings to identify the changes we’d make first and the
              questions we’d use to check whether they helped.
            </p>
            <div className="ds-actions">
              <BookButton />
              <a className="ds-text-link" href="#sample-audit">
                Read the sample audit{" "}
                <span className="ds-icon" aria-hidden="true">
                  <ArrowRight />
                </span>
              </a>
            </div>
            <p className="ds-hero-note">
              You don’t need to prepare a report or give us access to your website for the first
              conversation.
            </p>
          </div>

          <aside className="ds-method-facts" aria-labelledby="audit-facts">
            <h2 id="audit-facts" className="ds-eyebrow">
              Key facts
            </h2>
            <ul>
              {FACTS.map((f) => (
                <li key={f.title}>
                  <strong>{f.title}</strong>
                  <span>{f.body}</span>
                </li>
              ))}
            </ul>
          </aside>
        </section>

        <div className="ds-wrap">
          <div className="ds-engine-strip">
            <span>Platforms we check</span>
            <div className="ds-engines">
              {ENGINES.map((e) => (
                <span key={e.name} className="ds-engine">
                  <Image src={e.icon} alt="" width={23} height={23} />
                  {e.name}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ===== The discovery call ===== */}
        <section className="ds-section ds-wrap ds-audit-call" aria-labelledby="audit-call">
          <div className="ds-audit-call-copy">
            <span className="ds-eyebrow">The free discovery call</span>
            <h2 id="audit-call">What will we look at on the call?</h2>
            <p className="ds-lead">
              Thirty minutes, one buyer question and the answers it produces. Bring a question you’d
              like to try. If you don’t have one yet, we’ll write it with you.
            </p>

            <div className="ds-audit-sharpen" aria-label="How a starting point becomes a question worth checking">
              <div>
                <span>A useful starting point</span>
                <p>“We place finance directors.”</p>
              </div>
              <span className="ds-audit-sharpen-arrow" aria-hidden="true">
                <ArrowRight />
              </span>
              <div className="ds-audit-sharpen-better">
                <span>A much better question to check</span>
                <p>“We help family businesses appoint their first finance director before a sale.”</p>
              </div>
            </div>
            <div className="ds-actions">
              <BookButton label="Book a free 30-minute call with Ben" />
            </div>
          </div>

          <ol className="ds-method-stages ds-audit-call-steps">
            {CALL_STEPS.map((s, i) => (
              <li key={s.title} className="ds-method-stage">
                <span className="ds-method-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ===== Sample audit (fictional) ===== */}
        <section className="ds-section ds-audit-sample" id="sample-audit" aria-labelledby="audit-sample">
          <div className="ds-wrap">
            <div className="ds-audit-sample-head">
              <div>
                <span className="ds-eyebrow">Sample report</span>
                <h2 id="audit-sample">What does a sample audit look like?</h2>
              </div>
              <p className="ds-lead">
                Here’s a fictional example for a recruitment firm. The firms and results are
                illustrative. The example shows how we’d turn what we find into a decision about the
                website.
              </p>
            </div>

            <article className="ds-audit-report" aria-label="Sample audit report, fictional example">
              <header className="ds-audit-report-bar">
                <span className="ds-audit-report-name">
                  <span className="ds-audit-report-dot" aria-hidden="true" />
                  Visibility audit: one buyer question
                </span>
                <span className="ds-audit-fictional">Fictional example</span>
              </header>

              <div className="ds-audit-report-brief">
                <div className="ds-audit-brief-question">
                  <h3>Buyer question</h3>
                  <blockquote>
                    “Who can help us hire our first finance director for a family-owned manufacturer in
                    Lancashire before we sell the business?”
                  </blockquote>
                </div>
                <div className="ds-audit-brief-firm">
                  <h3>Business under review</h3>
                  <p>
                    <b>Firm A</b> recruits finance directors in the North West. Its consultants have
                    handled first appointments ahead of a sale. On the website, the only description of
                    that work is “senior finance recruitment”.
                  </p>
                </div>
              </div>

              <div className="ds-audit-table-wrap">
                <table className="ds-audit-table">
                  <caption>
                    Sample results by platform <span>Fictional firms and answers, for illustration only</span>
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Platform</th>
                      <th scope="col">Firms in this example answer</th>
                      <th scope="col">Where Firm A stands</th>
                      <th scope="col">Evidence to inspect</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SAMPLE_ROWS.map((r) => (
                      <tr key={r.platform} data-standing={r.standing}>
                        <th scope="row">
                          <span className="ds-audit-platform">
                            <Image src={r.icon} alt="" width={20} height={20} />
                            {r.platform}
                          </span>
                        </th>
                        <td data-label="Firms in this example answer">
                          {r.firms.length ? (
                            <span className="ds-audit-firms">
                              {r.firms.map((f) => (
                                <span key={f} className={f === "Firm A" ? "ds-audit-firm ds-audit-firm-a" : "ds-audit-firm"}>
                                  {f}
                                </span>
                              ))}
                            </span>
                          ) : (
                            <span className="ds-audit-none">None. No overview appeared.</span>
                          )}
                        </td>
                        <td data-label="Where Firm A stands">
                          <span className="ds-audit-standing" data-standing={r.standing}>
                            <i aria-hidden="true" />
                            {r.standingLabel}
                          </span>
                        </td>
                        <td data-label="Evidence to inspect">{r.evidence}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="ds-audit-findings">
                <section>
                  <span className="ds-audit-finding-tag">Priority one</span>
                  <h3>What we’d change first</h3>
                  <p>
                    Firm A’s problem is easiest to see in the Gemini example. The firm appears, but a
                    buyer could reasonably assume it only places interim directors. Before asking for
                    more traffic, we’d make the permanent service clear.
                  </p>
                  <p>
                    We’d check the appointment with the consultant, confirm what can be shared and add
                    a short example to the relevant service page. We’d explain why the owner needed a
                    first finance director, what experience the shortlist had to include and how the
                    successful candidate met the brief.
                  </p>
                </section>
                <section>
                  <span className="ds-audit-finding-tag">The follow-up</span>
                  <h3>What we’d check next</h3>
                  <p>
                    We’d repeat the original question and record whether the description now includes
                    permanent appointments. We’d also check a separate interim hiring question. A
                    change that improves one description while obscuring another needs a second look.
                  </p>
                </section>
              </div>

              <footer className="ds-audit-report-foot">
                Firm A, Firm B and Firm C are not real businesses, and this table is not a record of
                real AI answers. Verified client results are in the case studies below.
              </footer>
            </article>

            <div className="ds-audit-inline-cta">
              <p>Want to see this for a question your own buyers ask?</p>
              <BookButton />
            </div>
          </div>
        </section>

        {/* ===== What we investigate ===== */}
        <section className="ds-section ds-wrap ds-audit-scope" aria-labelledby="audit-scope">
          <div className="ds-audit-scope-head">
            <span className="ds-eyebrow">What we investigate</span>
            <h2 id="audit-scope">What goes into the full audit?</h2>
            <p className="ds-lead">
              If the call shows there’s a useful piece of work to scope, the deeper audit covers four
              things.
            </p>
          </div>
          <ol className="ds-audit-scope-grid">
            {INVESTIGATE.map((s, i) => (
              <li key={s.title}>
                <span className="ds-audit-scope-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
                <p className="ds-audit-scope-why">{s.why}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ===== Reverse engineering ===== */}
        <section className="ds-section ds-wrap ds-band-dark ds-audit-reverse" aria-labelledby="audit-reverse">
          <div className="ds-audit-reverse-head">
            <div>
              <span className="ds-eyebrow">How we work</span>
              <h2 id="audit-reverse">We don’t guess. We reverse engineer.</h2>
            </div>
            <div>
              <p className="ds-lead">
                Every recommendation in an audit traces back to an answer we recorded and a page we
                opened. The same six steps apply to one question on a call and to a full set of
                questions in a programme.
              </p>
              <a className="ds-text-link" href="/methodology">
                How we research AI answers{" "}
                <span className="ds-icon" aria-hidden="true">
                  <ArrowRight />
                </span>
              </a>
            </div>
          </div>
          <ol className="ds-audit-flow">
            {REVERSE.map((s, i) => (
              <li key={s.title}>
                <span className="ds-audit-flow-num" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
          <p className="ds-audit-reverse-note">
            The sources available to us only show part of how an answer was produced, so we separate
            the evidence from our interpretation.
          </p>
        </section>

        {/* ===== Case studies ===== */}
        <section className="ds-section ds-wrap ds-audit-proof" aria-labelledby="audit-proof">
          <div className="ds-results">
            <div className="ds-results-intro">
              <span className="ds-eyebrow">Verified results</span>
              <h2 id="audit-proof">What the work has led to for clients.</h2>
              <p className="ds-lead">
                The sample above is fictional. These are real, with the period and the scope of each
                figure stated on the page.
              </p>
            </div>
            <div className="ds-results-list">
              {caseStudies.map((r) => (
                <ResultCaseStudyCard key={r.slug} result={r} look="home" />
              ))}
            </div>
          </div>
        </section>

        {/* ===== Scan, call or programme ===== */}
        <section className="ds-section ds-wrap ds-audit-options" aria-labelledby="audit-options">
          <div className="ds-audit-scope-head">
            <span className="ds-eyebrow">Choosing the right depth</span>
            <h2 id="audit-options">Do you need an audit, a scan or ongoing support?</h2>
          </div>
          <div className="ds-audit-options-wrap">
            <table className="ds-audit-options-table">
              <thead>
                <tr>
                  <th scope="col">Option</th>
                  <th scope="col">What you can learn</th>
                  <th scope="col">Who takes the next step?</th>
                </tr>
              </thead>
              <tbody>
                {OPTIONS.map((o) => (
                  <tr key={o.name} data-start={o.start ? "true" : undefined}>
                    <th scope="row">
                      {o.name}
                      {o.start ? <span className="ds-audit-start">Start here</span> : null}
                    </th>
                    <td data-label="What you can learn">{o.learn}</td>
                    <td data-label="Who takes the next step?">{o.next}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="ds-audit-wider">
            <div>
              <h3>What a wider engagement includes</h3>
              <p>
                The <Link href="/services/aeo">DomiSearch AI search programme</Link> starts with a
                90-day period. It gives us time to establish a baseline, make changes and review
                repeated answers. You may already have the people and the information to fix an
                obvious gap yourself. If so, we’ll tell you.
              </p>
              <a className="ds-text-link" href="/services/aeo">
                See the full programme{" "}
                <span className="ds-icon" aria-hidden="true">
                  <ArrowRight />
                </span>
              </a>
            </div>
            <ol>
              {PROGRAMME.map((p, i) => (
                <li key={p}>
                  <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  {p}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ===== FAQ ===== */}
        <section className="ds-faq ds-section ds-wrap" aria-labelledby="audit-faq">
          <div className="ds-faq-intro">
            <span className="ds-eyebrow">Before you book</span>
            <h2 id="audit-faq">The audit, frequently asked.</h2>
            <p>What we check, what we need from you and what an audit can and can’t tell you.</p>
          </div>
          <div className="ds-faq-list">
            {faqs.map((f, i) => (
              <details key={f.question} open={i === 0}>
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <CTA
          heading="Bring one buyer question. We’ll check it with you."
          sub="Book a free 30-minute call with Ben. We’ll see whether your business appears, which other names come up and what the sources behind the answer say. If there’s a fit, we can take you through a deeper audit and a proposed 90-day plan."
          secondary={{ label: "See our approach", href: "/methodology" }}
        />
      </main>
      <Footer />
    </div>
  );
}
