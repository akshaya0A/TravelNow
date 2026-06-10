import Link from "next/link";
import { ListingMedia } from "./ListingMedia";
import { parseJsonArray, formatDate } from "@/lib/format";

type ListingCardData = {
  id: string;
  type: string;
  title: string;
  city: string;
  country: string;
  photos: string;
  amenities: string;
  bedrooms?: number | null;
  guests?: number | null;
  vehicleKind?: string | null;
  seats?: number | null;
  availableFrom: string | Date;
  availableTo: string | Date;
  active?: boolean;
  owner?: { name: string; avatarColor?: string | null } | null;
};

export function ListingCard({ listing }: { listing: ListingCardData }) {
  const photos = parseJsonArray(listing.photos);
  const amenities = parseJsonArray(listing.amenities);
  const specs =
    listing.type === "VEHICLE"
      ? [listing.vehicleKind, listing.seats ? `${listing.seats} seats` : null]
      : [
          listing.bedrooms != null ? `${listing.bedrooms} bd` : null,
          listing.guests != null ? `${listing.guests} guests` : null,
        ];

  return (
    <Link href={`/listings/${listing.id}`} className="listing-card">
      <ListingMedia
        className="listing-image"
        seed={listing.id}
        type={listing.type}
        photo={photos[0]}
        label={listing.type === "VEHICLE" ? "Vehicle" : "Home"}
      />
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display font-bold text-base leading-snug">
            {listing.title}
          </h3>
          {listing.active === false && (
            <span className="pill" style={{ flexShrink: 0 }}>
              Paused
            </span>
          )}
        </div>
        <p className="text-sm muted">
          📍 {listing.city}, {listing.country}
        </p>
        <div className="flex flex-wrap gap-1.5 mt-1">
          {specs.filter(Boolean).map((s) => (
            <span key={s} className="pill pill-sand">
              {s}
            </span>
          ))}
          {amenities.slice(0, 2).map((a) => (
            <span key={a} className="pill">
              {a}
            </span>
          ))}
        </div>
        <div className="mt-auto pt-2 text-xs muted">
          Available {formatDate(listing.availableFrom)} – {formatDate(listing.availableTo)}
        </div>
      </div>
    </Link>
  );
}
