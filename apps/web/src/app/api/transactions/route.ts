import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAuth } from "@/lib/server/auth";
import {
  checkRateLimit,
  getClientIp,
  type RateLimitResult,
} from "@/lib/server/rate-limit";

const POST_RATE_LIMIT = { limit: 10, windowMs: 60_000 } as const;
const GET_RATE_LIMIT = { limit: 30, windowMs: 60_000 } as const;

const TransactionSchema = z.object({
  userId: z.uuid(),
  amount: z.number().positive().max(10_000),
});

function getRequestId(request: NextRequest): string {
  return request.headers.get("x-request-id") || crypto.randomUUID();
}

function rateLimitResponse(rateLimit: RateLimitResult) {
  return NextResponse.json(
    { error: "Too many requests" },
    {
      status: 429,
      headers: {
        "Retry-After": String(rateLimit.retryAfterSeconds),
        "X-RateLimit-Limit": String(rateLimit.limit),
        "X-RateLimit-Remaining": "0",
      },
    }
  );
}

export async function POST(request: NextRequest) {
  const requestId = getRequestId(request);

  try {
    // 1. Pre-auth IP rate limiting (mitigates unauthenticated spam/DoS)
    const ip = getClientIp(request);
    const ipLimit = checkRateLimit(
      `transactions:post:ip:${ip}`,
      POST_RATE_LIMIT
    );
    if (ipLimit.limited) {
      console.error(`[${requestId}] Transaction POST IP rate limit exceeded`);
      return rateLimitResponse(ipLimit);
    }

    // 2. Authentication
    const user = await verifyAuth(request);
    if (!user) {
      console.error(`[${requestId}] Unauthorized transaction POST attempt`);
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 3. Per-user rate limiting
    const userLimit = checkRateLimit(
      `transactions:post:user:${user.id}`,
      POST_RATE_LIMIT
    );
    if (userLimit.limited) {
      console.error(
        `[${requestId}] Transaction POST user rate limit exceeded for ${user.id}`
      );
      return rateLimitResponse(userLimit);
    }

    // 4. Safe JSON parsing & Zod input validation
    let body: unknown;
    try {
      body = await request.json();
    } catch (parseError) {
      console.error(`[${requestId}] Malformed JSON payload:`, parseError);
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const result = TransactionSchema.safeParse(body);
    if (!result.success) {
      console.error(
        `[${requestId}] Transaction validation failed:`,
        z.flattenError(result.error)
      );
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const { userId, amount } = result.data;

    // 5. Authorization (users may only create transactions for themselves)
    if (user.id !== userId) {
      console.error(
        `[${requestId}] Forbidden transaction attempt by ${user.id} for ${userId}`
      );
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 6. Safe operation (mock transaction processing)
    const transaction = {
      id: crypto.randomUUID(),
      userId,
      amount,
      timestamp: Date.now(),
    };

    return NextResponse.json({
      success: true,
      transactionId: transaction.id,
      timestamp: transaction.timestamp,
    });
  } catch (error) {
    // 7. Safe error handling (log details server-side, return generic message)
    console.error(`[${requestId}] Transaction POST error:`, error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const requestId = getRequestId(request);

  try {
    const ip = getClientIp(request);
    const ipLimit = checkRateLimit(`transactions:get:ip:${ip}`, GET_RATE_LIMIT);
    if (ipLimit.limited) {
      console.error(`[${requestId}] Transaction GET IP rate limit exceeded`);
      return rateLimitResponse(ipLimit);
    }

    const user = await verifyAuth(request);
    if (!user) {
      console.error(`[${requestId}] Unauthorized transaction GET attempt`);
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userLimit = checkRateLimit(
      `transactions:get:user:${user.id}`,
      GET_RATE_LIMIT
    );
    if (userLimit.limited) {
      console.error(
        `[${requestId}] Transaction GET user rate limit exceeded for ${user.id}`
      );
      return rateLimitResponse(userLimit);
    }

    // Scoped to the authenticated user
    return NextResponse.json({
      transactions: [
        { id: "1", userId: user.id, amount: 100, status: "completed" },
        { id: "2", userId: user.id, amount: 250, status: "pending" },
      ],
    });
  } catch (error) {
    console.error(`[${requestId}] Transaction GET error:`, error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
