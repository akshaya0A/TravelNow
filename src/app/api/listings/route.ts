import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import type { Prisma } from "@prisma/client";

// GET /api/listings?type=HOME&q=lisbon&from=2026-07-01&to=2026-07-10&mine=1
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const q = searchParams.get("q")?.trim();
  const mine = searchParams.get("mine");

  const where: Prisma.ListingWhereInput = { active: true };

  if (type === "HOME" || type === "VEHICLE") where.type = type;

  if (mine === "1") {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ listings: [] });
    where.ownerId = user.id;
    delete where.active; // show inactive ones to owner too
  }

  if (q) {
    where.OR = [
      { title: { contains: q } },
      { city: { contains: q } },
      { country: { contains: q } },
      { description: { contains: q } },
    ];
  }

  const listings = await prisma.listing.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      owner: { select: { id: true, name: true, avatarColor: true } },
    },
  });

  return NextResponse.json({ listings });
}

const createSchema = z.object({
  type: z.enum(["HOME", "VEHICLE"]),
  title: z.string().min(3).max(100),
  description: z.string().min(10).max(2000),
  city: z.string().min(1).max(80),
  country: z.string().min(1).max(80),
  photos: z.array(z.string()).max(8).optional(),
  amenities: z.array(z.string()).max(20).optional(),
  bedrooms: z.number().int().min(0).max(50).optional(),
  beds: z.number().int().min(0).max(50).optional(),
  guests: z.number().int().min(0).max(50).optional(),
  vehicleKind: z.string().max(40).optional(),
  seats: z.number().int().min(0).max(50).optional(),
  availableFrom: z.string(),
  availableTo: z.string(),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const d = parsed.data;

  const listing = await prisma.listing.create({
    data: {
      ownerId: user.id,
      type: d.type,
      title: d.title,
      description: d.description,
      city: d.city,
      country: d.country,
      photos: JSON.stringify(d.photos ?? []),
      amenities: JSON.stringify(d.amenities ?? []),
      bedrooms: d.type === "HOME" ? d.bedrooms ?? null : null,
      beds: d.type === "HOME" ? d.beds ?? null : null,
      guests: d.type === "HOME" ? d.guests ?? null : null,
      vehicleKind: d.type === "VEHICLE" ? d.vehicleKind ?? null : null,
      seats: d.type === "VEHICLE" ? d.seats ?? null : null,
      availableFrom: new Date(d.availableFrom),
      availableTo: new Date(d.availableTo),
    },
  });

  return NextResponse.json({ listing }, { status: 201 });
}
