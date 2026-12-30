import { NextResponse } from "next/server";
import { readDb } from "@/lib/server/db";

export async function GET() {
  const db = await readDb();
  const halls = db.functionHalls
    .filter((h) => h.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((h) => ({
      ...h,
      images: db.hallImages
        .filter((img) => img.hallId === h.id)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    }));

  return NextResponse.json({
    halls,
    settings: {
      holdDurationMinutes: db.ownerSettings.holdDurationMinutes,
      defaultAdvancePercentage: db.ownerSettings.defaultAdvancePercentage,
      cancellationPolicy: db.ownerSettings.cancellationPolicy,
    },
  });
}
