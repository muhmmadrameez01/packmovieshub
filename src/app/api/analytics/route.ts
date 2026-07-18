import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { type, path, keyword, userAgent } = body;

    // Get IP hash for GDPR-compliant privacy mapping
    const ip = req.headers.get("x-forwarded-for") || "unknown-ip";
    const ipHash = crypto.createHash("sha256").update(ip).digest("hex");

    if (type === "search" && keyword) {
      // Upsert search keyword count
      await db.searchKeyword.upsert({
        where: { keyword: keyword.trim().toLowerCase() },
        update: { count: { increment: 1 } },
        create: { keyword: keyword.trim().toLowerCase(), count: 1 },
      });
      return NextResponse.json({ success: true });
    }

    if (type === "pageview" && path) {
      // Log visitor detail
      await db.visitorLog.create({
        data: {
          ipHash,
          userAgent: userAgent || null,
          path,
          country: req.headers.get("x-vercel-ip-country") || "Local/Unknown",
        },
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid log type" }, { status: 400 });
  } catch (error: any) {
    console.error("Analytics log error:", error);
    return NextResponse.json({ error: error?.message || "Internal error" }, { status: 500 });
  }
}
