"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type MyListing = { id: string; title: string; type: string };

export function ProposeSwapForm({
  ownerListingId,
  ownerName,
  availableFrom,
  availableTo,
  myListings,
}: {
  ownerListingId: string;
  ownerName: string;
  availableFrom: string;
  availableTo: string;
  myListings: MyListing[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const payload = {
      ownerListingId,
      proposerListingId: (form.get("proposerListingId") as string) || null,
      startDate: form.get("startDate"),
      endDate: form.get("endDate"),
      message: form.get("message"),
    };
    setLoading(true);
    const res = await fetch("/api/swaps", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Could not send proposal");
      return;
    }
    router.push(`/swaps/${data.swap.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <p className="text-sm muted">
        Host is away {fmt(availableFrom)} – {fmt(availableTo)}. Pick dates within
        that window.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="field-label">Check-in</label>
          <input
            type="date"
            name="startDate"
            className="input"
            required
            min={availableFrom.slice(0, 10)}
            max={availableTo.slice(0, 10)}
          />
        </div>
        <div>
          <label className="field-label">Check-out</label>
          <input
            type="date"
            name="endDate"
            className="input"
            required
            min={availableFrom.slice(0, 10)}
            max={availableTo.slice(0, 10)}
          />
        </div>
      </div>

      <div>
        <label className="field-label">Offer one of your listings (optional)</label>
        {myListings.length === 0 ? (
          <p className="text-sm muted">
            You haven&apos;t listed anything yet — you can still propose a one-way
            stay.
          </p>
        ) : (
          <select name="proposerListingId" className="select" defaultValue="">
            <option value="">No exchange — one-way stay</option>
            {myListings.map((l) => (
              <option key={l.id} value={l.id}>
                {l.type === "VEHICLE" ? "🚐" : "🏡"} {l.title}
              </option>
            ))}
          </select>
        )}
      </div>

      <div>
        <label className="field-label">Message to {ownerName.split(" ")[0]}</label>
        <textarea
          name="message"
          className="textarea"
          placeholder={`Hi ${ownerName.split(" ")[0]}! I'd love to swap with you…`}
        />
      </div>

      {error && (
        <div className="pill pill-coral w-full justify-center py-2">{error}</div>
      )}

      <button className="btn btn-primary w-full" disabled={loading}>
        {loading ? "Sending…" : "Send swap proposal"}
      </button>
    </form>
  );
}

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}
