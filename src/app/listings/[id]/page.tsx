import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { Avatar } from "@/components/Avatar";
import { ListingMedia } from "@/components/ListingMedia";
import { ProposeSwapForm } from "@/components/ProposeSwapForm";
import { DeleteListingButton } from "@/components/DeleteListingButton";
import { parseJsonArray, formatDateRange } from "@/lib/format";

export default async function ListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [listing, user] = await Promise.all([
    prisma.listing.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            avatarColor: true,
            location: true,
            bio: true,
          },
        },
      },
    }),
    getCurrentUser(),
  ]);

  if (!listing) notFound();

  const photos = parseJsonArray(listing.photos);
  const amenities = parseJsonArray(listing.amenities);
  const isOwner = user?.id === listing.ownerId;

  const myListings = user
    ? await prisma.listing.findMany({
        where: { ownerId: user.id, active: true },
        select: { id: true, title: true, type: true },
        orderBy: { createdAt: "desc" },
      })
    : [];

  const specs =
    listing.type === "VEHICLE"
      ? [
          ["Type", listing.vehicleKind ?? "Vehicle"],
          ["Seats", listing.seats != null ? String(listing.seats) : "—"],
        ]
      : [
          ["Bedrooms", listing.bedrooms != null ? String(listing.bedrooms) : "—"],
          ["Beds", listing.beds != null ? String(listing.beds) : "—"],
          ["Guests", listing.guests != null ? String(listing.guests) : "—"],
        ];

  return (
    <div className="container-page py-8">
      <Link href="/browse" className="text-sm muted hover:text-[var(--text)]">
        ← Back to browse
      </Link>

      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-5 mt-4">
        {/* Main */}
        <div className="flex flex-col gap-5">
          <ListingMedia
            seed={listing.id}
            type={listing.type}
            photo={photos[0]}
            label={listing.type === "VEHICLE" ? "Vehicle" : "Home"}
            style={{ height: 320, borderRadius: "var(--radius-lg)" }}
          />

          <div className="panel p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="pill pill-coral mb-2">
                  {listing.type === "VEHICLE" ? "🚐 Vehicle swap" : "🏡 Home swap"}
                </span>
                <h1 className="font-display text-3xl font-bold">{listing.title}</h1>
                <p className="muted mt-1">
                  📍 {listing.city}, {listing.country}
                </p>
              </div>
              {isOwner && (
                <div className="flex flex-col gap-2 items-end">
                  <span className="pill pill-mint">Your listing</span>
                  <DeleteListingButton id={listing.id} />
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3 mt-5">
              {specs.map(([k, v]) => (
                <div key={k} className="panel-soft p-3 text-center">
                  <div className="font-display text-xl font-bold">{v}</div>
                  <div className="text-xs muted">{k}</div>
                </div>
              ))}
            </div>

            <h3 className="font-display font-bold mt-6 mb-2">About this swap</h3>
            <p className="muted whitespace-pre-wrap leading-relaxed">
              {listing.description}
            </p>

            {amenities.length > 0 && (
              <>
                <h3 className="font-display font-bold mt-6 mb-2">What&apos;s included</h3>
                <div className="flex flex-wrap gap-2">
                  {amenities.map((a) => (
                    <span key={a} className="pill pill-sand">
                      ✓ {a}
                    </span>
                  ))}
                </div>
              </>
            )}

            <div className="hairline mt-6 pt-4 text-sm muted">
              📅 Available {formatDateRange(listing.availableFrom, listing.availableTo)}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-5">
          <div className="panel p-6">
            <div className="flex items-center gap-3">
              <Avatar name={listing.owner.name} color={listing.owner.avatarColor} size={48} />
              <div>
                <div className="font-display font-bold">{listing.owner.name}</div>
                <div className="text-xs muted">
                  {listing.owner.location ?? "Member"}
                </div>
              </div>
            </div>
            {listing.owner.bio && (
              <p className="text-sm muted mt-3">{listing.owner.bio}</p>
            )}
          </div>

          <div className="panel p-6">
            <h3 className="font-display font-bold text-lg mb-3">
              {isOwner ? "This is your listing" : "Propose a swap"}
            </h3>
            {isOwner ? (
              <p className="text-sm muted">
                You can&apos;t propose a swap on your own listing. Share it and
                wait for proposals to land in your{" "}
                <Link href="/messages" className="link-coral">
                  swaps inbox
                </Link>
                .
              </p>
            ) : !user ? (
              <div className="flex flex-col gap-3">
                <p className="text-sm muted">
                  Log in or join free to propose an exchange.
                </p>
                <Link href="/signup" className="btn btn-primary w-full">
                  Join free to swap
                </Link>
                <Link href="/login" className="btn btn-ghost w-full">
                  Log in
                </Link>
              </div>
            ) : (
              <ProposeSwapForm
                ownerListingId={listing.id}
                ownerName={listing.owner.name}
                availableFrom={listing.availableFrom.toISOString()}
                availableTo={listing.availableTo.toISOString()}
                myListings={myListings}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
