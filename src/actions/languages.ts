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

export async function createLanguage(formData: FormData) {
  try {
    await checkAuth();

    const name = formData.get("name") as string;
    const slug = formData.get("slug") as string;

    if (!name || !slug) {
      throw new Error("Name and slug are required");
    }

    const cleanSlug = slug.trim().toLowerCase().replace(/\s+/g, "-");

    // Create dynamic seoSetting first
    const seo = await db.seoSetting.create({
      data: {
        seoTitle: `${name.trim()} Movies & Subtitles - Pack Movies Hub`,
        seoDescription: `Download movies dubbed or subtitled in ${name.trim()} language on Pack Movies Hub.`,
      },
    });

    await db.language.create({
      data: {
        name: name.trim(),
        slug: cleanSlug,
        seoSettingId: seo.id,
      },
    });

    revalidatePath("/admin/languages");
    return { success: true };
  } catch (error: any) {
    console.error("Create language error:", error);
    return { error: error?.message || "Failed to create language" };
  }
}

export async function deleteLanguage(id: string) {
  try {
    await checkAuth();

    const language = await db.language.findUnique({
      where: { id },
      select: { seoSettingId: true },
    });

    await db.language.delete({
      where: { id },
    });

    if (language?.seoSettingId) {
      await db.seoSetting.delete({
        where: { id: language.seoSettingId },
      });
    }

    revalidatePath("/admin/languages");
    return { success: true };
  } catch (error: any) {
    console.error("Delete language error:", error);
    return { error: error?.message || "Failed to delete language" };
  }
}
