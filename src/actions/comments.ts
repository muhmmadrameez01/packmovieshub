"use server";

import { db } from "@/lib/db";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

// 1. Comment actions
export async function createComment(data: {
  content: string;
  movieId?: string;
  blogId?: string;
  guestName?: string;
  guestEmail?: string;
  parentId?: string;
}) {
  const session = await getServerSession(authOptions);
  
  let userId: string | null = null;
  let isStaff = false;

  if (session && session.user) {
    userId = (session.user as any).id;
    isStaff = ["SUPER_ADMIN", "ADMIN", "EDITOR"].includes((session.user as any).role);
  }

  // If no user and no guest name, reject
  if (!userId && (!data.guestName || data.guestName.trim() === "")) {
    throw new Error("You must provide a name to comment.");
  }

  const comment = await db.comment.create({
    data: {
      content: data.content,
      userId,
      guestName: data.guestName || null,
      guestEmail: data.guestEmail || null,
      movieId: data.movieId || null,
      blogId: data.blogId || null,
      parentId: data.parentId || null,
      // Auto-approve comments from Admins/Editors, other users require manual approval
      approved: isStaff,
    },
  });

  if (data.movieId) {
    revalidatePath(`/movies/${data.movieId}`);
  }
  if (data.blogId) {
    revalidatePath(`/blogs/${data.blogId}`);
  }

  return { success: true, comment };
}

export async function approveComment(id: string) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes((session.user as any).role)) {
    throw new Error("Unauthorized");
  }

  const comment = await db.comment.update({
    where: { id },
    data: { approved: true },
  });

  return { success: true, comment };
}

export async function deleteComment(id: string) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    throw new Error("Unauthorized");
  }

  const comment = await db.comment.findUnique({ where: { id } });
  if (!comment) throw new Error("Comment not found");

  // Allow comment owner or Admins/Editors to delete
  const isOwner = comment.userId === (session.user as any).id;
  const isStaff = ["SUPER_ADMIN", "ADMIN", "EDITOR"].includes((session.user as any).role);

  if (!isOwner && !isStaff) {
    throw new Error("Unauthorized");
  }

  await db.comment.delete({ where: { id } });

  // Revalidate paths if possible
  if (comment.movieId) revalidatePath(`/movies/${comment.movieId}`);
  if (comment.blogId) revalidatePath(`/blogs/${comment.blogId}`);

  return { success: true };
}

// 2. Movie interaction counter increasers
export async function incrementMovieViews(id: string) {
  try {
    await db.movie.update({
      where: { id },
      data: {
        views: { increment: 1 },
      },
    });
    return { success: true };
  } catch (error) {
    console.error("Error incrementing views:", error);
    return { success: false };
  }
}

export async function incrementMovieDownloads(id: string) {
  try {
    await db.movie.update({
      where: { id },
      data: {
        downloadsCount: { increment: 1 },
      },
    });
    return { success: true };
  } catch (error) {
    console.error("Error incrementing downloads:", error);
    return { success: false };
  }
}
