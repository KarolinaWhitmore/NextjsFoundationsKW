import Link from "next/link";
import { Suspense } from "react";
import { ParticleStage } from "@/components/particle-stage";

export default function ErrorDemoPage(props: {
  searchParams: Promise<{ throw?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <ParticleStage layout="above">
          <p className="text-fuchsia-100/80 text-lg">Loading...</p>
        </ParticleStage>
      }
    >
      <ErrorDemoContent searchParams={props.searchParams} />
    </Suspense>
  );
}

async function ErrorDemoContent({
  searchParams,
}: {
  searchParams: Promise<{ throw?: string }>;
}) {
  const params = await searchParams;

  if (params.throw === "true") {
    throw new Error("This error was triggered intentionally for testing");
  }

  return (
    <ParticleStage layout="above">
      <p className="mb-4 font-mono text-fuchsia-200/80 text-xs uppercase tracking-[0.35em]">
        Error boundary
      </p>
      <h1 className="mb-4 font-semibold text-5xl text-white tracking-tight">
        Error Boundary Demo
      </h1>
      <p className="mb-8 max-w-md text-fuchsia-100/80 text-lg">
        This page demonstrates how error boundaries work in Next.js. Trigger an
        error to see the nested boundary catch it.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/error-demo?throw=true"
          className="rounded-full bg-white px-6 py-2.5 font-medium text-[#0f0e47] transition hover:bg-fuchsia-100"
        >
          Trigger an error
        </Link>
        <Link
          href="/error-demo"
          className="rounded-full border border-white/40 px-6 py-2.5 font-medium text-white transition hover:bg-white/10"
        >
          Load normally
        </Link>
      </div>
    </ParticleStage>
  );
}
