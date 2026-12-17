"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function WithdrawButton({ id }: { id: number }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function withdraw() {
    if (!confirm("Withdraw this idea? This cannot be undone.")) return;
    setLoading(true);
    const res = await fetch(`/api/ideas/${id}`, { method: "DELETE" });
    setLoading(false);
    if (res.ok) router.refresh();
    else alert("Could not withdraw the idea");
  }

  return (
    <button
      onClick={withdraw}
      disabled={loading}
      className="rounded-lg border border-red-300 px-3 py-1 text-sm text-red-700 hover:bg-red-50 disabled:opacity-60"
    >
      Withdraw
    </button>
  );
}