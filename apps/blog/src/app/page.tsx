import { fetchCategories, fetchPosts } from '@repo/api/blog';
import Link from 'next/link';
import { Suspense } from 'react';

import { FilterControls } from './filter-controls';

const PAGE_SIZE = 5;

type BlogSearchParams = Promise<{
  category?: string;
  sort?: string;
  page?: string;
}>;

function listingHref({
  category,
  sort,
  page,
}: {
  category?: string;
  sort?: string;
  page?: number;
}) {
  const params = new URLSearchParams();

  if (category) {
    params.set('category', category);
  }

  if (sort) {
    params.set('sort', sort);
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
  const { category, sort, page } = await searchParams;
  const [posts, categories] = await Promise.all([
    fetchPosts(50),
    fetchCategories(),
  ]);

  const filtered = category
    ? posts.filter(
        (post) => post.category.toLowerCase() === category.toLowerCase()
      )
    : posts;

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
      <h1 className="font-bold text-4xl">
        Blog
        {category ? (
          <span className="font-normal text-white"> in {category}</span>
        ) : null}
      </h1>

      <Suspense
        fallback={<div className="h-10 animate-pulse rounded bg-gray-100" />}
      >
        <FilterControls
          categories={categories}
          currentCategory={category}
          currentSort={sort}
        />
      </Suspense>

      {visiblePosts.length === 0 ? (
        <p className="text-white">No posts match these filters.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {visiblePosts.map((post) => (
            <article
              key={post.id}
              className="flex flex-col gap-2 border-b pb-6"
            >
              <Link href={`/${post.slug}`} className="hover:underline">
                <h2 className="font-semibold text-2xl">{post.title}</h2>
              </Link>
              <p className="text-sm text-white">
                {post.category} · {post.readingTime} min read ·{' '}
                {post.publishedAt.toLocaleDateString()}
              </p>
              <p className="text-white">{post.excerpt}</p>
              <Link
                href={`/${post.slug}`}
                className="text-sm text-[#3172FF] hover:underline"
              >
                Read more →
              </Link>
            </article>
          ))}
        </div>
      )}

      <div className="flex items-center gap-4 text-sm">
        {currentPage > 1 ? (
          <Link
            href={listingHref({
              category,
              sort,
              page: currentPage - 1,
            })}
            className="text-[#3172FF] hover:underline"
          >
            Previous
          </Link>
        ) : (
          <span className="text-white">Previous</span>
        )}
        <span className="text-white">
          Page {currentPage} of {pageCount}
        </span>
        {currentPage < pageCount ? (
          <Link
            href={listingHref({
              category,
              sort,
              page: currentPage + 1,
            })}
            className="text-[#3172FF] hover:underline"
          >
            Next
          </Link>
        ) : (
          <span className="text-white">Next</span>
        )}
      </div>
    </main>
  );
}
