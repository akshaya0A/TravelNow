import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

async function loadAuthorizedSwap(id: string, userId: string) {
  const swap = await prisma.swapProposal.findUnique({ where: { id } });
  if (!swap) return { error: "Not found", status: 404 as const };
  if (swap.proposerId !== userId && swap.ownerId !== userId) {
    return { error: "Not allowed", status: 403 as const };
  }
  return { swap };
}

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const { id } = await ctx.params;

  const res = await loadAuthorizedSwap(id, user.id);
  if (!res.swap) return NextResponse.json({ error: res.error }, { status: res.status });

  const messages = await prisma.message.findMany({
    where: { swapId: id },
    orderBy: { createdAt: "asc" },
    include: { sender: { select: { id: true, name: true, avatarColor: true } } },
  });
  return NextResponse.json({ messages });
}

const schema = z.object({ body: z.string().min(1).max(2000) });

export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const { id } = await ctx.params;

  const res = await loadAuthorizedSwap(id, user.id);
  if (!res.swap) return NextResponse.json({ error: res.error }, { status: res.status });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Message can't be empty" }, { status: 400 });
  }

  const message = await prisma.message.create({
    data: { swapId: id, senderId: user.id, body: parsed.data.body },
    include: { sender: { select: { id: true, name: true, avatarColor: true } } },
  });
  return NextResponse.json({ message }, { status: 201 });
}
