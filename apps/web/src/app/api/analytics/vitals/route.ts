import { NextResponse } from "next/server";
import { z } from "zod";

const vitalPayloadSchema = z.object({
  id: z.string().min(1),
  name: z.enum(["LCP", "INP", "CLS", "FCP", "TTFB"]),
  value: z.number().finite(),
  rating: z.enum(["good", "needs-improvement", "poor"]),
  url: z.string().min(1),
  timestamp: z.number().finite(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = vitalPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid vitals payload" },
        { status: 400 }
      );
    }

    // Log to your analytics system (e.g., database, external service)
    console.log("Core Web Vitals:", parsed.data);

    // Store in database or forward to analytics service
    // await db.vitals.create({ data: parsed.data })

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to record vitals" },
      { status: 500 }
    );
  }
}
