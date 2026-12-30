import { NextResponse } from "next/server";
import { z } from "zod";
import { withDbTransaction } from "@/lib/server/db";
import { requireOwner } from "@/lib/server/auth";
import { publishRealtimeEvent } from "@/lib/server/realtime";

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["New", "Contacted", "Converted", "Closed"]),
});

export async function PATCH(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid enquiry update." }, { status: 400 });
  }

  const enquiry = await withDbTransaction((db) => {
    const target = db.bookingEnquiries.find((e) => e.id === parsed.data.id);
    if (!target) return null;
    target.status = parsed.data.status;
    return target;
  });

  if (!enquiry) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }

  publishRealtimeEvent({ type: "enquiry_changed" });
  return NextResponse.json({ enquiry });
}
