// Force-canonicalise to www regardless of what NEXT_PUBLIC_SITE_URL is set to —
// Vercel currently serves www as primary so all schema/sitemap/canonicals must match.
const rawUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.domisearch.com";
const canonicalUrl = rawUrl.replace(/^https?:\/\/(?!www\.)domisearch\.com/, "https://www.domisearch.com");

export const site = {
  name: "DomiSearch",
  tagline: "Be the firm AI recommends.",
  description:
    "DomiSearch is an AI search visibility (AEO) agency for service businesses. We help brands get discovered, mentioned and cited across ChatGPT, Gemini, Perplexity, Claude and Google AI Overviews.",
  /** The platforms the programme tracks. Worded identically everywhere it appears. */
  platforms: ["ChatGPT", "Gemini", "Perplexity", "Claude", "Google AI Overviews"],
  url: canonicalUrl,
  email: "hi@domisearch.com",
  phone: "+44 7980 920 659",
  phoneHref: "+447980920659",
  whatsappHref: "https://wa.me/447980920659",
  city: "Manchester",
  country: "United Kingdom",
  calendly: "https://calendly.com/domisearch/discovery-call",
  trustpilot: "https://www.trustpilot.com/review/domisearch.com",
  /** Trustpilot business unit id - used to pull the live aggregate rating. */
  trustpilotBusinessUnitId: "68dbba86324bc49c44f09d0e",
  founder: "Ben Martland",
  social: {
    linkedin: "https://www.linkedin.com/company/domisearch",
    x: "https://x.com/domisearch",
  },
  /** Sector landing pages, listed in the header's Sectors dropdown. Care homes
   *  live on the sister brand's own domain, so that entry is an external link. */
  sectors: [
    { label: "Recruitment", href: "/recruitment", note: "Recruitment agencies" },
    { label: "Accountants", href: "/accountants", note: "Accountancy practices" },
    { label: "Healthcare", href: "/healthcare", note: "Private clinics and practices" },
    { label: "Care homes", href: "https://www.domicare.ai", note: "Via DomiCare, our care brand" },
  ],
  /** Google Ads is deliberately absent here: it is a secondary service, reached from the footer. */
  nav: [
    { label: "AI Search", href: "/services/aeo" },
    { label: "Our approach", href: "/methodology" },
    { label: "Sectors", sectors: true },
    { label: "About", href: "/about" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
  ],
  clients: [
    { name: "Taxd", logo: "/clients/taxd.png" },
    { name: "Rooftop Saunas", logo: "/clients/rooftop_saunas.png" },
    { name: "Garside Waddingham", logo: "/clients/garside_waddingham.png" },
    { name: "Fueled", logo: "/clients/fueled.png" },
    { name: "Mighty Student Living", logo: "/clients/mighty_student_living.png" },
    { name: "Netil360", logo: "/clients/netil360.png" },
    { name: "Lancashire Smiles", logo: "/clients/lancashire_smiles.png" },
    { name: "David Farrer", logo: "/clients/david_farrer.png" },
    { name: "The Birds Nest", logo: "/clients/birds_nest.png" },
    { name: "Typo", logo: "/clients/typo.png" },
  ],
} as const;

export type Site = typeof site;
export type Client = Site["clients"][number];
