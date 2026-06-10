import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateAgreement } from "@/lib/agreement";

async function fullSwap(id: string) {
  return prisma.swapProposal.findUnique({
    where: { id },
    include: {
      proposer: true,
      owner: true,
      ownerListing: true,
      proposerListing: true,
      agreement: true,
    },
  });
}

// POST -> generate (or regenerate) the agreement for an accepted swap
export async function POST(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const { id } = await ctx.params;

  const swap = await fullSwap(id);
  if (!swap) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (swap.proposerId !== user.id && swap.ownerId !== user.id) {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }
  if (swap.status !== "ACCEPTED") {
    return NextResponse.json(
      { error: "The host must accept the proposal before drafting an agreement" },
      { status: 400 }
    );
  }

  const terms = generateAgreement({
    proposerName: swap.proposer.name,
    ownerName: swap.owner.name,
    ownerListingTitle: swap.ownerListing.title,
    ownerListingType: swap.ownerListing.type,
    ownerListingLocation: `${swap.ownerListing.city}, ${swap.ownerListing.country}`,
    proposerListingTitle: swap.proposerListing?.title ?? null,
    proposerListingType: swap.proposerListing?.type ?? null,
    proposerListingLocation: swap.proposerListing
      ? `${swap.proposerListing.city}, ${swap.proposerListing.country}`
      : null,
    startDate: swap.startDate,
    endDate: swap.endDate,
  });

  const agreement = await prisma.agreement.upsert({
    where: { swapId: id },
    create: { swapId: id, terms },
    update: {
      terms,
      proposerSigned: false,
      ownerSigned: false,
      proposerSignedAt: null,
      ownerSignedAt: null,
    },
  });

  return NextResponse.json({ agreement });
}

const signSchema = z.object({ sign: z.literal(true) });

// PATCH -> electronically sign as the current member
export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const { id } = await ctx.params;

  const body = await req.json().catch(() => null);
  if (!signSchema.safeParse(body).success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const swap = await prisma.swapProposal.findUnique({
    where: { id },
    include: { agreement: true },
  });
  if (!swap || !swap.agreement) {
    return NextResponse.json({ error: "No agreement to sign yet" }, { status: 404 });
  }
  const isOwner = swap.ownerId === user.id;
  const isProposer = swap.proposerId === user.id;
  if (!isOwner && !isProposer) {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }

  const agreement = await prisma.agreement.update({
    where: { swapId: id },
    data: isOwner
      ? { ownerSigned: true, ownerSignedAt: new Date() }
      : { proposerSigned: true, proposerSignedAt: new Date() },
  });

  return NextResponse.json({ agreement });
}
