import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ListingCard } from "@/components/ListingCard";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDateRange } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [listings, swaps] = await Promise.all([
    prisma.listing.findMany({
      where: { ownerId: user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.swapProposal.findMany({
      where: { OR: [{ proposerId: user.id }, { ownerId: user.id }] },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        ownerListing: { select: { title: true } },
        proposer: { select: { name: true } },
        owner: { select: { name: true } },
      },
    }),
  ]);

  const pending = swaps.filter((s) => s.status === "PENDING").length;
  const active = swaps.filter((s) => s.status === "ACCEPTED").length;

  return (
    <div className="container-page py-8 flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow">Your hub</span>
          <h1 className="font-display text-3xl font-bold mt-1">
            Welcome back, {user.name.split(" ")[0]}
          </h1>
        </div>
        <Link href="/listings/new" className="btn btn-primary">
          + New listing
        </Link>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <SummaryCard big={String(listings.length)} label="Your listings" />
        <SummaryCard big={String(pending)} label="Pending proposals" />
        <SummaryCard big={String(active)} label="Active swaps" />
        <SummaryCard
          big={String(swaps.filter((s) => s.status === "COMPLETED").length)}
          label="Completed"
        />
      </div>

      {/* Recent swaps */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Recent swap activity</h2>
          <Link href="/messages" className="link-coral text-sm">
            View all →
          </Link>
        </div>
        {swaps.length === 0 ? (
          <div className="panel p-8 text-center muted">
            No swap activity yet.{" "}
            <Link href="/browse" className="link-coral">
              Browse listings
            </Link>{" "}
            to propose your first exchange.
          </div>
        ) : (
          <div className="panel divide-y" style={{ borderColor: "var(--line)" }}>
            {swaps.map((s) => {
              const incoming = s.ownerId === user.id;
              const other = incoming ? s.proposer.name : s.owner.name;
              return (
                <Link
                  key={s.id}
                  href={`/swaps/${s.id}`}
                  className="flex items-center justify-between gap-3 p-4 hover:bg-[var(--panel-soft)] transition"
                  style={{ borderTop: "1px solid var(--line)" }}
                >
                  <div className="min-w-0">
                    <div className="font-medium truncate">
                      {s.ownerListing.title}
                    </div>
                    <div className="text-xs muted">
                      {incoming ? "From" : "To"} {other} ·{" "}
                      {formatDateRange(s.startDate, s.endDate)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {incoming && s.status === "PENDING" && (
                      <span className="pill pill-coral">Action needed</span>
                    )}
                    <StatusBadge status={s.status} />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* My listings */}
      <section className="flex flex-col gap-4">
        <h2 className="font-display text-xl font-bold">Your listings</h2>
        {listings.length === 0 ? (
          <div className="panel p-8 text-center muted">
            You haven&apos;t listed anything yet.{" "}
            <Link href="/listings/new" className="link-coral">
              Create your first listing
            </Link>
            .
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {listings.map((l) => (
              <ListingCard
                key={l.id}
                listing={{
                  ...l,
                  availableFrom: l.availableFrom.toISOString(),
                  availableTo: l.availableTo.toISOString(),
                }}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function SummaryCard({ big, label }: { big: string; label: string }) {
  return (
    <div className="panel-soft p-4">
      <div className="font-display text-3xl font-bold">{big}</div>
      <div className="text-xs muted mt-1">{label}</div>
    </div>
  );
}
