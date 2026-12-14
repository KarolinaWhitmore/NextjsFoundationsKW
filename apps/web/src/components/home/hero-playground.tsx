"use client";

import { Button } from "@repo/ui/components/button";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ParticlePalette } from "@/components/particle-field";
import { LAB_ROUTES, type LabRoute } from "@/lib/labs";

const ParticleField = dynamic(
  () => import("@/components/particle-field").then((mod) => mod.ParticleField),
  {
    ssr: false,
    loading: () => (
      <div aria-hidden="true" className="h-full w-full bg-black" />
    ),
  }
);

const PALETTE_OPTIONS: Array<{ value: ParticlePalette; label: string }> = [
  { value: "cobalt", label: "Cobalt" },
  { value: "default", label: "Classic" },
  { value: "emerald", label: "Emerald" },
  { value: "solar", label: "Solar" },
];

const SPEED_OPTIONS = [1, 2, 4] as const;

export function HeroPlayground() {
  const [palette, setPalette] = useState<ParticlePalette>("cobalt");
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [autoRotate, setAutoRotate] = useState(true);
  const [pulseTrigger, setPulseTrigger] = useState(0);

  const [isSpinning, setIsSpinning] = useState(false);
  const [spotlight, setSpotlight] = useState<LabRoute | null>(null);
  const spinTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) {
        window.clearInterval(spinTimerRef.current);
      }
    };
  }, []);

  function handleSpinRoulette() {
    if (spinTimerRef.current !== null) {
      window.clearInterval(spinTimerRef.current);
    }

    setIsSpinning(true);
    setPulseTrigger((prev) => prev + 1);

    let step = 0;
    const totalSteps = 10;
    const previousId = spotlight?.id;

    spinTimerRef.current = window.setInterval(() => {
      step += 1;
      const pool =
        step >= totalSteps && previousId && LAB_ROUTES.length > 1
          ? LAB_ROUTES.filter((route) => route.id !== previousId)
          : LAB_ROUTES;
      const picked = pool[Math.floor(Math.random() * pool.length)];
      if (picked) {
        setSpotlight(picked);
      }

      if (step >= totalSteps) {
        if (spinTimerRef.current !== null) {
          window.clearInterval(spinTimerRef.current);
          spinTimerRef.current = null;
        }
        setIsSpinning(false);
      }
    }, 65);
  }

  return (
    <section
      aria-labelledby="hero-heading"
      className="rounded-2xl border border-white/25 bg-black p-6 text-white md:p-8"
    >
      <div className="grid items-center gap-8 lg:grid-cols-12">
        {/* Left column: Narrative, CTAs, Route Roulette */}
        <div className="flex flex-col gap-6 lg:col-span-6">
          <div className="space-y-3">
            <div className="space-y-1">
              <p className="font-mono text-[#3172FF] text-xs uppercase tracking-[0.2em]">
                Next.js 16.4 · Turborepo · Multi-Zone
              </p>
              <h1
                className="font-extralight text-4xl text-white tracking-tight sm:text-5xl"
                id="hero-heading"
              >
                Build with Next.js Playground
              </h1>
            </div>
            <p className="max-w-xl text-base text-white leading-relaxed">
              Every commit in this repository wired up a live App Router
              experiment—from Cache Components and N+1 query benchmarks to
              multi-zone blog rewrites and this interactive Three.js GLSL
              shader.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              disabled={isSpinning}
              onClick={handleSpinRoulette}
              type="button"
              variant="brand"
            >
              {isSpinning ? "Spinning..." : "Spin Route Roulette"}
            </Button>

            <Button asChild variant="outline-white">
              <a href="/blog">Read the Blog</a>
            </Button>

            <Button asChild variant="outline-white">
              <a href="#labs">Browse {LAB_ROUTES.length} Labs</a>
            </Button>
          </div>

          {/* Route Roulette Spotlight Panel */}
          <div
            aria-live="polite"
            className="rounded-xl border border-white/25 bg-black p-4 text-white"
          >
            {spotlight ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[#3172FF] text-xs">
                      {spotlight.href}
                    </span>
                    <span className="rounded border border-white/30 px-1.5 py-0.5 font-mono text-[10px] text-white">
                      {spotlight.category}
                    </span>
                  </div>
                  <p className="font-semibold text-base text-white">
                    {spotlight.title}
                  </p>
                  <p className="text-sm text-white">{spotlight.description}</p>
                </div>

                <Button asChild className="shrink-0" size="sm" variant="brand">
                  {spotlight.isExternalZone ? (
                    <a href={spotlight.href}>Open Zone →</a>
                  ) : (
                    <Link href={spotlight.href}>Launch →</Link>
                  )}
                </Button>
              </div>
            ) : (
              <p className="text-sm text-white">
                Hit <strong className="text-white">Spin Route Roulette</strong>{" "}
                above to pick a random Next.js experiment, or drag the 3D
                particle sphere on the right.
              </p>
            )}
          </div>
        </div>

        {/* Right column: Interactive 3D Particle Sphere & Shader Controls */}
        <div className="flex flex-col gap-3 lg:col-span-6">
          <div className="relative h-[320px] w-full overflow-hidden rounded-xl border border-white/25 bg-black sm:h-[380px]">
            <ParticleField
              autoRotate={autoRotate}
              contained
              palette={palette}
              pulseTrigger={pulseTrigger}
              speedMultiplier={speedMultiplier}
            />
            <div className="pointer-events-none absolute top-3 left-3 rounded border border-white/25 bg-black/80 px-2.5 py-1 font-mono text-[11px] text-white">
              GLSL Perlin Sphere · Drag to orbit · Scroll to zoom
            </div>
          </div>

          <fieldset className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/25 bg-black p-3">
            <legend className="sr-only">Particle shader controls</legend>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-mono text-white text-xs">Shader:</span>
              {PALETTE_OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  onClick={() => setPalette(option.value)}
                  size="sm"
                  type="button"
                  variant={palette === option.value ? "brand" : "outline-white"}
                >
                  {option.label}
                </Button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {SPEED_OPTIONS.map((speed) => (
                <Button
                  key={speed}
                  onClick={() => setSpeedMultiplier(speed)}
                  size="sm"
                  type="button"
                  variant={
                    speedMultiplier === speed ? "brand" : "outline-white"
                  }
                >
                  {speed}x
                </Button>
              ))}

              <Button
                onClick={() => setAutoRotate((prev) => !prev)}
                size="sm"
                type="button"
                variant={autoRotate ? "brand" : "outline-white"}
              >
                {autoRotate ? "Orbit: On" : "Orbit: Off"}
              </Button>

              <Button
                onClick={() => setPulseTrigger((prev) => prev + 1)}
                size="sm"
                type="button"
                variant="outline-white"
              >
                Pulse
              </Button>
            </div>
          </fieldset>
        </div>
      </div>
    </section>
  );
}
