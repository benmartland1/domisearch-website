import type { PortableTextBlock } from "next-sanity";
import { client } from "@/sanity/lib/client";
import { previewDocuments } from "@/content/preview-posts";
import type { Post, PostAuthor, PostCategory } from "./posts";

/**
 * Posts that are written and waiting for sign-off, shown on preview builds
 * only.
 *
 * Sanity has no staging: a published document is live on the production site
 * within seconds. So a batch of new or amended posts is kept in the repo as
 * plain Sanity documents (content/preview-posts/*.json) while it is being
 * reviewed. On a Vercel preview deployment and in local development the blog
 * shows them as if they were published; on production they are ignored
 * entirely, so merging the branch early could never put them live.
 *
 * Going live is `npx tsx scripts/publish-preview-posts.ts`, which writes the
 * same documents to Sanity. The JSON files are then deleted, and Sanity is
 * the only source again.
 *
 * A document whose `_id` matches a published post replaces it in the preview,
 * which is how edits to existing posts are reviewed.
 */

export type PreviewDocument = {
  _id: string;
  _type: "post";
  /** The revision of the published post this edit was made from, if any. */
  _baseRev?: string;
  title: string;
  slug: { current: string };
  excerpt: string;
  tldr?: string;
  publishedAt: string;
  _updatedAt?: string;
  featured?: boolean;
  tags?: string[];
  mainImage?: Post["mainImage"];
  author?: { _ref: string };
  category?: { _ref: string };
  body?: PortableTextBlock[];
  faqs?: { question: string; answer: string }[];
  seo?: Post["seo"];
  pillarStatus?: Post["pillarStatus"];
  pillarTopic?: string;
  pillarPage?: string;
};

/** Never on production. Local production builds opt in with PREVIEW_POSTS=on. */
export function previewPostsEnabled(): boolean {
  if (process.env.VERCEL_ENV === "production") return false;
  if (process.env.PREVIEW_POSTS === "off") return false;
  return (
    process.env.VERCEL_ENV === "preview" ||
    process.env.NODE_ENV === "development" ||
    process.env.PREVIEW_POSTS === "on"
  );
}

type Referenced = { _id: string } & Partial<PostAuthor> & Partial<PostCategory>;

/** Authors and categories are references, so they are still read from Sanity. */
async function fetchReferenced(ids: string[]): Promise<Map<string, Referenced>> {
  if (ids.length === 0) return new Map();
  const docs = await client.fetch<Referenced[]>(
    `*[_id in $ids]{ _id, name, title, "slug": slug.current, role, bio, linkedinUrl, sameAs, image, description }`,
    { ids },
    { next: { tags: ["post"] } },
  );
  return new Map(docs.map((d) => [d._id, d]));
}

function wordCount(body: PortableTextBlock[] | undefined): number {
  const walk = (node: unknown): string => {
    if (Array.isArray(node)) return node.map(walk).join(" ");
    if (!node || typeof node !== "object") return typeof node === "string" ? node : "";
    return Object.entries(node as Record<string, unknown>)
      .filter(([k]) => !k.startsWith("_") && k !== "marks" && k !== "markDefs" && k !== "style")
      .map(([, v]) => walk(v))
      .join(" ");
  };
  return walk(body).split(/\s+/).filter(Boolean).length;
}

let cache: Promise<Post[]> | null = null;

/** The pending posts, shaped exactly like the Sanity query results. */
export function getPreviewPosts(): Promise<Post[]> {
  if (!previewPostsEnabled() || previewDocuments.length === 0) return Promise.resolve([]);
  cache ??= (async () => {
    const refs = new Set<string>();
    for (const doc of previewDocuments) {
      if (doc.author?._ref) refs.add(doc.author._ref);
      if (doc.category?._ref) refs.add(doc.category._ref);
    }
    const referenced = await fetchReferenced([...refs]);

    return previewDocuments.map((doc): Post => {
      const author = doc.author?._ref ? referenced.get(doc.author._ref) : undefined;
      const category = doc.category?._ref ? referenced.get(doc.category._ref) : undefined;
      return {
        _id: doc._id,
        title: doc.title,
        slug: doc.slug.current,
        excerpt: doc.excerpt,
        publishedAt: doc.publishedAt,
        featured: doc.featured,
        tags: doc.tags,
        mainImage: doc.mainImage,
        author: author?.name ? (author as PostAuthor) : undefined,
        category: category?.title ? (category as PostCategory) : undefined,
        noIndex: doc.seo?.noIndex ?? false,
        wordCount: wordCount(doc.body),
        tldr: doc.tldr,
        body: doc.body,
        faqs: doc.faqs,
        seo: doc.seo,
        pillarStatus: doc.pillarStatus,
        pillarTopic: doc.pillarTopic,
        pillarPage: doc.pillarPage,
        _updatedAt: doc._updatedAt ?? doc.publishedAt,
      };
    });
  })();
  return cache;
}
