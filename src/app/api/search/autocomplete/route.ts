import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q") || "";

    if (!query || query.length < 2) {
      return NextResponse.json([]);
    }

    const cleanQuery = query.trim();
    const words = cleanQuery.split(/\s+/).filter(Boolean);
    const where: any = {
      status: "PUBLISHED",
    };

    if (words.length > 0) {
      where.AND = words.map((word) => ({
        OR: [
          { title: { contains: word, mode: "insensitive" } },
          { slug: { contains: word, mode: "insensitive" } },
        ]
      }));
    }

    const matches = await db.movie.findMany({
      where,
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
