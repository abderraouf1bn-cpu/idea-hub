import IdeaCard from "@/components/IdeaCard";
import { listPublic } from "@/services/ideas";
import { CATEGORIES } from "@/lib/validators";

type SP = { q?: string; category?: string; sort?: string };

export default async function HomePage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const sort = sp.sort === "recent" ? "recent" : "popular";
  const category =
    sp.category && (CATEGORIES as readonly string[]).includes(sp.category)
      ? sp.category
      : undefined;
  const q = sp.q?.trim() || undefined;

  const ideas = await listPublic({ q, category, sort });

  const field =
    "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200";

  return (
    <div className="mt-10">
      <h1 className="mb-4 text-3xl font-extrabold">Community ideas</h1>

      <form className="mb-6 flex flex-wrap gap-3" action="/">
        <input name="q" defaultValue={q} placeholder="Search ideas..." aria-label="Search" className={`${field} min-w-56 flex-1`} />
        <select name="category" defaultValue={category ?? ""} aria-label="Category" className={field}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select name="sort" defaultValue={sort} aria-label="Sort" className={field}>
          <option value="popular">Most popular</option>
          <option value="recent">Most recent</option>
        </select>
        <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          Apply
        </button>
      </form>

      {ideas.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-gray-300 p-10 text-center text-gray-500">
          No published ideas found.
        </p>
      ) : (
        <div className="space-y-4">
          {ideas.map((idea) => (
            <IdeaCard key={idea.id} idea={idea} />
          ))}
        </div>
      )}
    </div>
  );
}