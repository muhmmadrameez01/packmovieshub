import { db } from "./db";

export async function getDbUserId(user: any): Promise<string | null> {
  if (!user) return null;
  const userId = typeof user === "string" ? user : user.id;
  const email = typeof user === "object" ? user.email : null;

  if (!userId) return null;

  try {
    const dbUser = await db.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (dbUser) return dbUser.id;

    if (email) {
      const realUser = await db.user.findUnique({
        where: { email },
        select: { id: true },
      });
      if (realUser) return realUser.id;
    }
  } catch (error) {
    console.warn("Error resolving database user ID:", error);
  }

  return null;
}

interface CreateAuditLogInput {
  userId?: string | null;
  user?: any;
  action: string;
  details: string;
  ipAddress?: string | null;
}

export async function createAuditLog({
  userId,
  user,
  action,
  details,
  ipAddress,
}: CreateAuditLogInput) {
  let resolvedUserId: string | null = null;

  const targetUser = user || userId;
  if (targetUser) {
    resolvedUserId = await getDbUserId(targetUser);
  }

  return db.auditLog.create({
    data: {
      userId: resolvedUserId,
      action,
      details,
      ipAddress,
    },
  });
}
