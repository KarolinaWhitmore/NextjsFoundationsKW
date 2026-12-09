import "server-only";

export type QueryStrategy = "sequential" | "parallel" | "joined";

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  authorId: string;
  likes: number;
  createdAt: Date;
};

export type Author = {
  id: string;
  name: string;
  role: string;
  avatar: string;
};

export type Comment = {
  id: string;
  postId: string;
  author: string;
  text: string;
  createdAt: Date;
};

export type PostDetailData = {
  post: Post;
  author: Author;
  comments: Comment[];
  counts: {
    comments: number;
    likes: number;
  };
};

export type PostQueryResult = {
  data: PostDetailData;
  strategy: QueryStrategy;
  durationMs: number;
  queryCount: number;
  roundTrips: number;
  baselineEstimateMs: number;
};

export const COMMENTS_LIMIT = 20;
export const TOTAL_SEEDED_COMMENTS = 120;
export const QUERY_LATENCY_MS = 200;
export const JOINED_LATENCY_MS = 150;
export const SEQUENTIAL_BASELINE_MS = QUERY_LATENCY_MS * 3;

const MISSING_SLUGS = new Set(["missing", "not-found"]);

const AUTHORS: Record<string, Author> = {
  "user-1": {
    id: "user-1",
    name: "Demo Author",
    role: "Staff Performance Engineer",
    avatar: "/avatars/demo.jpg",
  },
  "user-2": {
    id: "user-2",
    name: "Alex Rivera",
    role: "Principal Systems Architect",
    avatar: "/avatars/alex.jpg",
  },
};

const SEEDED_POSTS: Record<string, Post> = {
  "my-first-post": {
    id: "post-1",
    slug: "my-first-post",
    title: "Understanding Parallel Data Fetching",
    excerpt:
      "Replace sequential query waterfalls with Promise.all() and relational joins to cut database latency.",
    content: [
      "Sequential database queries are a silent performance killer. When a Server Component awaits a post, then awaits the author, and only then awaits comments, each network round-trip stacks directly on top of the previous one.",
      "Once the initial post lookup returns authorId and post.id, fetching the author profile and post comments are completely independent operations. Running them concurrently with Promise.all() eliminates an entire sequential round-trip and immediately cuts total wait time by 1.5x.",
      "For relational databases backed by proper foreign-key indexes, combining those lookups into a single ORM include or SQL JOIN collapses all three round-trips into one query—returning only the selected author columns, the latest 20 comments, and aggregate counts across 120+ stored records.",
    ],
    authorId: "user-1",
    likes: 342,
    createdAt: new Date("2024-01-15T12:00:00.000Z"),
  },
  "eliminating-n-plus-one": {
    id: "post-2",
    slug: "eliminating-n-plus-one",
    title: "Eliminating N+1 Queries in Next.js App Router",
    excerpt:
      "How to spot hidden query waterfalls in loops and nested Server Components, then measure the fix.",
    content: [
      "The N+1 query problem happens whenever an application runs one query to load a parent record (or list of records) and then fires additional queries sequentially for each related entity.",
      "Instrumenting data-access functions with server timing logs makes waterfalls immediately visible during local development and code review before they reach production databases.",
      "Always verify query improvements with real timings, inspect returned row counts, and pair concurrency with selective field projection so you never over-fetch unused columns.",
    ],
    authorId: "user-2",
    likes: 218,
    createdAt: new Date("2024-02-08T15:30:00.000Z"),
  },
};

const COMMENT_AUTHORS = [
  "Reader 1",
  "Reader 2",
  "Samira K.",
  "Devon M.",
  "Priya N.",
  "Jordan T.",
  "Elena R.",
  "Marcus W.",
] as const;

const COMMENT_TEMPLATES = [
  "Great article! Moving independent fetches into Promise.all() dropped our page latency right away.",
  "Very helpful breakdown—especially keeping the post lookup first when downstream queries depend on its IDs.",
  "We found three hidden waterfalls in our dashboard Server Components using this exact timing pattern.",
  "Using take: 20 with an aggregate comment count keeps payloads predictable even on popular threads.",
  "Clear explanation of when Promise.all() is enough versus when an ORM include/JOIN makes a bigger impact.",
  "Logging server durations made it trivial to verify our 1.5x+ improvement before opening a PR.",
] as const;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function formatSlugTitle(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getPostRecord(slug: string): Post | null {
  if (MISSING_SLUGS.has(slug)) {
    return null;
  }

  const seeded = SEEDED_POSTS[slug];
  if (seeded) {
    return seeded;
  }

  return {
    id: `post-${slug}`,
    slug,
    title: formatSlugTitle(slug) || "Understanding Parallel Data Fetching",
    excerpt:
      "Demonstrating sequential, parallel Promise.all(), and single combined query patterns in Next.js.",
    content: [
      `This post ("${slug}") demonstrates how refactoring sequential awaits into Promise.all() and single-query joins reduces server data-fetching latency.`,
      "Author details and the newest 20 comments (out of 120 seeded records) are loaded without cascading unnecessary database round-trips.",
    ],
    authorId: "user-1",
    likes: 128,
    createdAt: new Date("2024-01-15T12:00:00.000Z"),
  };
}

function getAuthorRecord(authorId: string): Author {
  return (
    AUTHORS[authorId] ?? {
      id: authorId,
      name: "Demo Author",
      role: "Staff Performance Engineer",
      avatar: "/avatars/demo.jpg",
    }
  );
}

// Generate 120 deterministic comments to simulate realistic table volume
function buildSeededComments(postId: string): Comment[] {
  const baseTimestamp = Date.parse("2024-03-01T18:00:00.000Z");

  return Array.from({ length: TOTAL_SEEDED_COMMENTS }, (_, index) => {
    const number = TOTAL_SEEDED_COMMENTS - index;
    const author =
      COMMENT_AUTHORS[index % COMMENT_AUTHORS.length] ?? "Reader 1";
    const text =
      COMMENT_TEMPLATES[index % COMMENT_TEMPLATES.length] ??
      "Great article on query performance!";

    return {
      id: `${postId}-c${number}`,
      postId,
      author,
      text: `${text} (#${number})`,
      createdAt: new Date(baseTimestamp - index * 3_600_000),
    };
  });
}

export function parseQueryStrategy(raw?: string): QueryStrategy {
  if (raw === "sequential" || raw === "joined") {
    return raw;
  }
  return "parallel";
}

// Simulated individual queries (200ms each)
export async function fetchPost(slug: string): Promise<Post | null> {
  await delay(QUERY_LATENCY_MS);
  return getPostRecord(slug);
}

export async function fetchAuthor(authorId: string): Promise<Author> {
  await delay(QUERY_LATENCY_MS);
  return getAuthorRecord(authorId);
}

export async function fetchComments(
  postId: string,
  limit = COMMENTS_LIMIT
): Promise<{ comments: Comment[]; total: number }> {
  await delay(QUERY_LATENCY_MS);
  const allComments = buildSeededComments(postId);
  return {
    comments: allComments.slice(0, limit),
    total: allComments.length,
  };
}

// Strategy 1 (Baseline): Sequential queries create a 3-step waterfall (~600ms)
async function getPostDataSequential(
  slug: string
): Promise<PostDetailData | null> {
  const post = await fetchPost(slug);
  if (!post) {
    return null;
  }

  // WAITS for post to finish, then blocks comments until author finishes
  const author = await fetchAuthor(post.authorId);
  const commentPage = await fetchComments(post.id, COMMENTS_LIMIT);

  return {
    post,
    author,
    comments: commentPage.comments,
    counts: {
      comments: commentPage.total,
      likes: post.likes,
    },
  };
}

// Strategy 2 (Default): Parallel independent queries with Promise.all() (~400ms)
async function getPostDataParallel(
  slug: string
): Promise<PostDetailData | null> {
  // Post must resolve first so we have authorId and post.id
  const post = await fetchPost(slug);
  if (!post) {
    return null;
  }

  // Author and comments are independent: run them concurrently
  const [author, commentPage] = await Promise.all([
    fetchAuthor(post.authorId),
    fetchComments(post.id, COMMENTS_LIMIT),
  ]);

  return {
    post,
    author,
    comments: commentPage.comments,
    counts: {
      comments: commentPage.total,
      likes: post.likes,
    },
  };
}

// Strategy 3 (Optimized): Single combined query simulating ORM include / SQL JOIN (~150ms)
async function getPostDataJoined(slug: string): Promise<PostDetailData | null> {
  await delay(JOINED_LATENCY_MS);

  const post = getPostRecord(slug);
  if (!post) {
    return null;
  }

  const author = getAuthorRecord(post.authorId);
  const allComments = buildSeededComments(post.id);

  return {
    post,
    author,
    comments: allComments.slice(0, COMMENTS_LIMIT),
    counts: {
      comments: allComments.length,
      likes: post.likes,
    },
  };
}

const STRATEGY_METADATA: Record<
  QueryStrategy,
  { queryCount: number; roundTrips: number }
> = {
  sequential: { queryCount: 3, roundTrips: 3 },
  parallel: { queryCount: 3, roundTrips: 2 },
  joined: { queryCount: 1, roundTrips: 1 },
};

export async function getPostData(
  slug: string,
  strategy: QueryStrategy = "parallel"
): Promise<PostQueryResult | null> {
  const start = performance.now();

  let data: PostDetailData | null;
  switch (strategy) {
    case "sequential":
      data = await getPostDataSequential(slug);
      break;
    case "joined":
      data = await getPostDataJoined(slug);
      break;
    default:
      data = await getPostDataParallel(slug);
      break;
  }

  const durationMs = Math.round(performance.now() - start);
  const { queryCount, roundTrips } = STRATEGY_METADATA[strategy];

  if (!data) {
    console.log(
      `[post] Not found "${slug}" after ${durationMs}ms (${strategy})`
    );
    return null;
  }

  console.log(
    `[post] Loaded "${slug}" in ${durationMs}ms (${strategy}, ${queryCount} ${
      queryCount === 1 ? "query" : "queries"
    }, ${roundTrips} ${roundTrips === 1 ? "round-trip" : "round-trips"})`
  );

  return {
    data,
    strategy,
    durationMs,
    queryCount,
    roundTrips,
    baselineEstimateMs: SEQUENTIAL_BASELINE_MS,
  };
}
