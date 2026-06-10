import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { Avatar } from "@/components/Avatar";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDateRange } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const swaps = await prisma.swapProposal.findMany({
    where: { OR: [{ proposerId: user.id }, { ownerId: user.id }] },
    orderBy: { createdAt: "desc" },
    include: {
      proposer: { select: { id: true, name: true, avatarColor: true } },
      owner: { select: { id: true, name: true, avatarColor: true } },
      ownerListing: { select: { title: true, type: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  return (
    <div className="container-page py-8 flex flex-col gap-6 max-w-3xl">
      <div>
        <span className="eyebrow">Your conversations</span>
        <h1 className="font-display text-3xl font-bold mt-1">Swaps</h1>
      </div>

      {swaps.length === 0 ? (
        <div className="panel p-10 text-center muted">
          No swaps yet.{" "}
          <Link href="/browse" className="link-coral">
            Browse listings
          </Link>{" "}
          to start one.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {swaps.map((s) => {
            const incoming = s.ownerId === user.id;
            const other = incoming ? s.proposer : s.owner;
            const last = s.messages[0];
            return (
              <Link
                key={s.id}
                href={`/swaps/${s.id}`}
                className="panel p-4 flex items-center gap-4 hover:border-[var(--line-strong)] transition"
              >
                <Avatar name={other.name} color={other.avatarColor} size={46} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold truncate">
                      {other.name}
                    </span>
                    {incoming && s.status === "PENDING" && (
                      <span className="pill pill-coral">New</span>
                    )}
                  </div>
                  <div className="text-sm muted truncate">
                    {s.ownerListing.type === "VEHICLE" ? "🚐" : "🏡"}{" "}
                    {s.ownerListing.title}
                  </div>
                  {last && (
                    <div className="text-xs muted truncate mt-0.5">
                      {last.senderId === user.id ? "You: " : ""}
                      {last.body}
                    </div>
                  )}
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <StatusBadge status={s.status} />
                  <span className="text-xs muted">
                    {formatDateRange(s.startDate, s.endDate)}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
