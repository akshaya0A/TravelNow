import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ListingCard } from "@/components/ListingCard";

export const dynamic = "force-dynamic";

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const { q, type } = await searchParams;

  const where: Prisma.ListingWhereInput = { active: true };
  if (type === "HOME" || type === "VEHICLE") where.type = type;
  if (q && q.trim()) {
    const term = q.trim();
    where.OR = [
      { title: { contains: term } },
      { city: { contains: term } },
      { country: { contains: term } },
      { description: { contains: term } },
    ];
  }

  const listings = await prisma.listing.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { owner: { select: { name: true, avatarColor: true } } },
  });

  const filters = [
    { label: "All", value: "" },
    { label: "🏡 Homes", value: "HOME" },
    { label: "🚐 Vehicles", value: "VEHICLE" },
  ];

  return (
    <div className="container-page py-8 flex flex-col gap-6">
      <div>
        <span className="eyebrow">Find your swap</span>
        <h1 className="font-display text-3xl font-bold mt-1">Browse listings</h1>
      </div>

      {/* Search + filters */}
      <form className="panel p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <input
          name="q"
          defaultValue={q ?? ""}
          className="input flex-1"
          placeholder="Search by city, country, or keyword…"
        />
        <div className="flex gap-2">
          {filters.map((f) => {
            const active = (type ?? "") === f.value;
            const params = new URLSearchParams();
            if (q) params.set("q", q);
            if (f.value) params.set("type", f.value);
            const href = `/browse${params.toString() ? `?${params}` : ""}`;
            return (
              <Link
                key={f.label}
                href={href}
                className={`pill ${active ? "pill-coral" : ""}`}
                style={{ padding: "9px 16px" }}
              >
                {f.label}
              </Link>
            );
          })}
        </div>
        <button className="btn btn-primary">Search</button>
      </form>

      <p className="text-sm muted">
        {listings.length} {listings.length === 1 ? "listing" : "listings"} found
      </p>

      {listings.length === 0 ? (
        <div className="panel p-12 text-center">
          <div className="text-4xl mb-3">🧭</div>
          <p className="muted">
            No listings match your search. Try a different city or{" "}
            <Link href="/browse" className="link-coral">
              clear filters
            </Link>
            .
          </p>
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
    </div>
  );
}
