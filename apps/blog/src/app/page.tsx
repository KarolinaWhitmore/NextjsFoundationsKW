import { fetchCategories, fetchPosts } from '@repo/api/blog';
import { Button } from '@repo/ui/components/button';
import Link from 'next/link';
import { Suspense } from 'react';

import { FilterControls } from './filter-controls';

const PAGE_SIZE = 9;

type BlogSearchParams = Promise<{
  category?: string;
  sort?: string;
  page?: string;
  q?: string;
}>;

function formatCardDate(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
}

function authorInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return `${first}${last}`.toUpperCase() || '?';
}

function listingHref({
  category,
  sort,
  page,
  q,
}: {
  category?: string;
  sort?: string;
  page?: number;
  q?: string;
}) {
  const params = new URLSearchParams();

  if (category) {
    params.set('category', category);
  }

  if (sort) {
    params.set('sort', sort);
  }

  if (q) {
    params.set('q', q);
  }

  if (page && page > 1) {
    params.set('page', String(page));
  }

  const query = params.toString();
  return query ? `/?${query}` : '/';
}

export default async function BlogHomePage({
  searchParams,
}: {
  searchParams: BlogSearchParams;
}) {
  const { category, sort, page, q } = await searchParams;
  const [posts, categories] = await Promise.all([
    fetchPosts(50),
    fetchCategories(),
  ]);

  const normalizedQuery = q?.trim().toLowerCase() ?? '';

  const filtered = posts.filter((post) => {
    if (category && post.category.toLowerCase() !== category.toLowerCase()) {
      return false;
    }

    if (normalizedQuery) {
      const matches =
        post.title.toLowerCase().includes(normalizedQuery) ||
        post.excerpt.toLowerCase().includes(normalizedQuery) ||
        post.category.toLowerCase().includes(normalizedQuery) ||
        post.author.name.toLowerCase().includes(normalizedQuery) ||
        post.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery));
      if (!matches) {
        return false;
      }
    }

    return true;
  });

  const sorted =
    sort === 'title'
      ? [...filtered].sort((a, b) => a.title.localeCompare(b.title))
      : filtered;

  const requestedPage = Number.parseInt(page ?? '1', 10);
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(
    Math.max(Number.isNaN(requestedPage) ? 1 : requestedPage, 1),
    pageCount
  );
  const visiblePosts = sorted.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <main className="flex flex-col gap-8">
      <header className="pt-2 pb-1">
        <h1 className="font-extralight text-5xl text-white tracking-tight sm:text-6xl">
          Blog
          {category ? (
            <span className="font-extralight text-[#3172FF]">
              {' '}
              / {category}
            </span>
          ) : null}
        </h1>
      </header>

      <Suspense
        fallback={
          <div className="h-12 animate-pulse rounded border border-white/20 bg-black" />
        }
      >
        <FilterControls
          categories={categories}
          currentCategory={category}
          currentQuery={q}
          currentSort={sort}
        />
      </Suspense>

      {visiblePosts.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-lg border border-white/20 bg-black p-8 text-white">
          <p className="font-light text-lg text-white">
            No posts match these filters.
          </p>
          <Button asChild className="h-11 px-5" variant="outline-white">
            <Link href="/">View all posts</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 border-white/20 border-t border-l md:grid-cols-2 lg:grid-cols-3">
          {visiblePosts.map((post) => (
            <article
              className="flex min-h-[280px] flex-col justify-between gap-6 border-white/20 border-r border-b bg-black p-6 transition-colors hover:bg-white/[0.04]"
              key={post.id}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-white">
                  <time dateTime={post.publishedAt.toISOString()}>
                    {formatCardDate(post.publishedAt)}
                  </time>
                  <span aria-hidden="true">·</span>
                  <span>{post.category}</span>
                </div>

                <Link className="group block" href={`/${post.slug}`}>
                  <h2 className="font-light text-2xl text-white leading-snug tracking-tight transition group-hover:text-[#3172FF]">
                    {post.title}
                  </h2>
                </Link>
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

                  <Link
                    className="shrink-0 text-[#3172FF] hover:underline"
                    href={`/${post.slug}`}
                  >
                    Read →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <nav
        aria-label="Blog pagination"
        className="flex items-center justify-between gap-4 border-white/15 border-t pt-6 text-sm"
      >
        <span className="font-mono text-white text-xs">
          Page {currentPage} of {pageCount} · {sorted.length}{' '}
          {sorted.length === 1 ? 'post' : 'posts'}
        </span>

        <div className="flex items-center gap-2">
          {currentPage > 1 ? (
            <Button asChild className="h-11 px-5" variant="outline-white">
              <Link
                href={listingHref({
                  category,
                  sort,
                  q,
                  page: currentPage - 1,
                })}
              >
                ← Previous
              </Link>
            </Button>
          ) : (
            <Button
              className="h-11 px-5"
              disabled
              type="button"
              variant="outline-white"
            >
              ← Previous
            </Button>
          )}

          {currentPage < pageCount ? (
            <Button asChild className="h-11 px-5" variant="outline-white">
              <Link
                href={listingHref({
                  category,
                  sort,
                  q,
                  page: currentPage + 1,
                })}
              >
                Next →
              </Link>
            </Button>
          ) : (
            <Button
              className="h-11 px-5"
              disabled
              type="button"
              variant="outline-white"
            >
              Next →
            </Button>
          )}
        </div>
      </nav>
    </main>
  );
}
