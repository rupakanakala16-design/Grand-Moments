import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { readDb, withDbTransaction } from "@/lib/server/db";
import { requireOwner } from "@/lib/server/auth";
import { publishRealtimeEvent } from "@/lib/server/realtime";

const hallSchema = z.object({
  name: z.string().trim().min(2),
  shortTag: z.string().trim().min(2).default("Signature Hall"),
  capacity: z.coerce.number().int().min(10),
  floatingCapacity: z.coerce.number().int().min(10).optional(),
  dimensions: z.string().optional().default("100 ft × 65 ft"),
  areaSqFt: z.string().optional().default("6,500 sq. ft."),
  startingPrice: z.coerce.number().min(0),
  primaryImage: z.string().optional().default("/images/grand-palace-hall.jpg"),
  shortDescription: z.string().trim().min(5),
  highlights: z.array(z.string()).optional().default(["AC Hall", "Luxury Stage"]),
  suitableFor: z.array(z.string()).optional().default(["Weddings", "Receptions"]),
  isActive: z.boolean().optional().default(true),
});

const patchHallSchema = hallSchema.partial().extend({
  id: z.string().min(1),
  addImageUrl: z.string().optional(),
  addImageCaption: z.string().optional(),
});

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  const db = await readDb();
  const halls = [...db.functionHalls]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((h) => ({
      ...h,
      images: db.hallImages
        .filter((img) => img.hallId === h.id)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    }));

  return NextResponse.json({ halls });
}

export async function POST(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  try {
    const body = await request.json();
    const parsed = hallSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid hall details." },
        { status: 400 }
      );
    }

    const hall = await withDbTransaction((db) => {
      const now = new Date().toISOString();
      const baseSlug = toSlug(parsed.data.name);
      const uniqueSlug = db.functionHalls.some((h) => h.slug === baseSlug)
        ? `${baseSlug}-${Math.random().toString(36).slice(2, 5)}`
        : baseSlug;

      const record = {
        id: `hall-${randomUUID()}`,
        slug: uniqueSlug,
        name: parsed.data.name,
        shortTag: parsed.data.shortTag,
        capacity: parsed.data.capacity,
        floatingCapacity: parsed.data.floatingCapacity ?? Math.round(parsed.data.capacity * 1.3),
        dimensions: parsed.data.dimensions,
        areaSqFt: parsed.data.areaSqFt,
        ceilingHeight: "20 ft Architectural Ceiling",
        acAvailability: "Centralized Air Conditioning",
        parkingCapacity: "150+ Cars",
        diningFacilities: "Dedicated Dining Wing",
        stageOptions: "Custom Floral Stage Ready",
        cateringAvailability: "In-House & Empanelled Caterers",
        rooms: "2 Bridal / Guest Suites",
        startingPrice: parsed.data.startingPrice,
        suitableFor: parsed.data.suitableFor,
        highlights: parsed.data.highlights,
        shortDescription: parsed.data.shortDescription,
        fullDescription: parsed.data.shortDescription,
        primaryImage: parsed.data.primaryImage,
        isActive: parsed.data.isActive,
        sortOrder: db.functionHalls.length,
        createdAt: now,
        updatedAt: now,
      };
      db.functionHalls.push(record);
      db.hallImages.push({
        id: `img-${randomUUID()}`,
        hallId: record.id,
        imageUrl: record.primaryImage,
        altText: record.name,
        caption: `${record.name} primary showcase view`,
        isPrimary: true,
        sortOrder: 0,
      });
      return record;
    });

    publishRealtimeEvent({ type: "hall_changed", hallId: hall.id });
    return NextResponse.json({ hall }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to add hall." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  try {
    const body = await request.json();
    const parsed = patchHallSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    const updated = await withDbTransaction((db) => {
      const hall = db.functionHalls.find((h) => h.id === parsed.data.id);
      if (!hall) return null;

      if (parsed.data.name !== undefined) hall.name = parsed.data.name;
      if (parsed.data.shortTag !== undefined) hall.shortTag = parsed.data.shortTag;
      if (parsed.data.capacity !== undefined) {
        hall.capacity = parsed.data.capacity;
        if (hall.floatingCapacity < hall.capacity) {
          hall.floatingCapacity = Math.round(hall.capacity * 1.25);
        }
      }
      if (parsed.data.floatingCapacity !== undefined) {
        hall.floatingCapacity = parsed.data.floatingCapacity;
      }
      if (parsed.data.startingPrice !== undefined) {
        hall.startingPrice = parsed.data.startingPrice;
      }
      if (parsed.data.shortDescription !== undefined) {
        hall.shortDescription = parsed.data.shortDescription;
      }
      if (parsed.data.highlights !== undefined) hall.highlights = parsed.data.highlights;
      if (parsed.data.suitableFor !== undefined) hall.suitableFor = parsed.data.suitableFor;
      if (parsed.data.primaryImage !== undefined) hall.primaryImage = parsed.data.primaryImage;
      if (parsed.data.isActive !== undefined) hall.isActive = parsed.data.isActive;
      hall.updatedAt = new Date().toISOString();

      if (parsed.data.addImageUrl) {
        const count = db.hallImages.filter((i) => i.hallId === hall.id).length;
        db.hallImages.push({
          id: `img-${randomUUID()}`,
          hallId: hall.id,
          imageUrl: parsed.data.addImageUrl,
          altText: `${hall.name} gallery photo ${count + 1}`,
          caption: parsed.data.addImageCaption || `${hall.name} showcase`,
          isPrimary: false,
          sortOrder: count,
        });
      }

      return hall;
    });

    if (!updated) {
      return NextResponse.json({ error: "Hall not found." }, { status: 404 });
    }

    publishRealtimeEvent({ type: "hall_changed", hallId: updated.id });
    publishRealtimeEvent({ type: "availability_changed", hallId: updated.id });
    return NextResponse.json({ hall: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update hall." }, { status: 500 });
  }
}
