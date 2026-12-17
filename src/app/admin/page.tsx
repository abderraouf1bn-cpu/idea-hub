import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getUserById } from "@/services/users";
import { listForAdmin, countByStatus } from "@/services/ideas";
import StatusBadge from "@/components/StatusBadge";
import ModerationActions from "@/components/ModerationActions";

const TABS = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "archived", label: "Archived" },
];

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/admin");
  const me = await getUserById(session.id);
  if (!me || me.role !== "admin") redirect("/");

  const { status } = await searchParams;
  const current = TABS.some((t) => t.key === status) ? (status as string) : "pending";
  const [ideas, counts] = await Promise.all([listForAdmin(current), countByStatus()]);

  return (
    <div className="mt-10">
      <h1 className="mb-1 text-2xl font-bold">Admin dashboard</h1>
      <p className="mb-6 text-gray-600">Review submissions, publish, feature or archive ideas.</p>

      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin?status=${t.key}`}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${
              current === t.key
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-gray-300 bg-white text-gray-800 hover:bg-gray-100"
            }`}
          >
            {t.label} ({counts[t.key] ?? 0})
          </Link>
        ))}
      </div>

      {ideas.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-gray-300 p-10 text-center text-gray-500">
          No {current} ideas.
        </p>
      ) : (
        <ul className="space-y-4">
          {ideas.map((idea) => (
            <li key={idea.id} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-2 flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-bold">{idea.title}</h2>
                <StatusBadge status={idea.status} />
                {idea.is_featured && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Featured</span>
                )}
                <span className="text-sm text-gray-500">{idea.category}</span>
              </div>

              <p className="whitespace-pre-line text-sm text-gray-700">{idea.description}</p>

              <p className="mt-3 text-sm text-gray-500">
                by @{idea.author} · {idea.created_at.toLocaleDateString("en-GB")} · {idea.votes} votes · {idea.comments} comments
              </p>

              {idea.status === "rejected" && idea.rejection_reason && (
                <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
                  <b>Rejection reason:</b> {idea.rejection_reason}
                </p>
              )}

              <ModerationActions id={idea.id} status={idea.status} featured={idea.is_featured} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
