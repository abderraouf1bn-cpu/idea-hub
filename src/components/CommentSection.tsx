"use client";

import { useState } from "react";
import Link from "next/link";
import Avatar from "@/components/Avatar";

export interface CommentData {
  id: number;
  user_id: number;
  content: string;
  created_at: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
}

type Props = {
  ideaId: number;
  initial: CommentData[];
  me: { id: number; role: string } | null;
  canComment: boolean;
};

export default function CommentSection({ ideaId, initial, me, canComment }: Props) {
  const [comments, setComments] = useState(initial);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch(`/api/ideas/${ideaId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text }),
    });
    const json = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(json.error ?? "Something went wrong");
      return;
    }
    setComments((c) => [...c, json.comment]);
    setText("");
  }

  async function remove(id: number) {
    if (!confirm("Delete this comment?")) return;
    const res = await fetch(`/api/comments/${id}`, { method: "DELETE" });
    if (res.ok) setComments((c) => c.filter((x) => x.id !== id));
    else alert("Could not delete the comment");
  }

  return (
    <section className="reveal mt-10" style={{ "--i": 3 } as React.CSSProperties}>
      <h2 className="mb-5 text-2xl font-bold">Discussion ({comments.length})</h2>

      {canComment &&
        (me ? (
          <form onSubmit={submit} className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <label htmlFor="comment" className="sr-only">Your comment</label>
            <textarea
              id="comment"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="Share your thoughts..."
              className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-[#4a96d2] focus:ring-4 focus:ring-blue-100"
            />
            {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-slate-500">{text.length}/1000</span>
              <button
                type="submit"
                disabled={loading || !text.trim()}
                className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
              >
                {loading ? "Posting..." : "Post comment"}
              </button>
            </div>
          </form>
        ) : (
          <p className="mb-8 rounded-2xl border border-dashed border-slate-300 bg-white/70 p-5 text-center text-slate-600">
            <Link href={`/login?next=/ideas/${ideaId}`} className="font-semibold text-[#2f78b3] hover:underline">Log in</Link>{" "}
            to join the discussion.
          </p>
        ))}

      {comments.length === 0 ? (
        <p className="text-slate-500">No comments yet. Be the first.</p>
      ) : (
        <ul className="space-y-4">
          {comments.map((c) => {
            const name = c.full_name ?? c.username;
            const canDelete = me && (me.id === c.user_id || me.role === "admin");
            return (
              <li key={c.id} className="reveal flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <Avatar name={name} url={c.avatar_url} size={44} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3">
                    <span className="font-semibold text-slate-900">{name}</span>
                    <span className="text-sm text-slate-500">@{c.username}</span>
                    <time suppressHydrationWarning className="text-xs text-slate-400">
                      {new Date(c.created_at).toLocaleDateString("en-GB")}
                    </time>
                    {canDelete && (
                      <button onClick={() => remove(c.id)} className="ms-auto text-xs font-medium text-red-600 hover:underline">
                        Delete
                      </button>
                    )}
                  </div>
                  <p className="mt-1 whitespace-pre-line break-words text-slate-700">{c.content}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
