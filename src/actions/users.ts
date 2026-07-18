"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import bcrypt from "bcryptjs";

async function checkSuperAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || (session.user as any).role !== "SUPER_ADMIN") {
    throw new Error("Unauthorized. Only SUPER_ADMIN can manage user roles.");
  }
}

export async function updateUserRole(userId: string, newRole: "SUPER_ADMIN" | "ADMIN" | "EDITOR" | "USER") {
  try {
    await checkSuperAdmin();

    await db.user.update({
      where: { id: userId },
      data: { role: newRole },
    });

    revalidatePath("/admin/users");
    return { success: true };
  } catch (error: any) {
    console.error("Update user role error:", error);
    return { error: error?.message || "Failed to update user role" };
  }
}

export async function createUser(formData: FormData) {
  try {
    await checkSuperAdmin();

    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const role = formData.get("role") as "SUPER_ADMIN" | "ADMIN" | "EDITOR" | "USER";

    if (!name || !email || !password || !role) {
      throw new Error("All fields are required");
    }

    const existingUser = await db.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (existingUser) {
      throw new Error("Email already registered");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await db.user.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: hashedPassword,
        role: role,
      },
    });

    revalidatePath("/admin/users");
    return { success: true };
  } catch (error: any) {
    console.error("Create user error:", error);
    return { error: error?.message || "Failed to create user" };
  }
}
