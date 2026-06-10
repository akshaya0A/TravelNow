import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const schema = z.object({
  name: z.string().min(2).max(60).optional(),
  location: z.string().max(80).optional().nullable(),
  bio: z.string().max(500).optional().nullable(),
});

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      name: parsed.data.name ?? undefined,
      location: parsed.data.location,
      bio: parsed.data.bio,
    },
    select: { id: true, name: true, location: true, bio: true },
  });

  return NextResponse.json({ user: updated });
}
