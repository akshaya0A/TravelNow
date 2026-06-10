import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { SwapRoom, type Swap } from "@/components/SwapRoom";

export const dynamic = "force-dynamic";

export default async function SwapPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const swap = await prisma.swapProposal.findUnique({
    where: { id },
    include: {
      proposer: { select: { id: true, name: true, avatarColor: true } },
      owner: { select: { id: true, name: true, avatarColor: true } },
      ownerListing: { select: { id: true, title: true, type: true, city: true, country: true } },
      proposerListing: { select: { id: true, title: true, type: true, city: true, country: true } },
      agreement: { select: { terms: true, proposerSigned: true, ownerSigned: true } },
      messages: {
        orderBy: { createdAt: "asc" },
        include: { sender: { select: { id: true, name: true, avatarColor: true } } },
      },
    },
  });

  if (!swap) notFound();
  if (swap.proposerId !== user.id && swap.ownerId !== user.id) notFound();

  // Serialize dates for the client component.
  const serialized: Swap = {
    id: swap.id,
    status: swap.status,
    startDate: swap.startDate.toISOString(),
    endDate: swap.endDate.toISOString(),
    proposerId: swap.proposerId,
    ownerId: swap.ownerId,
    proposer: swap.proposer,
    owner: swap.owner,
    ownerListing: swap.ownerListing,
    proposerListing: swap.proposerListing,
    agreement: swap.agreement,
    messages: swap.messages.map((m) => ({
      id: m.id,
      body: m.body,
      senderId: m.senderId,
      createdAt: m.createdAt.toISOString(),
      sender: m.sender,
    })),
  };

  return (
    <div className="container-page py-8">
      <Link href="/messages" className="text-sm muted hover:text-[var(--text)]">
        ← All swaps
      </Link>
      <h1 className="font-display text-2xl font-bold mt-3 mb-5">Swap details</h1>
      <SwapRoom initialSwap={serialized} currentUserId={user.id} />
    </div>
  );
}
