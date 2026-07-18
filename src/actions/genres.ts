"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

async function checkAuth() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !["SUPER_ADMIN", "ADMIN"].includes((session.user as any).role)) {
    throw new Error("Unauthorized");
  }
}

export async function createGenre(formData: FormData) {
  try {
    await checkAuth();

    const name = formData.get("name") as string;
    const slug = formData.get("slug") as string;

    if (!name || !slug) {
      throw new Error("Name and slug are required");
    }

    const cleanSlug = slug.trim().toLowerCase().replace(/\s+/g, "-");

    await db.genre.create({
      data: {
        name: name.trim(),
        slug: cleanSlug,
      },
    });

    revalidatePath("/admin/genres");
    return { success: true };
  } catch (error: any) {
    console.error("Create genre error:", error);
    return { error: error?.message || "Failed to create genre" };
  }
}

export async function deleteGenre(id: string) {
  try {
    await checkAuth();

    await db.genre.delete({
      where: { id },
    });

    revalidatePath("/admin/genres");
    return { success: true };
  } catch (error: any) {
    console.error("Delete genre error:", error);
    return { error: error?.message || "Failed to delete genre" };
  }
}
