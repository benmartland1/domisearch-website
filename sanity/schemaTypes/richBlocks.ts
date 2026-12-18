import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * The richer body blocks: key facts, headline statistics, charts, numbered
 * steps, an in-article call to action and a case study card.
 *
 * Every type here has a matching serializer in components/blog/RichBlocks.tsx,
 * wired up in components/PortableTextBody.tsx. Add a type in one place and it
 * must be added in the other, or it renders as nothing.
 *
 * Charts store their numbers as data, never as an image, so the figures stay
 * editable here and are printed as real text on the page.
 */

const first = (items: unknown, key: string): string =>
  ((items as Record<string, string>[] | undefined)?.[0]?.[key] ?? "") as string;

export const keyFacts = defineType({
  name: "keyFacts",
  title: "Key facts",
  type: "object",
  fields: [
    defineField({
      name: "title",
      title: "Heading",
      type: "string",
      initialValue: "Key facts",
    }),
    defineField({
      name: "items",
      title: "Facts",
      type: "array",
      validation: (rule) => rule.required().min(2).max(6),
      of: [
        defineArrayMember({
          name: "fact",
          type: "object",
          fields: [
            defineField({
              name: "label",
              title: "Lead-in",
              type: "string",
              description: "The short bold statement, e.g. “Choose one desk to test.”",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "text",
              title: "Detail",
              type: "text",
              rows: 2,
              validation: (rule) => rule.required(),
            }),
          ],
          preview: { select: { title: "label", subtitle: "text" } },
        }),
      ],
    }),
  ],
  preview: {
    select: { items: "items" },
    prepare({ items }) {
      return { title: "Key facts", subtitle: first(items, "label") };
    },
  },
});

export const statGrid = defineType({
  name: "statGrid",
  title: "Headline statistics",
  type: "object",
  fields: [
    defineField({
      name: "items",
      title: "Statistics",
      type: "array",
      validation: (rule) => rule.required().min(2).max(4),
      of: [
        defineArrayMember({
          name: "stat",
          type: "object",
          fields: [
            defineField({ name: "value", title: "Figure", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "label", title: "What it counts", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "note", title: "Scope note", type: "string" }),
          ],
          preview: { select: { title: "value", subtitle: "label" } },
        }),
      ],
    }),
    defineField({
      name: "caption",
      title: "Source line",
      type: "string",
      description: "The sample and dates the figures come from.",
    }),
  ],
  preview: {
    select: { items: "items" },
    prepare({ items }) {
      return { title: "Headline statistics", subtitle: `${first(items, "value")} ${first(items, "label")}` };
    },
  },
});

export const chart = defineType({
  name: "chart",
  title: "Chart",
  type: "object",
  fields: [
    defineField({
      name: "variant",
      title: "Chart type",
      type: "string",
      options: {
        list: [
          { title: "Bars: one group of bars per row", value: "bars" },
          { title: "Panels: one small chart per series", value: "panels" },
          { title: "Split: each row is one whole divided into parts", value: "stacked" },
          { title: "Heatmap: a shaded grid", value: "heatmap" },
        ],
        layout: "radio",
      },
      initialValue: "bars",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 2,
      description: "One sentence saying what is counted and out of how many.",
    }),
    defineField({
      name: "series",
      title: "Series",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      description: "The name of each measure, in the same order as the values on every row.",
      validation: (rule) => rule.required().min(1).max(6),
    }),
    defineField({
      name: "seriesTotals",
      title: "Series totals",
      type: "array",
      of: [defineArrayMember({ type: "number" })],
      description: "Panels only: the number each series is counted out of, in series order.",
    }),
    defineField({
      name: "rows",
      title: "Rows",
      type: "array",
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          name: "chartRow",
          type: "object",
          fields: [
            defineField({ name: "label", title: "Label", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "note", title: "Small print", type: "string" }),
            defineField({
              name: "values",
              title: "Values",
              type: "array",
              of: [defineArrayMember({ type: "number" })],
              validation: (rule) => rule.required().min(1),
            }),
            defineField({
              name: "total",
              title: "Out of",
              type: "number",
              description: "The number this row is counted out of. Bars are drawn as a share of it.",
            }),
          ],
          preview: {
            select: { title: "label", values: "values" },
            prepare({ title, values }) {
              return { title, subtitle: ((values as number[] | undefined) ?? []).join("  ·  ") };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "max",
      title: "Scale maximum",
      type: "number",
      description: "Used when rows have no “out of” figure. Heatmaps shade against it.",
    }),
    defineField({ name: "footnote", title: "Footnote", type: "string", description: "Source, sample and dates." }),
  ],
  preview: {
    select: { title: "title", variant: "variant" },
    prepare({ title, variant }) {
      return { title: title || "Chart", subtitle: `Chart: ${variant ?? "bars"}` };
    },
  },
});

export const steps = defineType({
  name: "steps",
  title: "Numbered steps",
  type: "object",
  fields: [
    defineField({
      name: "items",
      title: "Steps",
      type: "array",
      validation: (rule) => rule.required().min(2),
      of: [
        defineArrayMember({
          name: "step",
          type: "object",
          fields: [
            defineField({ name: "title", title: "Step", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "text", title: "Detail", type: "text", rows: 3, validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: "title", subtitle: "text" } },
        }),
      ],
    }),
  ],
  preview: {
    select: { items: "items" },
    prepare({ items }) {
      return { title: "Numbered steps", subtitle: first(items, "title") };
    },
  },
});

export const cta = defineType({
  name: "cta",
  title: "Call to action",
  type: "object",
  fields: [
    defineField({ name: "eyebrow", title: "Small label", type: "string" }),
    defineField({ name: "heading", title: "Heading", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "text", title: "Text", type: "text", rows: 3 }),
    defineField({ name: "primaryLabel", title: "Button label", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "primaryHref",
      title: "Button link",
      type: "url",
      validation: (rule) => rule.required().uri({ scheme: ["http", "https"], allowRelative: true }),
    }),
    defineField({ name: "secondaryLabel", title: "Second link label", type: "string" }),
    defineField({
      name: "secondaryHref",
      title: "Second link",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["http", "https"], allowRelative: true }),
    }),
  ],
  preview: {
    select: { title: "heading", subtitle: "primaryLabel" },
    prepare({ title, subtitle }) {
      return { title, subtitle: `Call to action: ${subtitle ?? ""}` };
    },
  },
});

export const caseStudy = defineType({
  name: "caseStudy",
  title: "Case study card",
  type: "object",
  fields: [
    defineField({ name: "eyebrow", title: "Small label", type: "string", initialValue: "Case study" }),
    defineField({ name: "heading", title: "Heading", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "text", title: "Text", type: "text", rows: 3 }),
    defineField({
      name: "stats",
      title: "Figures",
      type: "array",
      description: "Only figures already published on the case study itself.",
      validation: (rule) => rule.max(3),
      of: [
        defineArrayMember({
          name: "stat",
          type: "object",
          fields: [
            defineField({ name: "value", title: "Figure", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "label", title: "What it counts", type: "string", validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: "value", subtitle: "label" } },
        }),
      ],
    }),
    defineField({
      name: "href",
      title: "Link",
      type: "url",
      validation: (rule) => rule.required().uri({ scheme: ["http", "https"], allowRelative: true }),
    }),
    defineField({ name: "linkLabel", title: "Link label", type: "string", initialValue: "Read the case study" }),
  ],
  preview: {
    select: { title: "heading" },
    prepare({ title }) {
      return { title, subtitle: "Case study card" };
    },
  },
});
