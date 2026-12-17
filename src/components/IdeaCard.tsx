import Link from "next/link";
import type { Idea } from "@/types";

export default function IdeaCard({ idea }: { idea: Idea }) {
  const date = (idea.published_at ?? idea.created_at).toLocaleDateString("en-GB");
  return (
    <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
        {idea.is_featured && (
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800">
            Featured
          </span>
        )}
        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-medium text-blue-700">
          {idea.category}
        </span>
      </div>

      <h2 className="text-lg font-bold text-gray-900">
        <Link href={`/ideas/${idea.id}`} className="hover:text-blue-700 hover:underline">
          {idea.title}
        </Link>
      </h2>

      <p className="mt-1 line-clamp-2 text-sm text-gray-600">{idea.description}</p>

      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-gray-500">
        <span>by @{idea.author}</span>
        <span>{date}</span>
        <span className="font-semibold text-gray-800">{idea.votes} votes</span>
        <span>{idea.comments} comments</span>
      </div>
    </article>
  );
}