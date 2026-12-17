"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  categories: readonly string[];
  idea?: { id: number; title: string; description: string; category: string };
};

export default function IdeaForm({ categories, idea }: Props) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch(idea ? `/api/ideas/${idea.id}` : "/api/ideas", {
      method: idea ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(json.error ?? "Something went wrong");
      return;
    }
    router.push("/my-ideas");
    router.refresh();
  }

  const input =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200";
  const label = "mb-1 block text-sm font-medium text-gray-700";

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div>
        <label htmlFor="title" className={label}>Title</label>
        <input id="title" name="title" required minLength={3} maxLength={150} defaultValue={idea?.title} className={input} />
      </div>

      <div>
        <label htmlFor="category" className={label}>Category</label>
        <select id="category" name="category" required defaultValue={idea?.category ?? ""} className={input}>
          <option value="" disabled>Choose a category</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="description" className={label}>Description</label>
        <textarea id="description" name="description" required minLength={10} maxLength={5000} rows={7} defaultValue={idea?.description} className={input} />
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
      >
        {loading ? "Please wait..." : idea ? "Save and resubmit" : "Submit for review"}
      </button>
    </form>
  );
}