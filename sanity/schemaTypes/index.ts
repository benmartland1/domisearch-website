import type { SchemaTypeDefinition } from "sanity";
import { blockContent } from "./blockContent";
import { callout } from "./callout";
import { table } from "./table";
import { divider } from "./divider";
import { caseStudy, chart, cta, keyFacts, statGrid, steps } from "./richBlocks";
import { author } from "./author";
import { category } from "./category";
import { post } from "./post";
import { onboardingSubmission } from "./onboardingSubmission";

export const schemaTypes: SchemaTypeDefinition[] = [
  post,
  onboardingSubmission,
  author,
  category,
  blockContent,
  callout,
  table,
  divider,
  keyFacts,
  statGrid,
  chart,
  steps,
  caseStudy,
  cta,
];
