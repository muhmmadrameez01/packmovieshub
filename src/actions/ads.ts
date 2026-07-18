"use server";

import { db } from "@/lib/db";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { createAuditLog } from "@/lib/audit";
import { AdPosition } from "@prisma/client";

async function checkAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !["SUPER_ADMIN", "ADMIN"].includes((session.user as any).role)) {
    throw new Error("Unauthorized");
  }
  return session.user;
}

export async function saveAd(data: {
  id?: string;
  name: string;
  position: AdPosition;
  code: string;
  active?: boolean;
}) {
  const user = await checkAdmin();

  let ad;
  if (data.id) {
    ad = await db.ad.update({
      where: { id: data.id },
      data: {
        name: data.name,
        position: data.position,
        code: data.code,
        active: data.active !== undefined ? data.active : true,
      },
    });
  } else {
    ad = await db.ad.create({
      data: {
        name: data.name,
        position: data.position,
        code: data.code,
        active: data.active !== undefined ? data.active : true,
      },
    });
  }

  await createAuditLog({
    user,
    action: "SAVE_AD",
    details: `${data.id ? "Updated" : "Created"} ad unit: ${ad.name} (Position: ${ad.position})`,
  });

  revalidatePath("/");
  return { success: true, ad };
}

export async function toggleAd(id: string) {
  const user = await checkAdmin();
  const ad = await db.ad.findUnique({ where: { id } });

  if (!ad) {
    throw new Error("Ad unit not found");
  }

  const updatedAd = await db.ad.update({
    where: { id },
    data: { active: !ad.active },
  });

  await createAuditLog({
    user,
    action: "TOGGLE_AD",
    details: `Toggled ad unit: ${ad.name} to ${!ad.active}`,
  });

  revalidatePath("/");
  return { success: true, ad: updatedAd };
}

export async function deleteAd(id: string) {
  const user = await checkAdmin();
  const ad = await db.ad.findUnique({ where: { id } });

  if (!ad) {
    throw new Error("Ad unit not found");
  }

  await db.ad.delete({ where: { id } });

  await createAuditLog({
    user,
    action: "DELETE_AD",
    details: `Deleted ad unit: ${ad.name}`,
  });

  revalidatePath("/");
  return { success: true };
}
