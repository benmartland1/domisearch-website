/**
 * Builds the posts awaiting sign-off.
 *
 *   npx tsx scripts/build-preview-posts.ts
 *
 * Reads content/preview-posts/src/*.md and writes one Sanity `post` document
 * per file to content/preview-posts/<slug>.json, then regenerates
 * content/preview-posts/index.ts. Nothing here talks to Sanity: see
 * lib/preview-posts.ts for how the output is previewed and
 * scripts/publish-preview-posts.ts for how it goes live.
 *
 * The sources are ordinary markdown, converted by the same converter the
 * migration used, with two additions:
 *
 *  - A fenced block whose language is one of the names in BLOCKS holds JSON
 *    and becomes that body block (key facts, a chart, a call to action...).
 *  - A ```table block holds options (numeric, layout, note, caption) for the
 *    markdown table that follows it.
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked, type Tokens } from "marked";
import { markdownToPortableText, type PortableBlock } from "./lib/md-to-portable-text";

const ROOT = path.join(process.cwd(), "content/preview-posts");
const SRC = path.join(ROOT, "src");

const BLOCKS = new Set(["keyFacts", "statGrid", "chart", "steps", "cta", "caseStudy"]);

type Loose = Record<string, unknown>;

/** Array members need a _key and, for objects, a _type the schema names. */
const MEMBER_TYPES: Record<string, string> = {
  "keyFacts.items": "fact",
  "statGrid.items": "stat",
  "caseStudy.stats": "stat",
  "steps.items": "step",
  "chart.rows": "chartRow",
};

function keyMembers(type: string, block: Loose, prefix: string): Loose {
  for (const [field, value] of Object.entries(block)) {
    const memberType = MEMBER_TYPES[`${type}.${field}`];
    if (!memberType || !Array.isArray(value)) continue;
    block[field] = value.map((member, i) => ({
      _type: memberType,
      _key: `${prefix}${field[0]}${i.toString(36)}`,
      ...(member as Loose),
    }));
  }
  return block;
}

/**
 * The shared converter flattens table cells to plain text. These posts keep
 * the cell's own markdown instead, because the table renderer understands
 * [text](href) and **bold** inside a cell.
 */
function rawTables(markdown: string): { header: string[]; rows: string[][] }[] {
  return (marked.lexer(markdown) as Tokens.Generic[])
    .filter((t): t is Tokens.Table => t.type === "table")
    .map((t) => ({
      header: t.header.map((c) => c.text.trim()),
      rows: t.rows.map((r) => r.map((c) => c.text.trim())),
    }));
}

function convert(markdown: string, file: string): PortableBlock[] {
  const blocks = markdownToPortableText(markdown) as unknown as Loose[];
  const tables = rawTables(markdown);
  let tableIndex = 0;
  for (const block of blocks) {
    if (block._type !== "table") continue;
    const raw = tables[tableIndex++];
    if (!raw) throw new Error(`${file}: table count mismatch`);
    block.header = raw.header;
    (block.rows as { cells: string[] }[]).forEach((row, i) => (row.cells = raw.rows[i]));
  }
  const out: Loose[] = [];
  let tableOptions: Loose | null = null;

  for (const block of blocks) {
    if (block._type === "codeBlock") {
      const language = String(block.language ?? "");
      let data: Loose;
      try {
        data = JSON.parse(String(block.code));
      } catch (error) {
        throw new Error(`${file}: the ${language} block is not valid JSON (${(error as Error).message})`);
      }
      if (language === "table") {
        tableOptions = data;
        continue;
      }
      if (language === "callout") {
        const text = markdownToPortableText(String(data.md)).map((b, i) => ({
          ...b,
          _key: `${block._key}c${i}`,
        }));
        out.push({ _type: "callout", _key: block._key, tone: data.tone ?? "note", text });
        continue;
      }
      if (!BLOCKS.has(language)) throw new Error(`${file}: unknown block type "${language}"`);
      out.push(keyMembers(language, { _type: language, _key: block._key, ...data }, String(block._key)));
      continue;
    }
    if (block._type === "table" && tableOptions) {
      out.push({ ...block, ...tableOptions });
      tableOptions = null;
      continue;
    }
    out.push(block);
  }
  if (tableOptions) throw new Error(`${file}: a table options block is not followed by a table`);
  return out as unknown as PortableBlock[];
}

function build() {
  const files = fs.readdirSync(SRC).filter((f) => f.endsWith(".md")).sort();
  const names: string[] = [];

  for (const file of files) {
    const { data, content } = matter(fs.readFileSync(path.join(SRC, file), "utf8"));
    const slug = String(data.slug);
    const body = convert(content, file);

    const doc = {
      _id: `post-${slug}`,
      _type: "post",
      title: data.title,
      slug: { _type: "slug", current: slug },
      excerpt: data.excerpt,
      tldr: data.tldr,
      // The image is a file in public/blog-preview until the post is published;
      // scripts/publish-preview-posts.ts uploads it and swaps in the asset.
      ...(data.image ? { mainImage: { _type: "image", previewSrc: `/blog-preview/${data.image.file}`, alt: data.image.alt } } : {}),
      body,
      author: { _type: "reference", _ref: "author-ben-martland" },
      category: { _type: "reference", _ref: "category-aeo" },
      tags: data.tags,
      publishedAt: new Date(data.publishedAt).toISOString(),
      featured: Boolean(data.featured),
      pillarStatus: data.pillarStatus ?? "standalone",
      ...(data.pillarTopic ? { pillarTopic: data.pillarTopic } : {}),
      ...(data.pillarPage ? { pillarPage: data.pillarPage } : {}),
      faqs: (data.faqs as { q: string; a: string }[]).map((f, i) => ({
        _type: "faq",
        _key: `f${i}`,
        question: f.q,
        answer: f.a,
      })),
      seo: {
        metaTitle: data.seo.title,
        metaDescription: data.seo.description,
        ...(data.seo.ogTitle ? { ogTitle: data.seo.ogTitle } : {}),
        ...(data.seo.ogDescription ? { ogDescription: data.seo.ogDescription } : {}),
        noIndex: false,
      },
    };

    fs.writeFileSync(path.join(ROOT, `${slug}.json`), JSON.stringify(doc, null, 2) + "\n");
    names.push(slug);
    console.log(`built ${slug}  (${body.length} blocks, ${doc.faqs.length} FAQs)`);
  }

  // Edits to posts that are already live sit alongside as edit-<slug>.json,
  // written by scripts/build-preview-edits.ts.
  const edits = fs.readdirSync(ROOT).filter((f) => f.startsWith("edit-") && f.endsWith(".json")).sort();

  const ident = (name: string) => name.replace(/[^a-zA-Z0-9]/g, "_");
  const imports = [
    ...names.map((n) => `import ${ident(n)} from "./${n}.json";`),
    ...edits.map((f) => `import ${ident(f.replace(/\.json$/, ""))} from "./${f}";`),
  ];
  const list = [...names.map(ident), ...edits.map((f) => ident(f.replace(/\.json$/, "")))];

  fs.writeFileSync(
    path.join(ROOT, "index.ts"),
    `import type { PreviewDocument } from "@/lib/preview-posts";
${imports.join("\n")}

/**
 * Posts awaiting sign-off. Generated by scripts/build-preview-posts.ts: do not
 * edit by hand. See lib/preview-posts.ts for how these are used and
 * scripts/publish-preview-posts.ts for how they go live.
 *
 * Empty this list (and delete the JSON files) once they are published.
 */
export const previewDocuments = [
${list.map((n) => `  ${n},`).join("\n")}
] as unknown as PreviewDocument[];
`,
  );
  console.log(`index.ts: ${names.length} new, ${edits.length} edited`);
}

build();
