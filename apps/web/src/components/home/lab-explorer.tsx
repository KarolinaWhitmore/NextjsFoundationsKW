"use client";

import { Button } from "@repo/ui/components/button";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { LAB_CATEGORIES, type LabCategory, type LabRoute } from "@/lib/labs";

type FilterCategory = "All" | LabCategory;

export function LabExplorer({ routes }: { routes: readonly LabRoute[] }) {
  const [selectedCategory, setSelectedCategory] =
    useState<FilterCategory>("All");
  const [query, setQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const tagName = target?.tagName;
      if (
        tagName === "INPUT" ||
        tagName === "TEXTAREA" ||
        target?.isContentEditable
      ) {
        return;
      }
      event.preventDefault();
      searchInputRef.current?.focus();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredRoutes = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return routes.filter((route) => {
      if (selectedCategory !== "All" && route.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      return (
        route.title.toLowerCase().includes(normalizedQuery) ||
        route.href.toLowerCase().includes(normalizedQuery) ||
        route.description.toLowerCase().includes(normalizedQuery) ||
        route.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [query, routes, selectedCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<FilterCategory, number> = {
      All: routes.length,
      "Rendering & Caching": 0,
      "Data & Performance": 0,
      "Routing & UI": 0,
      "Security & Ops": 0,
    };
    for (const route of routes) {
      counts[route.category] += 1;
    }
    return counts;
  }, [routes]);

  const hasActiveFilters = selectedCategory !== "All" || query.trim() !== "";

  return (
    <section
      aria-labelledby="labs-heading"
      className="flex flex-col gap-8 rounded-xl border border-white/25 bg-black p-6 text-white md:p-8"
      id="labs"
    >
      <header className="space-y-1">
        <p className="font-mono text-[#3172FF] text-xs uppercase tracking-[0.2em]">
          Interactive Route Directory
        </p>
        <h2
          className="font-extralight text-4xl text-white tracking-tight sm:text-5xl"
          id="labs-heading"
        >
          Course Labs & Demos
        </h2>
      </header>

      <div className="flex flex-col gap-3 border-white/15 border-b pb-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Category filter chips */}
        <fieldset className="flex flex-wrap items-center gap-1">
          <legend className="sr-only">Filter labs by category</legend>
          {(["All", ...LAB_CATEGORIES] as const).map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                aria-pressed={isActive}
                className={`shrink-0 rounded-full px-2.5 py-1.5 text-sm transition ${
                  isActive
                    ? "bg-brand font-medium text-brand-foreground"
                    : "text-white hover:bg-white/10"
                }`}
                key={category}
                onClick={() => setSelectedCategory(category)}
                type="button"
              >
                {category} ({categoryCounts[category]})
              </button>
            );
          })}
        </fieldset>

        <div className="flex shrink-0 flex-wrap items-center gap-2 lg:justify-end">
          <div className="relative flex-1 sm:flex-initial">
            <label className="sr-only" htmlFor="lab-search">
              Filter labs by keyword or route
            </label>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
            <input
              className="w-full rounded-full border border-white/25 bg-black py-1.5 pr-10 pl-8 text-sm text-white placeholder:text-white/60 focus:border-white focus:outline-none focus:ring-2 focus:ring-[#3172FF] sm:w-64 xl:w-72"
              id="lab-search"
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setQuery("");
                  searchInputRef.current?.blur();
                }
              }}
              placeholder="Filter labs, routes, hooks..."
              ref={searchInputRef}
              type="search"
              value={query}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded border border-white/25 px-1.5 py-0.5 font-mono text-[10px] text-white"
            >
              /
            </span>
          </div>

          {hasActiveFilters ? (
            <button
              className="rounded-full border border-white/25 bg-black px-3.5 py-1.5 text-sm text-white transition hover:bg-white/10"
              onClick={() => {
                setQuery("");
                setSelectedCategory("All");
              }}
              type="button"
            >
              Reset
            </button>
          ) : null}
        </div>
      </div>

      {/* Cards */}
      {filteredRoutes.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-lg border border-white/20 bg-black p-8 text-white">
          <p className="font-light text-lg text-white">
            No routes match &ldquo;{query}&rdquo; in {selectedCategory}.
          </p>
          <Button
            className="h-11 px-5"
            onClick={() => {
              setQuery("");
              setSelectedCategory("All");
            }}
            type="button"
            variant="outline-white"
          >
            Reset filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 border-white/20 border-t border-l md:grid-cols-2 lg:grid-cols-3">
          {filteredRoutes.map((route) => (
            <article
              className="flex min-h-[250px] flex-col justify-between gap-6 border-white/20 border-r border-b bg-black p-6 text-white transition-colors hover:bg-white/[0.04]"
              key={route.id}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-white">
                  <span className="font-mono text-[#3172FF]">{route.href}</span>
                  <span aria-hidden="true">·</span>
                  <span>{route.category}</span>
                </div>

                {route.isExternalZone ? (
                  <a className="group block" href={route.href}>
                    <h3 className="font-light text-2xl text-white leading-snug tracking-tight transition group-hover:text-[#3172FF]">
                      {route.title}
                    </h3>
                  </a>
                ) : (
                  <Link className="group block" href={route.href}>
                    <h3 className="font-light text-2xl text-white leading-snug tracking-tight transition group-hover:text-[#3172FF]">
                      {route.title}
                    </h3>
                  </Link>
                )}
              </div>

              <div className="space-y-4">
                <p className="text-sm text-white leading-relaxed">
                  {route.description}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 border-white/15 border-t pt-3 text-xs">
                  <span className="font-mono text-white">
                    {route.tags.join(" · ")}
                  </span>

                  <div className="flex items-center gap-2.5">
                    {route.id === "n-plus-one" ? (
                      <>
                        <Link
                          className="font-mono text-white underline-offset-4 hover:underline"
                          href="/posts/eliminating-n-plus-one?strategy=sequential"
                        >
                          Sequential
                        </Link>
                        <span aria-hidden="true" className="text-white/50">
                          ·
                        </span>
                        <Link
                          className="font-mono text-white underline-offset-4 hover:underline"
                          href="/posts/eliminating-n-plus-one?strategy=joined"
                        >
                          Joined
                        </Link>
                        <span aria-hidden="true" className="text-white/50">
                          ·
                        </span>
                      </>
                    ) : null}

                    {route.isExternalZone ? (
                      <a
                        className="shrink-0 text-[#3172FF] hover:underline"
                        href={route.href}
                      >
                        Open Zone →
                      </a>
                    ) : (
                      <Link
                        className="shrink-0 text-[#3172FF] hover:underline"
                        href={route.href}
                      >
                        Open Lab →
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
