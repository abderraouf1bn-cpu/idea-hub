import Link from "next/link";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getUserById } from "@/services/users";
import { getIdeaById } from "@/services/ideas";
import { getVoteState } from "@/services/votes";
import { listComments } from "@/services/comments";
import Avatar from "@/components/Avatar";
import StatusBadge from "@/components/StatusBadge";
import VoteButton from "@/components/VoteButton";
import CommentSection from "@/components/CommentSection";

export default async function IdeaPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();

  const idea = await getIdeaById(id);
  if (!idea) notFound();

  const session = await getSession();
  const me = session ? await getUserById(session.id) : null;
  const isOwnerOrAdmin = Boolean(me && (me.id === idea.user_id || me.role === "admin"));
  if (idea.status !== "approved" && !isOwnerOrAdmin) notFound();

  const [vote, comments] = await Promise.all([
    getVoteState(id, me?.id ?? null),
    listComments(id),
  ]);

  const authorName = idea.author_name ?? idea.author;
  const date = (idea.published_at ?? idea.created_at).toLocaleDateString("en-GB");
  const open = idea.status === "approved";

  return (
    <div className="mx-auto max-w-3xl pt-10">
      <Link href="/" className="reveal mb-6 inline-block text-sm font-semibold text-slate-600 transition hover:text-[#2f78b3]">
        &larr; Back to ideas
      </Link>

      <article
        className="reveal rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10"
        style={{ "--i": 1 } as React.CSSProperties}
      >
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          {idea.is_featured && <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-800">Featured</span>}
          <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-700">{idea.category}</span>
          {!open && <StatusBadge status={idea.status} />}
        </div>

        <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{idea.title}</h1>

        <div className="mt-5 flex items-center gap-3">
          <Avatar name={authorName} url={idea.author_avatar} size={46} />
          <div>
            <p className="font-semibold text-slate-900">{authorName}</p>
            <p className="text-sm text-slate-500">@{idea.author} &middot; {date}</p>
          </div>
        </div>

        <p className="mt-8 whitespace-pre-line text-lg leading-relaxed text-slate-700">{idea.description}</p>

        {!open && (
          <p className="mt-6 rounded-xl bg-yellow-50 px-4 py-3 text-sm text-yellow-900">
            This idea is not public. Only you and the admin can see this page.
          </p>
        )}

        <div className="mt-8 border-t border-slate-100 pt-6">
          <VoteButton
            ideaId={id}
            initialCount={vote.votes}
            initialVoted={vote.voted}
            loggedIn={Boolean(me)}
            disabled={!open}
          />
        </div>
      </article>

      <CommentSection
        ideaId={id}
        initial={comments.map((c) => ({ ...c, created_at: c.created_at.toISOString() }))}
        me={me ? { id: me.id, role: me.role } : null}
        canComment={open}
      />
    </div>
  );
}
