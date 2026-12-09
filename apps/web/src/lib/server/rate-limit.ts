import "server-only";
import type { NextRequest } from "next/server";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export interface RateLimitOptions {
  limit?: number;
  windowMs?: number;
}

export interface RateLimitResult {
  limited: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
}

const DEFAULT_LIMIT = 10;
const DEFAULT_WINDOW_MS = 60_000;
const CLEANUP_THRESHOLD = 1_000;

// In-memory store for single-instance demo use.
// Use a distributed Redis store (e.g., Upstash Redis from Vercel Marketplace) in production.
const requestCounts = new Map<string, RateLimitEntry>();

function pruneExpiredEntries(now: number): void {
  if (requestCounts.size < CLEANUP_THRESHOLD) {
    return;
  }
  for (const [key, entry] of requestCounts) {
    if (now > entry.resetAt) {
      requestCounts.delete(key);
    }
  }
}

export function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp;
  }

  return "unknown";
}

export function checkRateLimit(
  identifier: string,
  options: RateLimitOptions = {}
): RateLimitResult {
  const limit = options.limit ?? DEFAULT_LIMIT;
  const windowMs = options.windowMs ?? DEFAULT_WINDOW_MS;
  const now = Date.now();

  pruneExpiredEntries(now);

  const entry = requestCounts.get(identifier);

  if (!entry || now > entry.resetAt) {
    requestCounts.set(identifier, { count: 1, resetAt: now + windowMs });
    return {
      limited: false,
      limit,
      remaining: Math.max(0, limit - 1),
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((entry.resetAt - now) / 1000)
  );

  if (entry.count >= limit) {
    return {
      limited: true,
      limit,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  entry.count += 1;
  return {
    limited: false,
    limit,
    remaining: Math.max(0, limit - entry.count),
    retryAfterSeconds,
  };
}

export function resetRateLimitsForTests(): void {
  if (process.env.NODE_ENV !== "production") {
    requestCounts.clear();
  }
}
