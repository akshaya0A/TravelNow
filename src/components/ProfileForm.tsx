"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ProfileForm({
  initial,
}: {
  initial: { name: string; location: string | null; bio: string | null };
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaved(false);
    setBusy(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        location: form.get("location"),
        bio: form.get("bio"),
      }),
    });
    setBusy(false);
    if (res.ok) {
      setSaved(true);
      router.refresh();
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div>
        <label className="field-label">Name</label>
        <input name="name" className="input" defaultValue={initial.name} required />
      </div>
      <div>
        <label className="field-label">Location</label>
        <input
          name="location"
          className="input"
          defaultValue={initial.location ?? ""}
          placeholder="Lisbon, Portugal"
        />
      </div>
      <div>
        <label className="field-label">Bio</label>
        <textarea
          name="bio"
          className="textarea"
          defaultValue={initial.bio ?? ""}
          placeholder="Tell swappers a little about yourself…"
        />
      </div>
      <div className="flex items-center gap-3">
        <button className="btn btn-primary" disabled={busy}>
          {busy ? "Saving…" : "Save profile"}
        </button>
        {saved && <span className="text-sm" style={{ color: "var(--mint)" }}>Saved ✓</span>}
      </div>
    </form>
  );
}
