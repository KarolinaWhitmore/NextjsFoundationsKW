'use client';

import {
  Brain,
  Briefcase,
  ChartColumn,
  Check,
  ChevronDown,
  Code,
  Cpu,
  FilterX,
  LayoutGrid,
  type LucideIcon,
  Megaphone,
  Package,
  Palette,
  Server,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

type FilterControlsProps = {
  categories: string[];
  currentCategory?: string;
  currentSort?: string;
};

const categoryIcons: Record<string, LucideIcon> = {
  Technology: Cpu,
  Design: Palette,
  Business: Briefcase,
  Marketing: Megaphone,
  Development: Code,
  Product: Package,
  Engineering: Wrench,
  'Data Science': ChartColumn,
  'AI/ML': Brain,
  DevOps: Server,
};

function FilterChip({
  label,
  icon: Icon,
  selected,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1 text-sm text-white ${
        selected ? 'border-transparent bg-blue-600' : 'border-white bg-black'
      }`}
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
      {selected ? (
        <Check className="size-4 shrink-0" aria-hidden="true" />
      ) : null}
    </button>
  );
}

export function FilterControls({
  categories,
  currentCategory,
  currentSort,
}: FilterControlsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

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

  const pushQuery = (name: string, value: string) => {
    const query = createQueryString(name, value);
    router.push(query ? `${pathname}?${query}` : pathname);
  };

  const clearFilters = () => {
    router.push(pathname);
  };

  const categoryIsActive = (category: string) =>
    currentCategory?.toLowerCase() === category.toLowerCase();

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex flex-wrap gap-2">
        <FilterChip
          label="All"
          icon={LayoutGrid}
          selected={!currentCategory}
          onClick={() => pushQuery('category', '')}
        />
        {categories.map((category) => (
          <FilterChip
            key={category}
            label={category}
            icon={categoryIcons[category] ?? Sparkles}
            selected={categoryIsActive(category)}
            onClick={() => pushQuery('category', category)}
          />
        ))}
      </div>

      <div className="relative">
        <select
          value={currentSort === 'title' ? 'title' : ''}
          onChange={(event) => pushQuery('sort', event.target.value)}
          className="appearance-none rounded border border-white bg-black py-1 pr-10 pl-3 text-sm text-white"
          aria-label="Sort posts"
        >
          <option value="">Default order</option>
          <option value="title">Sort by title</option>
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-white"
          aria-hidden="true"
        />
      </div>

      <button
        type="button"
        onClick={clearFilters}
        className="inline-flex items-center gap-1 text-sm text-white"
      >
        <FilterX className="size-4" aria-hidden="true" />
        <span className="underline">Clear filters</span>
      </button>
    </div>
  );
}
