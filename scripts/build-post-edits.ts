/**
 * Prepare edits to posts that are already live, for review on a preview build.
 *
 *   npx tsx scripts/build-post-edits.ts
 *
 * READS from Sanity, never writes. For each post below it fetches the
 * published document, applies the listed changes and saves the whole amended
 * document as content/preview-posts/edit-<slug>.json, with `_baseRev` set to
 * the revision it started from. The preview layer (lib/preview-posts.ts) shows
 * that file in place of the live post; scripts/publish-preview-posts.ts later
 * writes it to Sanity, and refuses if the live post has changed since.
 *
 * Every change is one of:
 *   replace  swap one block for one or more paragraphs written in markdown
 *   append   add a sentence to the end of an existing paragraph or list item
 *   faq      replace a phrase inside one FAQ answer
 * A change whose target block or phrase is missing stops the script, so an
 * edit can never be half-applied to a post that has moved on.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createClient } from "@sanity/client";
import { markdownToPortableText } from "./lib/md-to-portable-text";

type Loose = Record<string, unknown>;
type Span = { _type: "span"; _key: string; text: string; marks: string[] };
type MarkDef = { _type: string; _key: string; href?: string };
type Block = Loose & { _type: string; _key: string; children?: Span[]; markDefs?: MarkDef[] };

type Change =
  | { op: "replace"; key: string; md: string }
  | { op: "append"; key: string; md: string }
  | { op: "faq"; find: string; replace: string };

const ROOT = path.join(process.cwd(), "content", "preview-posts");

const EDITS: { slug: string; why: string; changes: Change[] }[] = [
  {
    slug: "best-ai-search-agencies-recruitment-uk",
    why: "DomiSearch entry now leads with the verified recruitment result and links to the case study.",
    changes: [
      {
        op: "replace",
        key: "k01q",
        md: [
          "I’ll be transparent: I’m Ben Martland, DomiSearch’s founder, so read this entry the way you’d read any agency writing about itself and check the evidence. Over a 30-day reporting period, from 17 October to 15 November 2026, an international recruitment firm we helped recorded 372 mentions in tracked AI answers to questions that didn’t name the business. For one priority recruitment question, ChatGPT included the firm on 29 of 30 days. Six new articles we published for the firm were subsequently used as sources in AI answers. The [recruitment case study](/case-studies/international-recruitment-firm) sets out what we did and what each figure covers.",
          "That work comes from an [AI search service built specifically for UK recruitment](/recruitment), with two backgrounds behind it.",
        ].join("\n\n"),
      },
      {
        op: "replace",
        key: "k02e",
        md: "Outside recruitment, Taxd, a UK digital tax platform, recorded 52 new paying customers attributed to AI search over a 12-month reporting period. The [Taxd case study](/case-studies/taxd-ai-search) covers the work behind it. We also publish our own tracking: [a study of 1,500 AI answers](/blog/ai-search-recruitment-agency-study) shows how often DomiSearch was named for recruitment questions and which of our pages AI tools used as sources, including this one.",
      },
      {
        op: "append",
        key: "k04l",
        md: "If you’d like to know what we look at first, read [what an AI search visibility audit includes](/visibility-audit).",
      },
      {
        op: "faq",
        find: "it is our own agency: it pairs technical AI search work",
        replace:
          "it is our own agency: an international recruitment firm we helped recorded 372 mentions in tracked AI answers to questions that didn’t name it over 30 days, and the team pairs technical AI search work",
      },
    ],
  },
  {
    slug: "aeo-for-recruitment-agencies",
    why: "Pillar page links down to the new cluster articles.",
    changes: [
      {
        op: "append",
        key: "k01n",
        md: "If most of your work still arrives through referrals, we’ve worked through [whether AI search is worth it for a referral-led agency](/blog/ai-search-recruitment-referrals).",
      },
      {
        op: "append",
        key: "k04m",
        md: "We saw the same in our own [study of 1,500 AI answers to recruitment questions](/blog/ai-search-recruitment-agency-study): one question produced very different results from one platform to the next.",
      },
      {
        op: "append",
        key: "k06e",
        md: "Our [comparison of AI visibility tracking tools](/blog/best-ai-visibility-tracking-tools) covers when a spreadsheet is enough and when a tracker earns its place.",
      },
    ],
  },
  {
    slug: "recruitment-agency-recommended-by-chatgpt",
    why: "Links to the troubleshooting guide and the audit page.",
    changes: [
      {
        op: "append",
        key: "k01j",
        md: "Our guide to [why ChatGPT recommends your competitors](/blog/why-chatgpt-recommends-competitors) takes that diagnosis one step at a time.",
      },
      {
        op: "append",
        key: "k05h",
        md: "You can see what that first check involves on our [AI search visibility audit](/visibility-audit) page.",
      },
    ],
  },
  {
    slug: "how-to-choose-an-aeo-agency-recruitment",
    why: "Links to the agency, consultant or in-house comparison and the audit page.",
    changes: [
      {
        op: "append",
        key: "k00f",
        md: "If you haven’t yet decided whether an agency is the right model at all, start with our comparison of [an AEO agency, a consultant and an in-house hire](/blog/aeo-agency-vs-consultant-vs-in-house).",
      },
      {
        op: "append",
        key: "k03f",
        md: "Our [visibility audit page](/visibility-audit) shows what the audit covers, with a sample report.",
      },
    ],
  },
  {
    slug: "how-to-measure-aeo-metrics-that-matter",
    why: "Links to the tracking tools comparison.",
    changes: [
      {
        op: "append",
        key: "k04t",
        md: "We compare it with Searchable, Peec AI and manual tracking in our [guide to AI visibility tracking tools](/blog/best-ai-visibility-tracking-tools).",
      },
    ],
  },
  {
    slug: "what-does-an-aeo-agency-do",
    why: "Links to the agency, consultant or in-house comparison and the audit page.",
    changes: [
      {
        op: "append",
        key: "k04c",
        md: "If you’re weighing an agency against other ways of getting the work done, see [AEO agency vs consultant vs in-house](/blog/aeo-agency-vs-consultant-vs-in-house).",
      },
      {
        op: "append",
        key: "k04i",
        md: "Our [visibility audit page](/visibility-audit) shows what that covers, with a sample report.",
      },
    ],
  },
  {
    slug: "aeo-checklist-recruitment-marketing-directors",
    why: "Links to the audit page's sample report.",
    changes: [
      {
        op: "append",
        key: "k01d",
        md: "Our [AI search visibility audit](/visibility-audit) page includes a sample of what that record looks like for one buyer question.",
      },
    ],
  },
];

function sanityToken(): string {
  if (process.env.SANITY_API_TOKEN) return process.env.SANITY_API_TOKEN;
  const file = path.join(os.homedir(), ".config", "sanity", "config.json");
  const token = (JSON.parse(fs.readFileSync(file, "utf8")) as { authToken?: string }).authToken;
  if (!token) throw new Error("No Sanity token: run `npx sanity login` or set SANITY_API_TOKEN.");
  return token;
}

/** Markdown paragraphs as text blocks, with keys that cannot clash with the post's own. */
function paragraphs(md: string, prefix: string): Block[] {
  const blocks = markdownToPortableText(md) as unknown as Block[];
  return blocks.map((block, b) => {
    if (block._type !== "block") throw new Error(`Only paragraphs are supported in an edit: ${md.slice(0, 60)}`);
    const rename = new Map<string, string>();
    const markDefs = (block.markDefs ?? []).map((def, m) => {
      const key = `${prefix}b${b}m${m}`;
      rename.set(def._key, key);
      return { ...def, _key: key };
    });
    const children = (block.children ?? []).map((span, s) => ({
      ...span,
      _key: `${prefix}b${b}s${s}`,
      marks: span.marks.map((mark) => rename.get(mark) ?? mark),
    }));
    return { ...block, _key: `${prefix}b${b}`, markDefs, children };
  });
}

function apply(doc: Loose, changes: Change[], slug: string): void {
  const body = doc.body as Block[];
  changes.forEach((change, n) => {
    const prefix = `ed${n}`;
    if (change.op === "faq") {
      const faqs = (doc.faqs ?? []) as { answer?: string }[];
      const target = faqs.find((f) => f.answer?.includes(change.find));
      if (!target?.answer) throw new Error(`${slug}: FAQ phrase not found: "${change.find}"`);
      target.answer = target.answer.replace(change.find, change.replace);
      return;
    }
    const index = body.findIndex((b) => b._key === change.key);
    if (index < 0) throw new Error(`${slug}: block ${change.key} not found`);
    const fresh = paragraphs(change.md, prefix);
    if (change.op === "replace") {
      const old = body[index];
      body.splice(
        index,
        1,
        // The new paragraphs keep the replaced block's list position, if any.
        ...fresh.map((b) => ({ ...b, style: old.style ?? b.style, listItem: old.listItem, level: old.level })),
      );
      return;
    }
    const target = body[index];
    if (target._type !== "block" || !target.children) throw new Error(`${slug}: ${change.key} is not a text block`);
    if (fresh.length !== 1) throw new Error(`${slug}: an append must be a single paragraph`);
    const last = target.children[target.children.length - 1];
    if (last && !/\s$/.test(last.text)) last.text += " ";
    target.children.push(...(fresh[0].children ?? []));
    target.markDefs = [...(target.markDefs ?? []), ...(fresh[0].markDefs ?? [])];
  });
  // Sanity drops undefined keys on write; do the same here so the file is clean.
  doc.body = JSON.parse(JSON.stringify(body));
}

async function main() {
  const client = createClient({
    projectId: "e0ox5a49",
    dataset: "production",
    apiVersion: "2024-10-01",
    token: sanityToken(),
    useCdn: false,
  });

  for (const edit of EDITS) {
    const doc = await client.fetch<Loose | null>(
      `*[_type == "post" && slug.current == $slug && !(_id in path("drafts.**"))][0]`,
      { slug: edit.slug },
    );
    if (!doc) throw new Error(`No published post with slug ${edit.slug}`);
    const { _rev, _createdAt, _updatedAt, ...rest } = doc as Loose & { _rev: string };
    void _createdAt;
    void _updatedAt;
    // _updatedAt is for the preview's "modified" date only; Sanity sets its own on publish.
    const amended: Loose = { ...rest, _baseRev: _rev, _updatedAt: new Date().toISOString() };
    apply(amended, edit.changes, edit.slug);
    fs.writeFileSync(path.join(ROOT, `edit-${edit.slug}.json`), JSON.stringify(amended, null, 2) + "\n");
    console.log(`edit-${edit.slug}.json  (${edit.changes.length} changes, from rev ${_rev})`);
  }
  console.log("\nNow run: npx tsx scripts/build-preview-posts.ts   (refreshes content/preview-posts/index.ts)");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
