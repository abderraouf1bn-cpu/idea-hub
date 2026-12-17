import { ideaSchema } from "@/lib/validators";
import { requireUser, handleError, parseId, HttpError } from "@/lib/guards";
import { getIdeaById, updateOwnIdea, deleteOwnIdea } from "@/services/ideas";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const id = parseId((await params).id);
    const idea = await getIdeaById(id);
    if (!idea) throw new HttpError(404, "Idea not found");
    if (idea.status !== "approved") {
      const user = await requireUser();
      if (user.id !== idea.user_id && user.role !== "admin") {
        throw new HttpError(404, "Idea not found");
      }
    }
    return Response.json({ idea });
  } catch (e) {
    return handleError(e);
  }
}

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const user = await requireUser();
    const id = parseId((await params).id);
    const body = await req.json().catch(() => null);
    const parsed = ideaSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const idea = await updateOwnIdea(user.id, id, parsed.data);
    return Response.json({ idea });
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const user = await requireUser();
    const id = parseId((await params).id);
    await deleteOwnIdea(user.id, id);
    return Response.json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}
