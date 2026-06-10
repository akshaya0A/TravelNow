"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type ListingType = "HOME" | "VEHICLE";

export function NewListingForm() {
  const router = useRouter();
  const [type, setType] = useState<ListingType>("HOME");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);

    const amenities = String(form.get("amenities") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const photos = String(form.get("photo") ?? "").trim();

    const num = (key: string) => {
      const v = form.get(key);
      return v ? Number(v) : undefined;
    };

    const payload = {
      type,
      title: form.get("title"),
      description: form.get("description"),
      city: form.get("city"),
      country: form.get("country"),
      amenities,
      photos: photos ? [photos] : [],
      bedrooms: type === "HOME" ? num("bedrooms") : undefined,
      beds: type === "HOME" ? num("beds") : undefined,
      guests: type === "HOME" ? num("guests") : undefined,
      vehicleKind: type === "VEHICLE" ? form.get("vehicleKind") : undefined,
      seats: type === "VEHICLE" ? num("seats") : undefined,
      availableFrom: form.get("availableFrom"),
      availableTo: form.get("availableTo"),
    };

    setLoading(true);
    const res = await fetch("/api/listings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Could not create listing");
      return;
    }
    router.push(`/listings/${data.listing.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      {/* Type toggle */}
      <div>
        <label className="field-label">What are you offering?</label>
        <div className="flex gap-2">
          {(["HOME", "VEHICLE"] as ListingType[]).map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => setType(t)}
              className={`btn ${type === t ? "btn-primary" : "btn-ghost"}`}
              style={{ flex: 1 }}
            >
              {t === "HOME" ? "🏡 Home" : "🚐 Vehicle"}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="field-label">Title</label>
        <input
          name="title"
          className="input"
          required
          minLength={3}
          placeholder={
            type === "HOME"
              ? "Sunlit loft near the old town"
              : "Reliable camper van, sleeps two"
          }
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="field-label">City</label>
          <input name="city" className="input" required placeholder="Lisbon" />
        </div>
        <div>
          <label className="field-label">Country</label>
          <input name="country" className="input" required placeholder="Portugal" />
        </div>
      </div>

      <div>
        <label className="field-label">Description</label>
        <textarea
          name="description"
          className="textarea"
          required
          minLength={10}
          placeholder="Tell swappers what makes your place special, the neighborhood, house rules…"
        />
      </div>

      {/* Conditional specs */}
      {type === "HOME" ? (
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="field-label">Bedrooms</label>
            <input name="bedrooms" type="number" min={0} className="input" placeholder="2" />
          </div>
          <div>
            <label className="field-label">Beds</label>
            <input name="beds" type="number" min={0} className="input" placeholder="3" />
          </div>
          <div>
            <label className="field-label">Guests</label>
            <input name="guests" type="number" min={0} className="input" placeholder="4" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="field-label">Vehicle type</label>
            <input name="vehicleKind" className="input" placeholder="Camper van" />
          </div>
          <div>
            <label className="field-label">Seats</label>
            <input name="seats" type="number" min={0} className="input" placeholder="2" />
          </div>
        </div>
      )}

      <div>
        <label className="field-label">
          Amenities <span className="muted">(comma separated)</span>
        </label>
        <input
          name="amenities"
          className="input"
          placeholder={
            type === "HOME"
              ? "Wifi, Kitchen, Balcony, Pet friendly"
              : "Automatic, GPS, Bike rack, Insurance included"
          }
        />
      </div>

      <div>
        <label className="field-label">
          Photo URL <span className="muted">(optional)</span>
        </label>
        <input name="photo" className="input" placeholder="https://…" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="field-label">Available from</label>
          <input name="availableFrom" type="date" className="input" required />
        </div>
        <div>
          <label className="field-label">Available to</label>
          <input name="availableTo" type="date" className="input" required />
        </div>
      </div>

      {error && (
        <div className="pill pill-coral w-full justify-center py-2">{error}</div>
      )}

      <button className="btn btn-primary" disabled={loading}>
        {loading ? "Publishing…" : "Publish listing"}
      </button>
    </form>
  );
}
