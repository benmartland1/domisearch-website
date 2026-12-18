import type { Metadata, Viewport } from "next";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "@/components/Icons";
import { CTA } from "@/components/CTA";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { SiteNav } from "@/components/SiteNav";
import { Ticker } from "@/components/home/Ticker";
import { faqSchema, breadcrumbSchema } from "@/lib/schema";
import { site } from "@/lib/site";

/*
 * "Our approach": how the research decides the work, and how the work is
 * recorded and reviewed. Built like /services/aeo (bare route in
 * LayoutChrome, the homepage's ticker, nav and footer, .ds-site.ds-home
 * styling); page-specific rules are the .ds-method-* block in
 * components/home/approved.css.
 *
 * ACCURACY: no figures, no dashboard mock-ups, no client examples. A worked
 * "in practice" example was deliberately left out: no published case study
 * documents a dated change linked to a later observation. Add one only from a
 * dated Domi Studio change record Ben has approved for publication, and never
 * imply the change caused the result. Domi Studio facts: it records each
 * change with its live date, compares visibility before and after, and flags
 * overlapping changes. It reads tracking data; it is not the measurement tool,
 * and the tracking tool is never named in public copy.
 */

export const viewport: Viewport = {
  themeColor: "#f8f7f1",
  width: "device-width",
  initialScale: 1,
};

const DESCRIPTION =
  "How DomiSearch works: we research the questions your buyers ask AI, examine which businesses and sources the answers use, prioritise the gaps, then record every change and review what happens next.";

export const metadata: Metadata = {
  title: { absolute: "Our AI Search Methodology | DomiSearch" },
  description: DESCRIPTION,
  alternates: { canonical: "/methodology" },
  openGraph: {
    title: "Our AI Search Methodology · DomiSearch",
    description: DESCRIPTION,
    url: "/methodology",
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
    title: "Five AI search platforms",
    body: "Research across ChatGPT, Gemini, Perplexity, Claude and Google AI Overviews.",
    engines: true,
  },
  {
    title: "Evidence-led priorities",
    body: "Priorities shaped by buyer questions and the sources AI answers cite.",
  },
  {
    title: "Recorded and reviewed",
    body: "Website changes recorded with their dates, and visibility reviewed over time.",
  },
];

const CYCLE = ["Research", "Prioritise", "Implement", "Measure", "Refine"];

const STAGES = [
  {
    phase: "Research",
    title: "Identify the questions that matter",
    body:
      "We agree the questions your potential clients ask when researching providers, shaped around your services, specialisms, locations and commercial priorities. The set includes questions that don’t mention your brand, as well as ones that do.",
    why:
      "Questions that don’t name you show whether AI introduces your business to new buyers, not only whether it already knows you.",
  },
  {
    phase: "Research",
    title: "Examine the answers and their sources",
    body:
      "We monitor those questions and record which businesses appear. Where an answer cites sources, we inspect them for patterns: how services are described, specialist content, case studies, third-party references and how easily the pages can be accessed.",
    why:
      "Sources show what information an answer drew on. They don’t reveal an AI model’s full reasoning, so we treat them as evidence to weigh, not a formula to copy.",
  },
  {
    phase: "Prioritise",
    title: "Prioritise the gaps",
    body:
      "We compare the findings with your own website and wider presence, then decide which gaps deserve attention first, weighing relevance, business value, effort and the strength of the evidence.",
    why: "Your budget goes on the work most likely to matter to your buyers, not on a generic checklist.",
  },
  {
    phase: "Implement",
    title: "Make the improvements",
    body:
      "Findings become specific work: technical fixes, clearer service pages, content that answers buyer questions, stronger evidence of your expertise and an easier route to enquire. Your team supplies the expertise and approves everything before it is published.",
    why: "Every piece of work traces back to something we observed, so you can see why it is being done.",
  },
  {
    phase: "Measure & refine",
    title: "Review and refine",
    body:
      "When work goes live, Domi Studio, our own software, records what changed and when. We keep monitoring the agreed questions, review what happened after each change and use what we observe to set the next priorities. Where tracking allows, we connect visibility with AI referral traffic and enquiries.",
    why: "Each round of work starts from better evidence than the last.",
  },
];

const SIGNALS = [
  {
    title: "Named in an answer",
    body: "Your business appears in the answer to a tracked question.",
  },
  {
    title: "Cited as a source",
    body: "One of your pages is referenced. An answer can name you without citing you, and some answers cite no sources at all.",
  },
  {
    title: "Referral traffic",
    body: "People click through from an AI platform to your website, where analytics can identify the visit.",
  },
  {
    title: "Relevant enquiries",
    body: "Those visits become conversations with the right kind of buyer. Commercially, this is the measure that matters most.",
  },
];

const faqs = [
  {
    question: "How do you choose which buyer questions to track?",
    answer:
      "We agree them with you during onboarding. We start from your services, specialisms, locations and the clients you most want to win, then add the questions buyers ask when comparing providers. The set includes questions that don’t mention your brand, so we can see whether AI introduces you to people who haven’t heard of you yet.",
  },
  {
    question: "How do you investigate why another business is being recommended?",
    answer:
      "We look at what the answer says about them and, where sources are cited, what those sources contain: how clearly their services are described, the specialist content and case studies they publish, and where else they are referenced. That reveals patterns worth acting on. It doesn’t reveal the complete reasoning of an AI model, and we don’t claim it does.",
  },
  {
    question: "Does this involve copying competitors’ content?",
    answer:
      "No. The research shows which topics, information and evidence buyers are being given. The work we produce is original and built on your actual expertise, services and results, which is also what gives an answer a reason to reference you.",
  },
  {
    question: "How do you measure whether the work is helping?",
    answer:
      "We track the agreed questions daily across five AI platforms and record each completed change and its date in Domi Studio. Reviews compare visibility before and after that work, alongside citations and, where tracking allows, AI referral traffic and enquiries. Each month you get a report and strategy call covering what changed, what we observed and what comes next.",
  },
  {
    question: "Can you guarantee that AI platforms will recommend us?",
    answer:
      "No one controls what an AI platform says, and answers vary from one day to the next. What we commit to is a clear plan based on evidence, the agreed work delivered and honest reporting on what we observe, including when something hasn’t moved.",
  },
];

function Arrow() {
  return (
    <span className="ds-arrow" aria-hidden="true">
      <ArrowUpRight />
    </span>
  );
}

export default function MethodologyPage() {
  return (
    <div className="ds-site ds-home ds-aeo ds-method" data-surface="paper">
      <JsonLd
        data={[
          faqSchema(faqs),
          breadcrumbSchema([
            { name: "Home", url: site.url },
            { name: "Our approach", url: `${site.url}/methodology` },
          ]),
        ]}
      />

      <div className="ds-page">
        <Ticker />
        <SiteNav />
      </div>

      <main className="ds-page">
        {/* ===== Hero + key facts ===== */}
        <section className="ds-wrap ds-aeo-hero ds-method-hero" aria-labelledby="method-title">
          <div className="ds-aeo-hero-copy">
            <span className="ds-eyebrow">Our approach</span>
            <h1 id="method-title">
              We start with the answers your buyers are already{" "}
              <span className="ds-underlined">seeing.</span>
            </h1>
            <p className="ds-lead">
              We research which businesses AI recommends for the questions that matter to your
              customers, investigate the sources behind those answers, and identify gaps in your
              content, website structure and credibility. Then we make targeted improvements and track
              how your visibility changes.
            </p>
            <div className="ds-actions">
              <a className="ds-button" href={site.calendly} target="_blank" rel="noopener noreferrer">
                Book a call <Arrow />
              </a>
              <a className="ds-text-link" href="/services/aeo">
                See the AI search service{" "}
                <span className="ds-icon" aria-hidden="true">
                  <ArrowRight />
                </span>
              </a>
            </div>
          </div>

          <aside className="ds-method-facts" aria-labelledby="method-facts">
            <h2 id="method-facts" className="ds-eyebrow">
              Key facts
            </h2>
            <ul>
              {FACTS.map((f) => (
                <li key={f.title}>
                  <strong>{f.title}</strong>
                  <span>{f.body}</span>
                  {f.engines && (
                    <span className="ds-method-engines" aria-hidden="true">
                      {ENGINES.map((e) => (
                        <Image key={e.name} src={e.icon} alt="" width={20} height={20} />
                      ))}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </aside>
        </section>

        {/* ===== The process ===== */}
        <section className="ds-section ds-wrap ds-method-process" aria-labelledby="method-process">
          <div className="ds-method-intro">
            <span className="ds-eyebrow">The process</span>
            <h2 id="method-process">How research becomes a plan for your business.</h2>
            <p className="ds-lead">
              Five stages, repeated. What we observe at the end of one round shapes the priorities for
              the next, so the work keeps following the evidence.
            </p>
            <ol className="ds-method-cycle" aria-label="The cycle">
              {CYCLE.map((c, i) => (
                <li key={c}>
                  {c}
                  {i < CYCLE.length - 1 && (
                    <span className="ds-method-cycle-arrow" aria-hidden="true">
                      <ArrowRight />
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </div>

          <ol className="ds-method-stages">
            {STAGES.map((s, i) => (
              <li key={s.title} className="ds-method-stage">
                <span className="ds-method-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <span className="ds-method-phase">{s.phase}</span>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                  <p className="ds-method-why">
                    <b>Why it matters</b>
                    {s.why}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <p className="ds-method-loop">
            <span aria-hidden="true">↺</span> Then the cycle starts again, with better evidence.
          </p>
        </section>

        {/* ===== Measurement ===== */}
        <section className="ds-section ds-wrap ds-band-dark ds-method-measure" aria-labelledby="method-measure">
          <div className="ds-method-measure-copy">
            <span className="ds-eyebrow">Measurement</span>
            <h2 id="method-measure">The work is recorded. The results are reviewed.</h2>
            <p className="ds-lead">
              Domi Studio is the software we built to run our client work. It records what we changed on
              your website and the date it went live, so a progress review can compare what visibility
              looked like before a change with what we observed afterwards.
            </p>
            <p>
              When several changes go live close together, it flags the overlap, so one result isn’t
              credited to the wrong piece of work. And when visibility improves after a change, we treat
              that as a signal to investigate, not proof on its own: AI answers vary, and other things
              move too.
            </p>
            <p>You see the outcome in a monthly report and strategy call, with the next priorities agreed.</p>
            <p>
              For a worked example on our own website, read{" "}
              <a className="ds-method-inline-link" href="/blog/ai-search-recruitment-agency-study">
                our study of 1,500 AI answers
              </a>
              .
            </p>
          </div>

          <div className="ds-method-signals">
            <h3>Four signals we keep separate</h3>
            <ol>
              {SIGNALS.map((s, i) => (
                <li key={s.title}>
                  <span className="ds-method-signal-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div>
                    <strong>{s.title}</strong>
                    <p>{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="ds-method-signals-note">
              Each is a different step in a buyer’s journey. Being named doesn’t guarantee a visit, and a
              visit doesn’t guarantee an enquiry, so we report them separately.
            </p>
          </div>
        </section>

        {/* ===== FAQ ===== */}
        <section className="ds-faq ds-section ds-wrap" aria-labelledby="method-faq">
          <div className="ds-faq-intro">
            <span className="ds-eyebrow">Questions</span>
            <h2 id="method-faq">Our approach, frequently asked.</h2>
            <p>How we research, what we build and how we judge whether it is working.</p>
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
          heading="Find out where your business stands."
          sub="Book a free 30-minute discovery call. We’ll talk through the questions your buyers ask before choosing a provider and where your business appears in AI answers today. If AI search isn’t the right priority for you yet, we’ll say so."
          secondary={{ label: "See a sample audit", href: "/visibility-audit" }}
        />
      </main>
      <Footer />
    </div>
  );
}
