import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * The body of a post.
 *
 * Deliberately narrow. Every block type here has a matching serializer in
 * components/PortableTextBody.tsx — anything added to this list without one
 * renders as nothing, so the two files must be changed together.
 *
 * H1 is absent on purpose: the post title is the page's only H1.
 */
export const blockContent = defineType({
  title: "Body",
  name: "blockContent",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Normal", value: "normal" },
        { title: "Heading", value: "h2" },
        { title: "Subheading", value: "h3" },
        { title: "Minor heading", value: "h4" },
        { title: "Quote", value: "blockquote" },
      ],
      lists: [
        { title: "Bullet", value: "bullet" },
        { title: "Numbered", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Bold", value: "strong" },
          { title: "Italic", value: "em" },
          { title: "Code", value: "code" },
          { title: "Strikethrough", value: "strike-through" },
        ],
        annotations: [
          defineArrayMember({
            name: "link",
            type: "object",
            title: "Link",
            fields: [
              defineField({
                name: "href",
                type: "url",
                title: "URL",
                description:
                  "A full address like https://example.com, or a path on this site like /services/aeo",
                validation: (rule) =>
                  rule
                    .required()
                    .uri({ scheme: ["http", "https", "mailto", "tel"], allowRelative: true }),
              }),
            ],
          }),
        ],
      },
    }),

    defineArrayMember({
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          type: "string",
          title: "Alt text",
          description: "Describes the image for screen readers and search engines.",
          validation: (rule) => rule.required().error("Alt text is required on every image."),
        }),
        defineField({ name: "caption", type: "string", title: "Caption" }),
      ],
    }),

    defineArrayMember({
      type: "code",
      title: "Code block",
      name: "codeBlock",
    }),

    defineArrayMember({ type: "callout" }),
    defineArrayMember({ type: "table" }),
    defineArrayMember({ type: "divider" }),
    defineArrayMember({ type: "keyFacts" }),
    defineArrayMember({ type: "statGrid" }),
    defineArrayMember({ type: "chart" }),
    defineArrayMember({ type: "steps" }),
    defineArrayMember({ type: "caseStudy" }),
    defineArrayMember({ type: "cta" }),
  ],
});
