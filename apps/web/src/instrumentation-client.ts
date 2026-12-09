import { registerWebVitals } from "./lib/web-vitals";

// Initialize web vitals tracking before React hydration
// so metrics are captured from the earliest possible moment.
try {
  registerWebVitals();
} catch (error) {
  console.error("Failed to initialize web vitals instrumentation:", error);
}
