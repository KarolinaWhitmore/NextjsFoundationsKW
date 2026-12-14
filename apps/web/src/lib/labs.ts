export type LabCategory =
  | "Rendering & Caching"
  | "Data & Performance"
  | "Routing & UI"
  | "Security & Ops";

export type LabRoute = {
  id: string;
  title: string;
  href: string;
  category: LabCategory;
  description: string;
  tags: string[];
  /** Cross-zone routes (e.g. /blog) must use a plain <a> tag for hard navigation. */
  isExternalZone?: boolean;
};

export const LAB_CATEGORIES: readonly LabCategory[] = [
  "Rendering & Caching",
  "Data & Performance",
  "Routing & UI",
  "Security & Ops",
];

export const LAB_ROUTES: readonly LabRoute[] = [
  {
    id: "blog",
    title: "Multi-Zone Blog",
    href: "/blog",
    category: "Routing & UI",
    description:
      "Separate Next.js zone served via rewrites with search-param filters, sorting, and pagination.",
    tags: ["Multi-Zone", "Rewrites", "searchParams"],
    isExternalZone: true,
  },
  {
    id: "n-plus-one",
    title: "N+1 Query Playground",
    href: "/posts/eliminating-n-plus-one",
    category: "Data & Performance",
    description:
      "Toggle Sequential, Parallel Promise.all(), and Joined SQL strategies with live latency telemetry.",
    tags: ["Promise.all", "N+1", "Telemetry"],
  },
  {
    id: "products",
    title: "Cached Product Catalog",
    href: "/products",
    category: "Rendering & Caching",
    description:
      "Cache Components with custom cacheLife profiles and tag-based on-demand revalidation.",
    tags: ["use cache", "cacheLife", "cacheTag"],
  },
  {
    id: "gallery",
    title: "Art-Directed Photo Gallery",
    href: "/gallery",
    category: "Data & Performance",
    description:
      "next/image blur placeholders, responsive art direction with getImageProps(), and AVIF/WebP.",
    tags: ["next/image", "Art Direction", "AVIF"],
  },
  {
    id: "data-demo",
    title: "Waterfall Eliminator",
    href: "/data-demo",
    category: "Data & Performance",
    description:
      "Compare 750ms sequential fetches against ~300ms concurrent Promise.all() execution.",
    tags: ["Promise.all", "Suspense", "connection()"],
  },
  {
    id: "profile",
    title: "Streaming Profile Dashboard",
    href: "/profile/1",
    category: "Rendering & Caching",
    description:
      "Independent staggered Suspense boundaries streaming header, stats, and activity progressively.",
    tags: ["Streaming", "Suspense", "Skeletons"],
  },
  {
    id: "nav-demo",
    title: "Navigation & Focus Lab",
    href: "/nav-demo",
    category: "Routing & UI",
    description:
      "Contrast soft Link transitions, hard reloads, useRouter(), and server redirect() gates.",
    tags: ["next/link", "useRouter", "redirect()"],
  },
  {
    id: "contact",
    title: "Validated Contact Form",
    href: "/contact",
    category: "Routing & UI",
    description:
      "Server Action mutation powered by useActionState, Zod field errors, and pending status UI.",
    tags: ["Server Actions", "Zod", "useActionState"],
  },
  {
    id: "cards",
    title: "Server Children Pattern",
    href: "/demo/cards",
    category: "Rendering & Caching",
    description:
      "Pass zero-JS Server Component cards directly through a Client Component expandable wrapper.",
    tags: ["RSC", "Composition", "Zero-JS"],
  },
  {
    id: "dialog",
    title: "Accessible Compound Dialog",
    href: "/demo/dialog",
    category: "Routing & UI",
    description:
      "Radix dialog compound API wrapping server-rendered terms with focus trapping and Escape handling.",
    tags: ["@repo/ui", "Radix", "A11y"],
  },
  {
    id: "counter",
    title: "Client Boundary Counter",
    href: "/demo/counter",
    category: "Rendering & Caching",
    description:
      "Minimal interactive Client Component island demonstrating the server/client boundary.",
    tags: ["use client", "State", "Island"],
  },
  {
    id: "about",
    title: "Marketing Route Group",
    href: "/about",
    category: "Rendering & Caching",
    description:
      "Shared (marketing) route-group layout with async facts streamed inside Suspense.",
    tags: ["Route Groups", "Layouts", "Metadata"],
  },
  {
    id: "docs",
    title: "Catch-All Docs Route",
    href: "/docs/getting-started/app-router",
    category: "Routing & UI",
    description:
      "Inspect arbitrary multi-segment paths resolved via [...slug] catch-all route params.",
    tags: ["[...slug]", "Dynamic Params"],
  },
  {
    id: "shop",
    title: "Optional Catch-All Shop",
    href: "/shop/electronics/audio",
    category: "Routing & UI",
    description:
      "Render both /shop root and nested category hierarchies using [[...slug]].",
    tags: ["[[...slug]]", "Categories"],
  },
  {
    id: "security",
    title: "Data Access Layer (DTO)",
    href: "/security-demo",
    category: "Security & Ops",
    description:
      "Enforce server-only projections so sensitive fields never cross into Client Components.",
    tags: ["server-only", "DTO", "Security"],
  },
  {
    id: "env",
    title: "Server vs Public Env",
    href: "/env-demo",
    category: "Security & Ops",
    description:
      "See why INTERNAL_CONFIG stays server-only while NEXT_PUBLIC_* ships to the browser.",
    tags: ["Env Vars", "Security"],
  },
  {
    id: "error",
    title: "Error Boundary Stage",
    href: "/error-demo",
    category: "Security & Ops",
    description:
      "Trigger a controlled runtime error caught by a nested boundary over the 3D particle stage.",
    tags: ["error.tsx", "Recovery", "Three.js"],
  },
];
