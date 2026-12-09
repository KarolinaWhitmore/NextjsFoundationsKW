This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Core Web Vitals

This app instruments Core Web Vitals for both real user monitoring (field data) and local debugging:

| Metric | Measures | Target ("Good") | Key Optimizations |
| ------ | -------- | --------------- | ----------------- |
| **LCP** (Largest Contentful Paint) | Loading performance | `< 2.5s` (`< 2500ms`) | `next/image` with `preload`, responsive `sizes`, CDN caching |
| **INP** (Interaction to Next Paint) | Interactivity responsiveness | `< 200ms` | Code splitting, Server Components, minimizing client JS |
| **CLS** (Cumulative Layout Shift) | Visual stability | `< 0.1` | Image dimensions / aspect-ratio containers, `next/font` fallback metrics |

### Instrumentation Architecture

- **Real User Monitoring (Field Data):** `<Analytics />` and `<SpeedInsights />` in `src/app/layout.tsx` (and `apps/blog/src/app/layout.tsx` for multi-zone `/blog/*` routes). Google ranks pages using 28-day 75th-percentile Chrome field data—not synthetic Lighthouse lab scores.
- **Pre-Hydration Client Vitals:** `src/instrumentation-client.ts` invokes `registerWebVitals()` from `src/lib/web-vitals.ts` before React hydration begins, logging `LCP`, `INP`, and `CLS` in DevTools Console and posting measurements with `keepalive: true`.
- **Custom Reporting Endpoint:** `POST /api/analytics/vitals` (`src/app/api/analytics/vitals/route.ts`) validates incoming vitals payloads with Zod and logs them on the server.

### Verifying Improvements

1. Restart the dev server after changing `src/instrumentation-client.ts` (Fast Refresh does not reload it).
2. Inspect DevTools Console for `LCP:`, `INP:`, and `CLS:` logs after loading, interacting, and scrolling/switching tabs.
3. Use Chrome DevTools Lighthouse / Performance tab for lab diagnostics (e.g., confirming the LCP hero element on `/gallery`), and Vercel **Speed Insights** in production for real user data.

### Third-Party Scripts Audit

Google Analytics in `src/app/layout.tsx` uses `<GoogleAnalytics />` from `@next/third-parties/google` (conditionally rendered when `NEXT_PUBLIC_GA_ID` is set) instead of raw `<script>` tags and an inline `gtag` bootstrap. No page loads Polyfill.io or any mutable remote polyfill service.

| Script / Component | Location | Owner | Purpose | Loading Strategy |
| --- | --- | --- | --- | --- |
| `<GoogleAnalytics />` (`@next/third-parties/google`) | `src/app/layout.tsx` | Marketing / Product Analytics | GA4 page views and custom events (`NEXT_PUBLIC_GA_ID`) | `afterInteractive` (managed by `@next/third-parties`) |
| `<Analytics />` (`@vercel/analytics/next`) | `src/app/layout.tsx` | Platform / Product Analytics | Vercel Web Analytics page views and events | Managed deferred injection (`afterInteractive`) |
| `<SpeedInsights />` (`@vercel/speed-insights/next`) | `src/app/layout.tsx` | Platform / Web Performance | Production Real User Monitoring (including field **INP**) | Managed deferred injection (`afterInteractive`) |
| `registerWebVitals()` (`web-vitals`) | `src/instrumentation-client.ts` | Engineering (first-party) | Local & custom vital reporting (`POST /api/analytics/vitals`) | Pre-hydration first-party client hook |

#### Measured Lighthouse TBT (3 Production Runs on `/`, `NEXT_PUBLIC_GA_ID="G-TEST123456"`)

| Run | Analytics | Optional Widget | Run 1 / 2 / 3 TBT | Median TBT | Notes |
| --- | --- | --- | --- | ---: | --- |
| **Baseline** | Hand-rolled `<script async>` + inline `gtag` | None | `9 ms` / `23 ms` / `22 ms` | `22 ms` | Loads `gtag/js` (~159 kB transferred) + 1 `collect` `page_view` |
| **Isolation** | `googletagmanager.com` blocked | None | `8 ms` / `7 ms` / `8.5 ms` | `8 ms` | Isolates ~14 ms main-thread cost of `gtag/js` on `/` |
| **Candidate** | `<GoogleAnalytics />` (`@next/third-parties/google`) | None | `9 ms` / `25 ms` / `24 ms` | `24 ms` | Single `gtag/js` request + single `page_view` after hydration |

> Lab TBT on `/` is similar between Baseline (`22 ms`) and Candidate (`24 ms`) because `/` has minimal hydration work, so `afterInteractive` runs in the same initial Lighthouse TBT window; the migration removes inline `dangerouslySetInnerHTML` scripting and delegates loading/navigation handling to Next.js's maintained component.

#### Production INP Monitoring

Real-user **INP** in production is monitored via **Vercel Speed Insights** (`<SpeedInsights />` in `src/app/layout.tsx`), backed by the first-party `web-vitals` reporter (`POST /api/analytics/vitals`) for custom diagnostics and Chrome CrUX once deployed on a public domain.

## Query Performance Patterns

The `/posts/[slug]` route (`src/app/posts/[slug]/page.tsx`) backed by `src/lib/posts.ts` demonstrates eliminating sequential query waterfalls using `Promise.all()` and single-query relational joins over a realistic comment dataset (120 seeded comments paginated with `take: 20` and aggregate counts).

### Measured Server Timings (Simulated Mock Latencies)

| Strategy | Route | Queries | Round-Trips | Measured Server Log | Speedup vs Sequential |
| --- | --- | --- | --- | --- | --- |
| **Sequential (Waterfall)** | `/posts/my-first-post?strategy=sequential` | 3 | 3 | `603ms` | `1.0x` (baseline) |
| **Parallel (`Promise.all`)** *(default)* | `/posts/my-first-post` | 3 | 2 | `402ms` | `1.50x` faster |
| **Joined (ORM `include` / SQL `JOIN`)** | `/posts/my-first-post?strategy=joined` | 1 | 1 | `151ms` | `3.99x` faster |

> Note: Timings above reflect the exercise's simulated latencies (`200ms` per individual query, `150ms` for a combined query). On a real database, verify query plans, indexes, and returned row counts before making production performance claims.

### Verifying Query Speedups

```bash
# 1. Sequential baseline (~600ms)
curl -sS -o /dev/null -w "HTTP %{http_code} in %{time_total}s\n" \
  "http://localhost:3000/posts/my-first-post?strategy=sequential"

# 2. Default parallel Promise.all() (~400ms, >= 1.5x faster)
curl -sS -o /dev/null -w "HTTP %{http_code} in %{time_total}s\n" \
  "http://localhost:3000/posts/my-first-post"

# 3. Single combined/joined query (~150ms, ~4x faster)
curl -sS -o /dev/null -w "HTTP %{http_code} in %{time_total}s\n" \
  "http://localhost:3000/posts/my-first-post?strategy=joined"
```

Inspect server logs for `[post] Loaded "<slug>" in <duration>ms (<strategy>, ...)` entries.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
