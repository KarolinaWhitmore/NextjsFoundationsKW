import "server-only";
import type { NextRequest } from "next/server";

export interface AuthenticatedUser {
  id: string;
  role: "user" | "admin";
}

export const DEMO_USER_ID = "550e8400-e29b-41d4-a716-446655440000";

// Demo token map for local exercise testing only.
// In production, verify signed JWTs or session cookies via your auth provider.
const DEMO_TOKENS = new Map<string, AuthenticatedUser>([
  ["demo-token", { id: DEMO_USER_ID, role: "user" }],
]);

export async function verifyAuth(
  request: NextRequest
): Promise<AuthenticatedUser | null> {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    return null;
  }

  return DEMO_TOKENS.get(token) ?? null;
}
