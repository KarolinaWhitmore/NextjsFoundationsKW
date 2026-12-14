'use client';

import { ChevronDown, Search, X } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

type FilterControlsProps = {
  categories: string[];
  currentCategory?: string;
  currentSort?: string;
  currentQuery?: string;
};

function CategoryPill({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      aria-pressed={selected}
      className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm transition ${
        selected
          ? 'bg-brand font-medium text-brand-foreground'
          : 'text-white hover:bg-white/10'
      }`}
      onClick={onClick}
      type="button"
    >
      {label}
    </button>
  );
}

export function FilterControls({
  categories,
  currentCategory,
  currentSort,
  currentQuery = '',
}: FilterControlsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = useState(currentQuery);

  useEffect(() => {
    setSearchValue(currentQuery);
  }, [currentQuery]);

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());

      if (value) {
        params.set(name, value);
      } else {
        params.delete(name);
      }

      if (name !== 'page') {
        params.delete('page');
      }

      return params.toString();
    },
    [searchParams]
  );

  const pushQuery = useCallback(
    (name: string, value: string) => {
      const query = createQueryString(name, value);
      router.push(query ? `${pathname}?${query}` : pathname);
    },
    [createQueryString, pathname, router]
  );

  const clearFilters = () => {
    setSearchValue('');
    router.push(pathname);
  };

  const categoryIsActive = (category: string) =>
    currentCategory?.toLowerCase() === category.toLowerCase();

  const hasActiveFilters = Boolean(
    currentCategory || currentSort || currentQuery
  );

  return (
    <div className="flex flex-col gap-4 border-white/15 border-b pb-5">
      <div className="flex flex-wrap items-center justify-end gap-2.5">
        <form
          className="relative flex-1 sm:flex-initial"
          onSubmit={(event) => {
            event.preventDefault();
            pushQuery('q', searchValue.trim());
          }}
        >
          <label className="sr-only" htmlFor="blog-search">
            Search articles
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-white"
          />
          <input
            className="w-full rounded-full border border-white/25 bg-black py-1.5 pr-8 pl-8 text-sm text-white placeholder:text-white/60 focus:border-white focus:outline-none focus:ring-2 focus:ring-[#3172FF] sm:w-64"
            id="blog-search"
            onChange={(event) => {
              const nextValue = event.target.value;
              setSearchValue(nextValue);
              if (nextValue === '' && currentQuery) {
                pushQuery('q', '');
              }
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setSearchValue('');
                if (currentQuery) {
                  pushQuery('q', '');
                }
              }
            }}
            placeholder="Search..."
            type="search"
            value={searchValue}
          />
          {searchValue ? (
            <button
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-white hover:opacity-80"
              onClick={() => {
                setSearchValue('');
                if (currentQuery) {
                  pushQuery('q', '');
                }
              }}
              type="button"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          ) : null}
        </form>

        <div className="relative">
          <select
            aria-label="Sort posts"
            className="appearance-none rounded-full border border-white/25 bg-black py-1.5 pr-8 pl-3.5 text-sm text-white focus:border-white focus:outline-none focus:ring-2 focus:ring-[#3172FF]"
            onChange={(event) => pushQuery('sort', event.target.value)}
            value={currentSort === 'title' ? 'title' : ''}
          >
            <option value="">Latest</option>
            <option value="title">Title A–Z</option>
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-white"
          />
        </div>

        {hasActiveFilters ? (
          <button
            className="rounded-full border border-white/25 bg-black px-3 py-1.5 text-sm text-white transition hover:bg-white/10"
            onClick={clearFilters}
            type="button"
          >
            Reset
          </button>
        ) : null}
      </div>

      <nav
        aria-label="Blog categories"
        className="flex w-full flex-wrap items-center gap-1.5 lg:justify-between"
      >
        <CategoryPill
          label="All"
          onClick={() => pushQuery('category', '')}
          selected={!currentCategory}
        />
        {categories.map((category) => (
          <CategoryPill
            key={category}
            label={category}
            onClick={() => pushQuery('category', category)}
            selected={categoryIsActive(category)}
          />
        ))}
      </nav>
    </div>
  );
}
