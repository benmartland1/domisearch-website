/**
 * Put the reviewed posts in content/preview-posts live.
 *
 *   npx tsx scripts/publish-preview-posts.ts             dry run: lists what would change
 *   npx tsx scripts/publish-preview-posts.ts --publish   writes to Sanity (live within seconds)
 *
 * THIS WRITES TO THE PRODUCTION DATASET. Run it only once the preview has been
 * approved, and only after the branch carrying the new block types (key
 * facts, charts and so on) has been merged and deployed, or the live site
 * will not know how to draw them.
 *
 * Safety:
 *  - New posts are refused if a post with the same id is already published.
 *  - Edits (edit-<slug>.json) are refused if the live post has changed since
 *    the edit was prepared (`_baseRev`). Re-run scripts/build-post-edits.ts
 *    to rebuild the edit from the current live post.
 *  - Each new post's featured image (a file in public/blog-preview) is
 *    uploaded to Sanity first; an unreferenced image is invisible on the site.
 *  - The documents go in one transaction: all of them publish or none do.
 *
 * Afterwards, delete content/preview-posts/*.json and public/blog-preview, re-run
 * scripts/build-preview-posts.ts so index.ts is empty again, and commit.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createClient } from "@sanity/client";

type Doc = Record<string, unknown> & {
  _id: string;
  _type: string;
  _baseRev?: string;
  title?: string;
  mainImage?: { _type: "image"; alt?: string; previewSrc?: string; asset?: { _type: "reference"; _ref: string } };
};

const ROOT = path.join(process.cwd(), "content", "preview-posts");
const PUBLISH = process.argv.includes("--publish");

function sanityToken(): string {
  if (process.env.SANITY_API_TOKEN) return process.env.SANITY_API_TOKEN;
  const file = path.join(os.homedir(), ".config", "sanity", "config.json");
  const token = (JSON.parse(fs.readFileSync(file, "utf8")) as { authToken?: string }).authToken;
  if (!token) throw new Error("No Sanity token: run `npx sanity login` or set SANITY_API_TOKEN.");
  return token;
}

async function main() {
  const client = createClient({
    projectId: "e0ox5a49",
    dataset: "production",
    apiVersion: "2024-10-01",
    token: sanityToken(),
    useCdn: false,
  });

  const files = fs.readdirSync(ROOT).filter((f) => f.endsWith(".json")).sort();
  if (files.length === 0) {
    console.log("Nothing to publish: content/preview-posts has no documents.");
    return;
  }

  const docs = files.map((f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8")) as Doc);
  const live = await client.fetch<{ _id: string; _rev: string }[]>(`*[_id in $ids]{ _id, _rev }`, {
    ids: docs.map((d) => d._id),
  });
  const liveRev = new Map(live.map((d) => [d._id, d._rev]));

  // Pass 1: check everything. Nothing is written or uploaded here.
  const problems: string[] = [];
  for (const doc of docs) {
    const current = liveRev.get(doc._id);
    const local = doc.mainImage?.previewSrc;
    if (local && !fs.existsSync(path.join(process.cwd(), "public", local)))
      problems.push(`${doc._id}: image ${local} is missing from /public`);
    if (doc._baseRev) {
      if (!current) problems.push(`${doc._id}: an edit, but the live post no longer exists`);
      else if (current !== doc._baseRev)
        problems.push(`${doc._id}: the live post changed after this edit was prepared (rebuild the edit)`);
      console.log(`edit  ${doc._id}  "${doc.title}"`);
    } else {
      if (current) problems.push(`${doc._id}: already published; refusing to overwrite a live post`);
      console.log(`new   ${doc._id}  "${doc.title}"${local ? `  + image ${local}` : ""}`);
    }
  }

  if (problems.length > 0) {
    console.error("\nNot publishing:\n- " + problems.join("\n- "));
    process.exit(1);
  }
  if (!PUBLISH) {
    console.log(`\nDry run: ${docs.length} documents checked, nothing written. Add --publish to go live.`);
    return;
  }

  // Pass 2: upload each new post's image, then publish every document at once.
  const tx = client.transaction();
  for (const doc of docs) {
    const local = doc.mainImage?.previewSrc;
    if (local) {
      const file = path.join(process.cwd(), "public", local);
      const asset = await client.assets.upload("image", fs.createReadStream(file), { filename: path.basename(file) });
      doc.mainImage = { _type: "image", alt: doc.mainImage?.alt, asset: { _type: "reference", _ref: asset._id } };
    }
    const { _baseRev, _updatedAt, ...clean } = doc;
    void _updatedAt;
    if (_baseRev) tx.createOrReplace(clean);
    else tx.create(clean);
  }
  await tx.commit();
  console.log(`\nPublished ${docs.length} documents. They are live once the site revalidates.`);
  console.log("Now delete content/preview-posts/*.json and public/blog-preview, then rebuild the index.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
