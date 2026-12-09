import { Button } from "@repo/ui/components/button";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  getPostData,
  JOINED_LATENCY_MS,
  parseQueryStrategy,
  QUERY_LATENCY_MS,
  type QueryStrategy,
  SEQUENTIAL_BASELINE_MS,
} from "@/lib/posts";

type PostPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ strategy?: string }>;
};

const STRATEGY_OPTIONS: Array<{
  value: QueryStrategy;
  label: string;
  estimate: string;
  summary: string;
}> = [
  {
    value: "parallel",
    label: "Parallel (Promise.all)",
    estimate: `~${QUERY_LATENCY_MS * 2}ms`,
    summary:
      "Fetches post first for authorId and post.id, then runs author and comments concurrently with Promise.all().",
  },
  {
    value: "sequential",
    label: "Sequential (Waterfall)",
    estimate: `~${SEQUENTIAL_BASELINE_MS}ms`,
    summary:
      "Awaits post, author, and comments one after another—each query waits for the previous round-trip.",
  },
  {
    value: "joined",
    label: "Joined (Single Query)",
    estimate: `~${JOINED_LATENCY_MS}ms`,
    summary:
      "Simulates one ORM include / SQL JOIN returning selected author fields, the latest 20 comments, and aggregate counts.",
  },
];

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function strategyHref(slug: string, strategy: QueryStrategy): string {
  const encodedSlug = encodeURIComponent(slug);
  if (strategy === "parallel") {
    return `/posts/${encodedSlug}`;
  }
  return `/posts/${encodedSlug}?strategy=${strategy}`;
}

async function PostContent({ params, searchParams }: PostPageProps) {
  // Opt subtree into request time so performance.now() is never called during prerender
  await connection();

  const [{ slug }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);
  const strategy = parseQueryStrategy(resolvedSearchParams.strategy);

  const result = await getPostData(slug, strategy);
  if (!result) {
    notFound();
  }

  const { data, durationMs, queryCount, roundTrips, baselineEstimateMs } =
    result;
  const { post, author, comments, counts } = data;
  const speedup =
    durationMs > 0 ? (baselineEstimateMs / durationMs).toFixed(1) : "1.0";
  const activeOption =
    STRATEGY_OPTIONS.find((option) => option.value === strategy) ??
    STRATEGY_OPTIONS[0];

  return (
    <div className="space-y-8 text-white">
      {/* Navigation and sample slugs */}
      <nav
        aria-label="Post navigation"
        className="flex flex-wrap items-center justify-between gap-3 text-sm"
      >
        <div className="flex flex-wrap items-center gap-4">
          <Link className="text-[#3172FF] hover:underline" href="/">
            ← Home
          </Link>
          <Link
            className="text-[#3172FF] hover:underline"
            href="/posts/my-first-post"
          >
            my-first-post
          </Link>
          <Link
            className="text-[#3172FF] hover:underline"
            href="/posts/eliminating-n-plus-one"
          >
            eliminating-n-plus-one
          </Link>
        </div>
        <Link className="text-[#3172FF] hover:underline" href="/posts/missing">
          Test not-found.tsx →
        </Link>
      </nav>

      {/* Query strategy switcher */}
      <section aria-label="Query strategy switcher" className="space-y-3">
        <p className="font-semibold text-sm text-white uppercase tracking-wide">
          Query Strategy
        </p>
        <div className="flex flex-wrap gap-3">
          {STRATEGY_OPTIONS.map((option) => {
            const isActive = option.value === strategy;
            return (
              <Button
                asChild
                key={option.value}
                variant={isActive ? "brand" : "outline-white"}
              >
                <Link href={strategyHref(slug, option.value)}>
                  {option.label} ({option.estimate})
                </Link>
              </Button>
            );
          })}
        </div>
      </section>

      {/* Live timing telemetry */}
      <section
        aria-label="Query performance telemetry"
        className="rounded-lg border border-white bg-black p-5 text-white"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-semibold text-lg text-white">
            Query Timing ({activeOption?.label})
          </h2>
          <span className="font-bold font-mono text-2xl text-white">
            {durationMs}ms
          </span>
        </div>

        <p className="mt-2 text-sm text-white">{activeOption?.summary}</p>

        <dl className="mt-4 grid grid-cols-1 gap-3 border-white/30 border-t pt-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-white">Queries Executed</dt>
            <dd className="font-mono font-semibold text-base text-white">
              {queryCount} {queryCount === 1 ? "query" : "queries"}
            </dd>
          </div>
          <div>
            <dt className="text-white">Database Round-Trips</dt>
            <dd className="font-mono font-semibold text-base text-white">
              {roundTrips} {roundTrips === 1 ? "round-trip" : "round-trips"}
            </dd>
          </div>
          <div>
            <dt className="text-white">vs ~{baselineEstimateMs}ms Baseline</dt>
            <dd className="font-mono font-semibold text-base text-white">
              {strategy === "sequential"
                ? "1.0x (baseline)"
                : `${speedup}x faster`}
            </dd>
          </div>
        </dl>
      </section>

      {/* Post content */}
      <article className="space-y-6">
        <header className="space-y-2 border-white/30 border-b pb-6">
          <p className="font-mono text-sm text-white">/{post.slug}</p>
          <h1 className="font-bold text-3xl text-white">{post.title}</h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-white">
            <span>
              By <strong>{author.name}</strong> ({author.role})
            </span>
            <span aria-hidden="true">•</span>
            <time dateTime={post.createdAt.toISOString()}>
              {formatDate(post.createdAt)}
            </time>
            <span aria-hidden="true">•</span>
            <span>{counts.likes.toLocaleString("en-US")} likes</span>
            <span aria-hidden="true">•</span>
            <span>{counts.comments.toLocaleString("en-US")} comments</span>
          </div>
        </header>

        <div className="space-y-4 leading-relaxed text-white">
          {post.content.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </article>

      {/* Comments section */}
      <section aria-labelledby="comments-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            className="font-semibold text-white text-xl"
            id="comments-heading"
          >
            Comments ({counts.comments})
          </h2>
          <p className="text-sm text-white">
            Showing latest {comments.length} of {counts.comments} comments
          </p>
        </div>

        <ul className="space-y-3">
          {comments.map((comment) => (
            <li
              className="rounded-lg border border-white bg-black p-4 text-white"
              key={comment.id}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <strong className="text-white">{comment.author}</strong>
                <time
                  className="font-mono text-xs text-white"
                  dateTime={comment.createdAt.toISOString()}
                >
                  {formatDate(comment.createdAt)}
                </time>
              </div>
              <p className="mt-1 text-white">{comment.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Code comparison reference */}
      <section
        aria-labelledby="pattern-reference-heading"
        className="rounded-lg border border-white bg-black p-5 text-white"
      >
        <h2
          className="mb-3 font-semibold text-lg text-white"
          id="pattern-reference-heading"
        >
          Pattern Comparison
        </h2>
        <pre className="overflow-x-auto font-mono text-xs text-white sm:text-sm">
          {`// 1. Sequential waterfall (~${SEQUENTIAL_BASELINE_MS}ms, 3 round-trips)
const post = await fetchPost(slug);
const author = await fetchAuthor(post.authorId);
const comments = await fetchComments(post.id);

// 2. Parallel with Promise.all() (~${QUERY_LATENCY_MS * 2}ms, 2 round-trips — default)
const post = await fetchPost(slug);
const [author, comments] = await Promise.all([
  fetchAuthor(post.authorId),
  fetchComments(post.id),
]);

// 3. Single ORM include / SQL JOIN (~${JOINED_LATENCY_MS}ms, 1 round-trip)
const postData = await db.post.findUnique({
  where: { slug },
  include: {
    author: { select: { id: true, name: true, avatar: true } },
    comments: { orderBy: { createdAt: "desc" }, take: 20 },
    _count: { select: { comments: true, likes: true } },
  },
});`}
        </pre>
        <p className="mt-3 text-xs text-white">
          Note: Latencies above come from simulated exercise delays. On a real
          database, verify query plans, indexes, and returned row counts before
          assuming a join is faster.
        </p>
      </section>
    </div>
  );
}

function PostSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading post"
      className="animate-pulse space-y-6 text-white"
    >
      <div className="rounded-lg border border-white/40 bg-black p-5">
        <div className="mb-3 h-6 w-48 rounded bg-white/20" />
        <div className="h-4 w-full rounded bg-white/15" />
      </div>
      <div className="space-y-3">
        <div className="h-9 w-3/4 rounded bg-white/20" />
        <div className="h-4 w-1/2 rounded bg-white/15" />
        <div className="h-24 w-full rounded bg-white/15" />
      </div>
      <div className="space-y-3">
        <div className="h-6 w-40 rounded bg-white/20" />
        <div className="h-20 w-full rounded-lg border border-white/30 bg-black" />
        <div className="h-20 w-full rounded-lg border border-white/30 bg-black" />
      </div>
    </section>
  );
}

export default function PostPage({ params, searchParams }: PostPageProps) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Suspense fallback={<PostSkeleton />}>
        <PostContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
