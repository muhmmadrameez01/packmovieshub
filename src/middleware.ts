import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

// Simple in-memory Token Bucket rate limiter for development/single-instance server
const rateLimitMap = new Map<string, { tokens: number; lastRefill: number }>();
const BUCKET_CAPACITY = 60; // Max requests allowed in a burst
const REFILL_RATE = 2; // Tokens refilled per second
const REFILL_INTERVAL = 1000; // Refill check interval in ms

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const clientBucket = rateLimitMap.get(ip) || { tokens: BUCKET_CAPACITY, lastRefill: now };

  // Calculate elapsed time and refilled tokens
  const elapsed = now - clientBucket.lastRefill;
  const refilledTokens = Math.floor(elapsed / REFILL_INTERVAL) * REFILL_RATE;

  if (refilledTokens > 0) {
    clientBucket.tokens = Math.min(BUCKET_CAPACITY, clientBucket.tokens + refilledTokens);
    clientBucket.lastRefill = now;
  }

  // Deduct token
  if (clientBucket.tokens > 0) {
    clientBucket.tokens -= 1;
    rateLimitMap.set(ip, clientBucket);
    return false; // Not rate limited
  }

  return true; // Rate limited!
}

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;
    
    // 1. Rate Limiting check (Ignore static files and images)
    if (
      !path.startsWith("/_next") &&
      !path.startsWith("/static") &&
      !path.match(/\.(png|jpg|jpeg|gif|svg|ico|webp)$/)
    ) {
      const ip = (req as any).ip || req.headers.get("x-forwarded-for") || "unknown-ip";
      if (isRateLimited(ip)) {
        return new NextResponse("Too Many Requests. Rate limit exceeded.", {
          status: 429,
          headers: {
            "Content-Type": "text/plain",
            "Retry-After": "30",
          },
        });
      }
    }

    // 2. Role-Based Access Control check for admin routes
    if (path.startsWith("/admin")) {
      const role = token?.role;
      const isStaff = role && ["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(role as string);
      
      if (!isStaff) {
        return NextResponse.redirect(new URL("/", req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Enforce auth only for admin routes
        const path = req.nextUrl.pathname;
        if (path.startsWith("/admin")) {
          return !!token;
        }
        return true;
      },
    },
  }
);

// Matcher covering admin pages and API endpoints
export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};
