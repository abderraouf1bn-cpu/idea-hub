import { ideaSchema, CATEGORIES } from "@/lib/validators";
import { rateLimit } from "@/lib/rateLimit";
import { requireUser, handleError } from "@/lib/guards";
import { createIdea, listPublic } from "@/services/ideas";

export async function GET(req: Request) {
  try {
    const sp = new URL(req.url).searchParams;
    const category = sp.get("category") ?? undefined;
    const ideas = await listPublic({
      q: sp.get("q")?.trim() || undefined,
      category: category && (CATEGORIES as readonly string[]).includes(category) ? category : undefined,
      sort: sp.get("sort") === "recent" ? "recent" : "popular",
    });
    return Response.json({ ideas });
  } catch (e) {
    return handleError(e);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    rateLimit("idea:" + user.id, 10, 60 * 60 * 1000);
    const body = await req.json().catch(() => null);
    const parsed = ideaSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const idea = await createIdea(user.id, parsed.data);
    return Response.json({ idea }, { status: 201 });
  } catch (e) {
    return handleError(e);
  }
}
