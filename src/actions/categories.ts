"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

// Helper to check user authority
async function checkAuth() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !["SUPER_ADMIN", "ADMIN"].includes((session.user as any).role)) {
    throw new Error("Unauthorized");
  }
}

export async function createMovieCategory(formData: FormData) {
  try {
    await checkAuth();

    const name = formData.get("name") as string;
    const slug = formData.get("slug") as string;

    if (!name || !slug) {
      throw new Error("Name and slug are required");
    }

    const cleanSlug = slug.trim().toLowerCase().replace(/\s+/g, "-");

    await db.movieCategory.create({
      data: {
        name: name.trim(),
        slug: cleanSlug,
      },
    });

    revalidatePath("/admin/categories");
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    console.error("Create category error:", error);
    return { error: error?.message || "Failed to create category" };
  }
}

export async function deleteMovieCategory(id: string) {
  try {
    await checkAuth();

    await db.movieCategory.delete({
      where: { id },
    });

    revalidatePath("/admin/categories");
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    console.error("Delete category error:", error);
    return { error: error?.message || "Failed to delete category" };
  }
}
