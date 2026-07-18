"use server";

import { db } from "@/lib/db";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { createAuditLog } from "@/lib/audit";

async function checkAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !["SUPER_ADMIN", "ADMIN"].includes((session.user as any).role)) {
    throw new Error("Unauthorized");
  }
  return session.user;
}

export async function updateSetting(key: string, value: string) {
  const user = await checkAdmin();

  const setting = await db.setting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });

  await createAuditLog({
    user,
    action: "UPDATE_SETTING",
    details: `Updated setting: ${key} = ${value.slice(0, 100)}${value.length > 100 ? "..." : ""}`,
  });

  revalidatePath("/");
  return { success: true, setting };
}

export async function updateSettingsBatch(settings: Record<string, string>) {
  const user = await checkAdmin();

  const updates = Object.entries(settings).map(([key, value]) =>
    db.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    })
  );

  await db.$transaction(updates, {
    timeout: 15000,
  });

  await createAuditLog({
    user,
    action: "UPDATE_SETTINGS_BATCH",
    details: `Batch updated ${Object.keys(settings).length} settings`,
  });

  revalidatePath("/");
  return { success: true };
}
