import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const { id } = await ctx.params;

  const swap = await prisma.swapProposal.findUnique({
    where: { id },
    include: {
      proposer: { select: { id: true, name: true, avatarColor: true } },
      owner: { select: { id: true, name: true, avatarColor: true } },
      ownerListing: true,
      proposerListing: true,
      agreement: true,
      messages: {
        orderBy: { createdAt: "asc" },
        include: { sender: { select: { id: true, name: true, avatarColor: true } } },
      },
    },
  });

  if (!swap) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (swap.proposerId !== user.id && swap.ownerId !== user.id) {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }

  return NextResponse.json({ swap });
}

const patchSchema = z.object({
  action: z.enum(["accept", "decline", "cancel", "complete"]),
});

const TRANSITIONS: Record<string, { status: string; by: "owner" | "proposer" | "both" }> = {
  accept: { status: "ACCEPTED", by: "owner" },
  decline: { status: "DECLINED", by: "owner" },
  cancel: { status: "CANCELLED", by: "proposer" },
  complete: { status: "COMPLETED", by: "both" },
};

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const { id } = await ctx.params;

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const swap = await prisma.swapProposal.findUnique({ where: { id } });
  if (!swap) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const isOwner = swap.ownerId === user.id;
  const isProposer = swap.proposerId === user.id;
  if (!isOwner && !isProposer) {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }

  const t = TRANSITIONS[parsed.data.action];
  if (t.by === "owner" && !isOwner) {
    return NextResponse.json({ error: "Only the host can do that" }, { status: 403 });
  }
  if (t.by === "proposer" && !isProposer) {
    return NextResponse.json({ error: "Only the proposer can do that" }, { status: 403 });
  }

  // Guard a couple of obvious illegal transitions.
  if (parsed.data.action === "accept" && swap.status !== "PENDING") {
    return NextResponse.json({ error: "This proposal is no longer pending" }, { status: 400 });
  }
  if (parsed.data.action === "complete" && swap.status !== "ACCEPTED") {
    return NextResponse.json({ error: "Only accepted swaps can be completed" }, { status: 400 });
  }

  const updated = await prisma.swapProposal.update({
    where: { id },
    data: { status: t.status },
  });

  return NextResponse.json({ swap: updated });
}
