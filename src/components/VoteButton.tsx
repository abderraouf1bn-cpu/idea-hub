"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  ideaId: number;
  initialCount: number;
  initialVoted: boolean;
  loggedIn: boolean;
  disabled?: boolean;
};

export default function VoteButton({ ideaId, initialCount, initialVoted, loggedIn, disabled }: Props) {
  const router = useRouter();
  const [count, setCount] = useState(initialCount);
  const [voted, setVoted] = useState(initialVoted);
  const [pulse, setPulse] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (!loggedIn) {
      router.push(`/login?next=/ideas/${ideaId}`);
      return;
    }
    if (disabled || busy) return;
    const next = !voted;
    setError("");
    setBusy(true);
    setVoted(next);
    setCount((c) => c + (next ? 1 : -1));
    setPulse((p) => p + 1);

    const res = await fetch(`/api/ideas/${ideaId}/vote`, { method: next ? "POST" : "DELETE" });
    const json = await res.json().catch(() => ({}));
    setBusy(false);

    if (!res.ok) {
      setVoted(!next);
      setCount((c) => c + (next ? -1 : 1));
      setError(json.error ?? "Could not save your vote");
      return;
    }
    setCount(json.votes);
    setVoted(json.voted);
  }

  return (
    <div>
      <button
        onClick={toggle}
        disabled={disabled}
        aria-pressed={voted}
        className={`inline-flex items-center gap-3 rounded-2xl border-2 px-6 py-3 text-lg font-bold transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 ${
          voted
            ? "border-[#4a96d2] bg-[#4a96d2] text-white shadow-lg shadow-blue-300/50"
            : "border-slate-300 bg-white text-slate-800 hover:border-[#4a96d2]"
        }`}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
        <span key={pulse} className={pulse ? "vote-pop" : ""}>{count}</span>
        <span className="text-sm font-semibold">{voted ? "Voted" : "Upvote"}</span>
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}
