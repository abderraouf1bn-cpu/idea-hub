"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { IdeaStatus } from "@/types";

type Props = { id: number; status: IdeaStatus; featured: boolean };

export default function ModerationActions({ id, status, featured }: Props) {
  const router = useRouter();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function call(path: string, body: object = {}) {
    setError("");
    setLoading(true);
    const res = await fetch(`/api/admin/ideas/${id}/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(json.error ?? "Something went wrong");
      return;
    }
    setRejecting(false);
    setReason("");
    router.refresh();
  }

  function archive() {
    if (confirm("Archive this idea? It will disappear from the public feed.")) {
      call("archive");
    }
  }

  const btn = "rounded-lg px-3 py-1.5 text-sm font-semibold transition disabled:opacity-60";

  return (
    <div className="mt-4 space-y-3">
      <div className="flex flex-wrap gap-2">
        {status === "pending" && (
          <>
            <button disabled={loading} onClick={() => call("approve")} className={`${btn} bg-green-600 text-white hover:bg-green-700`}>
              Approve
            </button>
            <button disabled={loading} onClick={() => setRejecting((v) => !v)} className={`${btn} border border-red-300 text-red-700 hover:bg-red-50`}>
              Reject
            </button>
          </>
        )}

        {status === "approved" && (
          <button disabled={loading} onClick={() => call("pin", { featured: !featured })} className={`${btn} border border-amber-400 text-amber-800 hover:bg-amber-50`}>
            {featured ? "Unpin" : "Pin to top"}
          </button>
        )}

        {status !== "archived" && (
          <button disabled={loading} onClick={archive} className={`${btn} border border-gray-300 text-gray-700 hover:bg-gray-100`}>
            Archive
          </button>
        )}
      </div>

      {rejecting && (
        <div className="space-y-2 rounded-lg bg-red-50 p-3">
          <label htmlFor={`reason-${id}`} className="block text-sm font-medium text-red-900">
            Rejection reason (shown to the author)
          </label>
          <textarea
            id={`reason-${id}`}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            maxLength={500}
            className="w-full rounded-lg border border-red-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-red-200"
          />
          <button
            disabled={loading || reason.trim().length < 3}
            onClick={() => call("reject", { reason })}
            className={`${btn} bg-red-600 text-white hover:bg-red-700`}
          >
            Confirm rejection
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}
    </div>
  );
}
