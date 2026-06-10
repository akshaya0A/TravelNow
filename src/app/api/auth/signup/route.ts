import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth";

const schema = z.object({
  name: z.string().min(2, "Name is too short").max(60),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  location: z.string().max(80).optional(),
});

const COLORS = ["#ff5a36", "#91d2bf", "#e8d5b7", "#7aa2f7", "#f7768e", "#e0af68"];

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const { name, email, password, location } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists" },
      { status: 409 }
    );
  }

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await hashPassword(password),
      location: location || null,
      avatarColor: COLORS[Math.floor(Math.random() * COLORS.length)],
    },
    select: { id: true, name: true, email: true },
  });

  await setSessionCookie(user.id);
  return NextResponse.json({ user }, { status: 201 });
}
