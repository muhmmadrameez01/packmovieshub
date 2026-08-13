"use server";

import { db } from "@/lib/db";
import { blogFormSchema } from "@/schemas/blog.schema";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { createAuditLog, getDbUserId } from "@/lib/audit";

async function checkAdminOrEditor() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes((session.user as any).role)) {
    throw new Error("Unauthorized");
  }
  return session.user;
}

export async function createBlog(rawInput: any) {
  const user = await checkAdminOrEditor();
  let parsed: any;
  try {
    parsed = blogFormSchema.parse(rawInput);
  } catch (err: any) {
    if (err?.errors?.[0]) {
      const issue = err.errors[0];
      throw new Error(`Validation Error: ${issue.path.join(".")} - ${issue.message}`);
    }
    throw err;
  }

  const { categoryIds, tagIds, seoSetting, ...blogData } = parsed;

  let createdSeoId: string | undefined = undefined;
  if (seoSetting) {
    const seo = await db.seoSetting.create({
      data: seoSetting,
    });
    createdSeoId = seo.id;
  }

  const dbUserId = await getDbUserId(user);
  if (!dbUserId) {
    throw new Error("Authorized user has no database record. Please ensure the database is seeded and log in again.");
  }

  const blog = await db.blog.create({
    data: {
      ...blogData,
      authorId: dbUserId,
      seoSettingId: createdSeoId || null,
      categories: {
        connect: categoryIds.map((id: string) => ({ id })),
      },
      tags: {
        connect: tagIds.map((id: string) => ({ id })),
      },
    },
  });

  await createAuditLog({
    user,
    action: "CREATE_BLOG",
    details: `Created blog post: ${blog.title} (ID: ${blog.id})`,
  });

  revalidatePath("/blogs");
  return { success: true, blog };
}

export async function updateBlog(id: string, rawInput: any) {
  const user = await checkAdminOrEditor();
  let parsed: any;
  try {
    parsed = blogFormSchema.parse(rawInput);
  } catch (err: any) {
    if (err?.errors?.[0]) {
      const issue = err.errors[0];
      throw new Error(`Validation Error: ${issue.path.join(".")} - ${issue.message}`);
    }
    throw err;
  }

  const { categoryIds, tagIds, seoSetting, ...blogData } = parsed;

  const existingBlog = await db.blog.findUnique({
    where: { id },
  });

  if (!existingBlog) {
    throw new Error("Blog not found");
  }

  let seoId = existingBlog.seoSettingId;
  if (seoSetting) {
    if (seoId) {
      await db.seoSetting.update({
        where: { id: seoId },
        data: seoSetting,
      });
    } else {
      const seo = await db.seoSetting.create({
        data: seoSetting,
      });
      seoId = seo.id;
    }
  }

  const blog = await db.blog.update({
    where: { id },
    data: {
      ...blogData,
      seoSettingId: seoId || null,
      categories: {
        set: [],
        connect: categoryIds.map((id: string) => ({ id })),
      },
      tags: {
        set: [],
        connect: tagIds.map((id: string) => ({ id })),
      },
    },
  });

  await createAuditLog({
    user,
    action: "UPDATE_BLOG",
    details: `Updated blog post: ${blog.title} (ID: ${blog.id})`,
  });

  revalidatePath("/blogs");
  revalidatePath(`/blogs/${blog.slug}`);
  return { success: true, blog };
}

export async function deleteBlog(id: string) {
  const user = await checkAdminOrEditor();
  const blog = await db.blog.findUnique({
    where: { id },
  });

  if (!blog) {
    throw new Error("Blog not found");
  }

  await db.blog.delete({
    where: { id },
  });

  if (blog.seoSettingId) {
    await db.seoSetting.delete({
      where: { id: blog.seoSettingId },
    });
  }

  await createAuditLog({
    user,
    action: "DELETE_BLOG",
    details: `Deleted blog post: ${blog.title} (ID: ${blog.id})`,
  });

  revalidatePath("/blogs");
  return { success: true };
}

export async function getBlogForEdit(id: string) {
  await checkAdminOrEditor();
  const blog = await db.blog.findUnique({
    where: { id },
    include: {
      categories: { select: { id: true } },
      tags: { select: { id: true } },
      seoSetting: true,
    },
  });
  return blog;
}
