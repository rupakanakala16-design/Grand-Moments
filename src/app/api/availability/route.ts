import { NextResponse } from "next/server";
import { readDb } from "@/lib/server/db";
import {
  computeDayAvailability,
  computeMonthAvailability,
} from "@/lib/server/availability-engine";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const hallSlug = searchParams.get("hallSlug");
  const hallId = searchParams.get("hallId");
  const yearParam = searchParams.get("year");
  const monthParam = searchParams.get("month"); // 1-12
  const dateParam = searchParams.get("date");

  const db = await readDb();
  const hall =
    (hallId && db.functionHalls.find((h) => h.id === hallId)) ||
    (hallSlug && db.functionHalls.find((h) => h.slug === hallSlug)) ||
    db.functionHalls.find((h) => h.isActive);

  if (!hall) {
    return NextResponse.json({ error: "Function hall not found." }, { status: 404 });
  }

  if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
    const day = computeDayAvailability(db, hall.id, dateParam);
    return NextResponse.json({
      hall: {
        id: hall.id,
        slug: hall.slug,
        name: hall.name,
        capacity: hall.capacity,
        startingPrice: hall.startingPrice,
      },
      day,
    });
  }

  const now = new Date();
  const year = yearParam ? Number(yearParam) : now.getFullYear();
  const monthZero = monthParam ? Number(monthParam) - 1 : now.getMonth();

  if (Number.isNaN(year) || Number.isNaN(monthZero) || monthZero < 0 || monthZero > 11) {
    return NextResponse.json({ error: "Invalid year or month." }, { status: 400 });
  }

  const days = computeMonthAvailability(db, hall.id, year, monthZero);

  return NextResponse.json({
    hall: {
      id: hall.id,
      slug: hall.slug,
      name: hall.name,
      capacity: hall.capacity,
      startingPrice: hall.startingPrice,
    },
    year,
    month: monthZero + 1,
    holdDurationMinutes: db.ownerSettings.holdDurationMinutes,
    days,
  });
}
