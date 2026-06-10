"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteListingButton({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function remove() {
    if (!confirm("Pause this listing? It will be hidden from browse.")) return;
    setLoading(true);
    await fetch(`/api/listings/${id}`, { method: "DELETE" });
    setLoading(false);
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <button className="btn btn-danger btn-sm" onClick={remove} disabled={loading}>
      {loading ? "…" : "Pause listing"}
    </button>
  );
}
