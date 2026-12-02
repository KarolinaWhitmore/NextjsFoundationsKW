"use client";

import { useEffect } from "react";
import { ParticleStage } from "@/components/particle-stage";

export default function ErrorBoundary({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Root error boundary caught:", error);
  }, [error]);

  const message = error instanceof Error ? error.message : String(error);
  const digest =
    error instanceof Error && "digest" in error && error.digest != null
      ? String(error.digest)
      : undefined;

  return (
    <ParticleStage>
      <p className="mb-4 font-mono text-fuchsia-200/80 text-xs uppercase tracking-[0.35em]">
        Runtime error
      </p>
      <h1 className="mb-4 font-semibold text-5xl text-white tracking-tight">
        Something went wrong
      </h1>
      <p className="mb-6 text-fuchsia-100/90 text-lg">
        {message || "An unexpected error occurred"}
      </p>
      {digest ? (
        <p className="mb-8 font-mono text-sm text-white/80">{digest}</p>
      ) : null}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-full bg-white px-6 py-2.5 font-medium text-[#0f0e47] transition hover:bg-fuchsia-100"
        >
          Retry
        </button>
        <a
          href="/error-demo"
          className="rounded-full border border-white/40 px-6 py-2.5 font-medium text-white transition hover:bg-white/10"
        >
          Back to demo
        </a>
      </div>
    </ParticleStage>
  );
}
