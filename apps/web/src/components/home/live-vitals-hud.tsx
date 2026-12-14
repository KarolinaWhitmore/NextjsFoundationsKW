"use client";

import { useEffect, useState } from "react";
import { type Metric, onCLS, onFCP, onINP, onLCP, onTTFB } from "web-vitals";

type VitalKey = "TTFB" | "FCP" | "LCP" | "INP" | "CLS";

type VitalSnapshot = {
  value: number | null;
  rating: Metric["rating"] | "pending";
};

type VitalSpec = {
  key: VitalKey;
  label: string;
  target: string;
  unit: string;
  decimals: number;
};

const VITAL_SPECS: readonly VitalSpec[] = [
  {
    key: "TTFB",
    label: "Time to First Byte",
    target: "<800ms",
    unit: "ms",
    decimals: 0,
  },
  {
    key: "FCP",
    label: "First Contentful Paint",
    target: "<1800ms",
    unit: "ms",
    decimals: 0,
  },
  {
    key: "LCP",
    label: "Largest Contentful Paint",
    target: "<2500ms",
    unit: "ms",
    decimals: 0,
  },
  {
    key: "INP",
    label: "Interaction to Next Paint",
    target: "<200ms",
    unit: "ms",
    decimals: 0,
  },
  {
    key: "CLS",
    label: "Cumulative Layout Shift",
    target: "<0.1",
    unit: "",
    decimals: 3,
  },
];

const INITIAL_SNAPSHOTS: Record<VitalKey, VitalSnapshot> = {
  TTFB: { value: null, rating: "pending" },
  FCP: { value: null, rating: "pending" },
  LCP: { value: null, rating: "pending" },
  INP: { value: null, rating: "pending" },
  CLS: { value: null, rating: "pending" },
};

function formatVitalValue(
  value: number | null,
  decimals: number,
  unit: string
): string {
  if (value === null) {
    return "—";
  }
  const formatted =
    decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
  return `${formatted}${unit}`;
}

function ratingBadge(rating: VitalSnapshot["rating"]): {
  text: string;
  className: string;
} {
  switch (rating) {
    case "good":
      return {
        text: "GOOD",
        className: "border-emerald-400/60 bg-black text-emerald-300",
      };
    case "needs-improvement":
      return {
        text: "FAIR",
        className: "border-amber-400/60 bg-black text-amber-300",
      };
    case "poor":
      return {
        text: "POOR",
        className: "border-rose-400/60 bg-black text-rose-300",
      };
    default:
      return {
        text: "LIVE",
        className: "border-white/30 bg-black text-white",
      };
  }
}

export function LiveVitalsHud() {
  const [vitals, setVitals] =
    useState<Record<VitalKey, VitalSnapshot>>(INITIAL_SNAPSHOTS);

  useEffect(() => {
    const update = (key: VitalKey) => (metric: Metric) => {
      setVitals((prev) => ({
        ...prev,
        [key]: { value: metric.value, rating: metric.rating },
      }));
    };

    onTTFB(update("TTFB"));
    onFCP(update("FCP"));
    onLCP(update("LCP"));
    onINP(update("INP"), { reportAllChanges: true });
    onCLS(update("CLS"), { reportAllChanges: true });
  }, []);

  return (
    <section
      aria-labelledby="vitals-hud-heading"
      className="rounded-xl border border-white/25 bg-black p-5 text-white"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-block size-2 rounded-full bg-emerald-400"
          />
          <h2
            className="font-semibold text-base text-white"
            id="vitals-hud-heading"
          >
            Live Core Web Vitals
          </h2>
        </div>
        <p className="font-mono text-xs text-white">
          Measured in-browser via web-vitals · Click controls to test INP
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {VITAL_SPECS.map((spec) => {
          const snapshot = vitals[spec.key];
          const badge = ratingBadge(snapshot.rating);

          return (
            <div
              className="rounded-lg border border-white/25 bg-black p-3.5 text-white"
              key={spec.key}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-semibold text-[#3172FF] text-xs">
                  {spec.key}
                </span>
                <span
                  className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${badge.className}`}
                >
                  {badge.text}
                </span>
              </div>
              <p className="mt-2 font-bold font-mono text-2xl text-white">
                {formatVitalValue(snapshot.value, spec.decimals, spec.unit)}
              </p>
              <p className="mt-1 text-xs text-white">
                {spec.label} ({spec.target})
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
