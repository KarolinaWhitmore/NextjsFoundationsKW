import { fetchPostBySlug, fetchPosts } from '@repo/api/blog';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';

// Deduplicate direct server data access between generateMetadata and PostPage
const getPost = cache(fetchPostBySlug);

export async function generateStaticParams() {
  const posts = await fetchPosts(10); // Pre-render top 10 posts

  return posts.map((post) => ({
    slug: post.slug,
  }));
}

type Props = {
  params: Promise<{ slug: string }>;
};

function formatPostDate(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function authorInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return `${first}${last}`.toUpperCase() || '?';
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return {
      title: 'Post Not Found',
      description: 'The requested blog post could not be found.',
    };
  }

  return {
    title: post.title,
    description: post.excerpt,
    keywords: post.tags.join(', '),
    authors: [{ name: post.author.name }],
    alternates: {
      canonical: `/${slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: [
        {
          url: post.coverImage,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
      type: 'article',
      publishedTime: post.publishedAt.toISOString(),
      authors: [post.author.name],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images: [post.coverImage],
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8">
      <Link className="text-[#3172FF] text-sm hover:underline" href="/">
        ← Back to Blog
      </Link>

      <article className="flex flex-col gap-8">
        <header className="flex flex-col gap-4 border-white/15 border-b pb-8">
          <div className="flex flex-wrap items-center gap-2 text-sm text-white">
            <time dateTime={post.publishedAt.toISOString()}>
              {formatPostDate(post.publishedAt)}
            </time>
            <span aria-hidden="true">·</span>
            <span>{post.category}</span>
            <span aria-hidden="true">·</span>
            <span>{post.readingTime} min read</span>
          </div>

          <h1 className="font-extralight text-4xl text-white leading-tight tracking-tight sm:text-5xl">
            {post.title}
          </h1>

          <div className="flex items-center gap-3 pt-1">
            <span
              aria-hidden="true"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-white/30 bg-black font-mono text-white text-xs"
            >
              {authorInitials(post.author.name)}
            </span>
            <div className="text-sm">
              <p className="font-medium text-white">{post.author.name}</p>
              <p className="text-white text-xs">{post.author.bio}</p>
            </div>
          </div>
        </header>

        <div className="space-y-5 text-base text-white leading-relaxed">
          {post.content.split('\n\n').map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <footer className="flex flex-wrap gap-2 border-white/15 border-t pt-6">
          {post.tags.map((tag) => (
            <span
              className="rounded-full border border-white/25 bg-black px-3 py-1 font-mono text-white text-xs"
              key={tag}
            >
              {tag}
            </span>
          ))}
        </footer>
      </article>
    </main>
  );
}
