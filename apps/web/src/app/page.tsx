import { Button } from "@repo/ui/components/button";
import Link from "next/link";
import { Suspense } from "react";
import { HeroPlayground } from "@/components/home/hero-playground";
import { LabExplorer } from "@/components/home/lab-explorer";
import {
  LatestBlogPosts,
  LatestBlogPostsSkeleton,
} from "@/components/home/latest-blog-posts";
import { LiveVitalsHud } from "@/components/home/live-vitals-hud";
import { LAB_ROUTES } from "@/lib/labs";

export default function HomePage() {
  return (
    <main className="flex flex-col gap-8 pb-8">
      <HeroPlayground />

      <LiveVitalsHud />

      <Suspense fallback={<LatestBlogPostsSkeleton />}>
        <LatestBlogPosts />
      </Suspense>

      <LabExplorer routes={LAB_ROUTES} />

      <footer className="flex flex-col justify-between gap-4 rounded-xl border border-white/25 bg-black p-6 text-white sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="font-mono text-[#3172FF] text-xs uppercase tracking-[0.2em]">
            Architecture of This Page
          </p>
          <p className="text-sm text-white">
            Static Server Component shell · Client Islands (WebGL, Web Vitals,
            Lab Filter) · Streaming Suspense Blog Preview · Multi-Zone Rewrites
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button asChild size="sm" variant="outline-white">
            <Link href="/about">About</Link>
          </Button>
          <Button asChild size="sm" variant="outline-white">
            <Link href="/contact">Contact</Link>
          </Button>
          <Button asChild size="sm" variant="brand">
            <a href="/blog">Open Blog →</a>
          </Button>
        </div>
      </footer>
    </main>
  );
}
