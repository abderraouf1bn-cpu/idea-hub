import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { listByUser } from "@/services/ideas";
import StatusBadge from "@/components/StatusBadge";
import WithdrawButton from "@/components/WithdrawButton";

export default async function MyIdeasPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/my-ideas");
  const ideas = await listByUser(session.id);

  return (
    <div className="mt-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">My ideas</h1>
        <Link href="/propose" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          New idea
        </Link>
      </div>

      {ideas.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-gray-300 p-10 text-center text-gray-500">
          You have not proposed any idea yet.
        </p>
      ) : (
        <ul className="space-y-4">
          {ideas.map((idea) => (
            <li key={idea.id} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-2 flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-bold">{idea.title}</h2>
                <StatusBadge status={idea.status} />
                <span className="text-sm text-gray-500">{idea.category}</span>
              </div>

              <p className="text-sm text-gray-600">{idea.description}</p>

              {idea.status === "rejected" && idea.rejection_reason && (
                <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
                  <b>Rejection reason:</b> {idea.rejection_reason}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-gray-500">
                <span>Submitted {idea.created_at.toLocaleDateString("en-GB")}</span>
                <span>{idea.votes} votes</span>
                <span>{idea.comments} comments</span>
                <span className="ms-auto flex gap-2">
                  {idea.status !== "archived" && (
                    <Link href={`/my-ideas/${idea.id}`} className="rounded-lg border border-gray-300 px-3 py-1 text-gray-800 hover:bg-gray-100">
                      Edit
                    </Link>
                  )}
                  <WithdrawButton id={idea.id} />
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}