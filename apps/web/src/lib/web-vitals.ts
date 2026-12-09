import { type Metric, onCLS, onINP, onLCP } from "web-vitals";

/**
 * Core Web Vitals "good" thresholds (75th percentile of real users):
 * - LCP (Largest Contentful Paint): < 2500ms (2.5s)
 * - INP (Interaction to Next Paint): < 200ms
 * - CLS (Cumulative Layout Shift): < 0.1
 */
export const WEB_VITAL_THRESHOLDS = {
  LCP: 2500,
  INP: 200,
  CLS: 0.1,
} as const;

export function registerWebVitals() {
  onLCP((metric) => {
    console.log(
      "LCP:",
      metric.value,
      "ms",
      `Target: <${WEB_VITAL_THRESHOLDS.LCP}ms`
    );
    sendToAnalytics(metric);
  });

  onINP((metric) => {
    console.log(
      "INP:",
      metric.value,
      "ms",
      `Target: <${WEB_VITAL_THRESHOLDS.INP}ms`
    );
    sendToAnalytics(metric);
  });

  onCLS((metric) => {
    console.log("CLS:", metric.value, `Target: <${WEB_VITAL_THRESHOLDS.CLS}`);
    sendToAnalytics(metric);
  });
}

function sendToAnalytics(metric: Metric) {
  const { id, name, value, rating } = metric;

  fetch("/api/analytics/vitals", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    keepalive: true,
    body: JSON.stringify({
      id,
      name,
      value,
      rating,
      url: window.location.pathname,
      timestamp: Date.now(),
    }),
  }).catch((error) => {
    console.error("Failed to send vitals:", error);
  });
}
