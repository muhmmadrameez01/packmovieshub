import * as React from "react";
import { db } from "@/lib/db";
import { AdPosition } from "@prisma/client";

interface AdSlotProps {
  position: AdPosition;
  className?: string;
}

export async function AdSlot({ position, className }: AdSlotProps) {
  try {
    const ad = await db.ad.findFirst({
      where: {
        position,
        active: true,
      },
    });

    if (!ad || !ad.code) {
      // In development / preview, we display a subtle gold border banner placeholder
      if (process.env.NODE_ENV !== "production") {
        return (
          <div className={`w-full py-4 border border-dashed border-gold/20 bg-secondary/15 rounded-lg flex items-center justify-center text-[10px] text-gold/60 font-semibold uppercase tracking-widest ${className}`}>
            [Ad space: {position}]
          </div>
        );
      }
      return null;
    }

    return (
      <div
        className={`w-full flex justify-center items-center ${className}`}
        dangerouslySetInnerHTML={{ __html: ad.code }}
      />
    );
  } catch (error) {
    // If DB is offline, fall back to simple preview placeholder
    return (
      <div className={`w-full py-4 border border-dashed border-gold/20 bg-secondary/15 rounded-lg flex items-center justify-center text-[10px] text-gold/60 font-semibold uppercase tracking-widest ${className}`}>
        [Ad space: {position}]
      </div>
    );
  }
}
