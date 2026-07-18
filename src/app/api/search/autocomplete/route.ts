import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q") || "";

    if (!query || query.length < 2) {
      return NextResponse.json([]);
    }

    const matches = await db.movie.findMany({
      where: {
        status: "PUBLISHED",
        OR: [
          { title: { contains: query } },
          { slug: { contains: query } },
        ],
      },
      select: {
        id: true,
        title: true,
        slug: true,
        posterUrl: true,
        contentType: true,
        quality: true,
      },
      take: 8,
    });

    return NextResponse.json(matches);
  } catch (error: any) {
    console.error("Autocomplete search error:", error);
    // Return empty array on database-offline / error to prevent UI crash
    return NextResponse.json([]);
  }
}
