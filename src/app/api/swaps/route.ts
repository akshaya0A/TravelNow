import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// GET /api/swaps  -> all proposals involving the current user
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const swaps = await prisma.swapProposal.findMany({
    where: { OR: [{ proposerId: user.id }, { ownerId: user.id }] },
    orderBy: { createdAt: "desc" },
    include: {
      proposer: { select: { id: true, name: true, avatarColor: true } },
      owner: { select: { id: true, name: true, avatarColor: true } },
      ownerListing: { select: { id: true, title: true, type: true, city: true, country: true } },
      proposerListing: { select: { id: true, title: true, type: true, city: true, country: true } },
      agreement: { select: { proposerSigned: true, ownerSigned: true } },
      _count: { select: { messages: true } },
    },
  });

  return NextResponse.json({ swaps });
}

const schema = z.object({
  ownerListingId: z.string().min(1),
  proposerListingId: z.string().optional().nullable(),
  startDate: z.string(),
  endDate: z.string(),
  message: z.string().max(1000).optional(),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const d = parsed.data;

  const ownerListing = await prisma.listing.findUnique({
    where: { id: d.ownerListingId },
  });
  if (!ownerListing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }
  if (ownerListing.ownerId === user.id) {
    return NextResponse.json(
      { error: "You can't propose a swap on your own listing" },
      { status: 400 }
    );
  }

  // If the proposer offers their own listing, verify ownership.
  if (d.proposerListingId) {
    const mine = await prisma.listing.findUnique({
      where: { id: d.proposerListingId },
    });
    if (!mine || mine.ownerId !== user.id) {
      return NextResponse.json(
        { error: "Offered listing is not yours" },
        { status: 400 }
      );
    }
  }

  const start = new Date(d.startDate);
  const end = new Date(d.endDate);
  if (!(start < end)) {
    return NextResponse.json(
      { error: "End date must be after start date" },
      { status: 400 }
    );
  }

  const swap = await prisma.swapProposal.create({
    data: {
      proposerId: user.id,
      ownerId: ownerListing.ownerId,
      ownerListingId: ownerListing.id,
      proposerListingId: d.proposerListingId || null,
      startDate: start,
      endDate: end,
      message: d.message || null,
    },
  });

  // Seed the conversation with the intro message if provided.
  if (d.message) {
    await prisma.message.create({
      data: { swapId: swap.id, senderId: user.id, body: d.message },
    });
  }

  return NextResponse.json({ swap }, { status: 201 });
}
