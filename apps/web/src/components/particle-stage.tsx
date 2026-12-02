"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

const ParticleField = dynamic(
  () => import("@/components/particle-field").then((mod) => mod.ParticleField),
  { ssr: false }
);

export function ParticleStage({
  children,
  layout = "overlay",
}: {
  children: ReactNode;
  layout?: "overlay" | "stacked" | "above";
}) {
  if (layout === "above") {
    return (
      <div className="fixed inset-0 flex flex-col bg-[#0f0e47]">
        <div className="relative min-h-0 w-full flex-1">
          <ParticleField fit="parent" />
        </div>
        <div className="flex w-full shrink-0 flex-col items-center px-8 pb-16 text-center">
          <div className="flex w-full max-w-xl flex-col items-center">
            {children}
          </div>
        </div>
      </div>
    );
  }

  if (layout === "stacked") {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center gap-8 bg-black px-6">
        <div className="h-[min(58vh,620px)] w-full max-w-4xl">
          <ParticleField contained />
        </div>
        <div className="flex w-full max-w-xl flex-col items-center text-center">
          {children}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="fixed inset-0 bg-[#0f0e47]" />
      <ParticleField />
      <div className="pointer-events-none fixed inset-0 z-10 flex items-end justify-center p-8 pb-16">
        <div className="pointer-events-auto flex w-full max-w-xl flex-col items-center text-center [&_h1]:[text-shadow:0_10px_30px_rgb(15_14_71)] [&_p]:[text-shadow:0_2px_14px_rgb(15_14_71)]">
          {children}
        </div>
      </div>
    </>
  );
}
