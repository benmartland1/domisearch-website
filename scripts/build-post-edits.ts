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

// Empty: the December 2026 link edits were published on 2026-12-18. Add new
// entries here for the next batch (see git history for worked examples).
const EDITS: { slug: string; why: string; changes: Change[] }[] = [];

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
