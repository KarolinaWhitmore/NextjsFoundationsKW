import { fetchPosts } from "@repo/api/blog";
import { Button } from "@repo/ui/components/button";
import { connection } from "next/server";

function formatCardDate(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

function authorInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase() || "?";
}

export async function LatestBlogPosts() {
  // Opt into request time so dynamic Faker dates/posts stream cleanly with cacheComponents
  await connection();
  const posts = await fetchPosts(3);

  return (
    <section
      aria-labelledby="latest-blog-heading"
      className="flex flex-col gap-8 rounded-xl border border-white/25 bg-black p-6 text-white md:p-8"
    >
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-[#3172FF] text-xs uppercase tracking-[0.2em]">
            Multi-Zone · apps/blog (port 3001)
          </p>
          <h2
            className="font-extralight text-4xl text-white tracking-tight sm:text-5xl"
            id="latest-blog-heading"
          >
            Latest from the Blog
          </h2>
        </div>

        {/* Standard <a> triggers full navigation across Next.js zones (/blog -> apps/blog) */}
        <Button asChild className="h-11 px-5" variant="outline-white">
          <a href="/blog">Visit /blog →</a>
        </Button>
      </header>

      <div className="grid grid-cols-1 border-white/20 border-t border-l md:grid-cols-3">
        {posts.map((post) => (
          <article
            className="flex min-h-[260px] flex-col justify-between gap-6 border-white/20 border-r border-b bg-black p-6 text-white transition-colors hover:bg-white/[0.04]"
            key={post.id}
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-white text-xs">
                <time dateTime={post.publishedAt.toISOString()}>
                  {formatCardDate(post.publishedAt)}
                </time>
                <span aria-hidden="true">·</span>
                <span>{post.category}</span>
              </div>

              <h3 className="font-light text-2xl text-white leading-snug tracking-tight">
                <a
                  className="transition hover:text-[#3172FF]"
                  href={`/blog/${post.slug}`}
                >
                  {post.title}
                </a>
              </h3>
            </div>

            <div className="space-y-4">
              <p className="line-clamp-3 text-sm text-white leading-relaxed">
                {post.excerpt}
              </p>

              <div className="flex items-center justify-between gap-3 border-white/15 border-t pt-3 text-xs">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-5 shrink-0 items-center justify-center rounded-full border border-white/30 bg-black font-mono text-[10px] text-white"
                  >
                    {authorInitials(post.author.name)}
                  </span>
                  <span className="truncate text-white">
                    {post.author.name}
                  </span>
                </div>

                <a
                  className="shrink-0 text-[#3172FF] hover:underline"
                  href={`/blog/${post.slug}`}
                >
                  Read →
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function LatestBlogPostsSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading latest blog posts"
      className="flex animate-pulse flex-col gap-8 rounded-xl border border-white/25 bg-black p-6 text-white md:p-8"
    >
      <div className="flex items-end justify-between">
        <div className="space-y-2">
          <div className="h-3 w-48 rounded bg-white/15" />
          <div className="h-10 w-64 rounded bg-white/20" />
        </div>
        <div className="h-11 w-32 rounded-md border border-white/25 bg-black" />
      </div>
      <div className="grid grid-cols-1 border-white/20 border-t border-l md:grid-cols-3">
        {[1, 2, 3].map((slot) => (
          <div
            className="h-64 border-white/20 border-r border-b bg-black p-6"
            key={slot}
          >
            <div className="h-3 w-28 rounded bg-white/15" />
            <div className="mt-4 h-7 w-full rounded bg-white/20" />
            <div className="mt-6 h-16 w-full rounded bg-white/15" />
          </div>
        ))}
      </div>
    </section>
  );
}
