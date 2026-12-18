import { requireUser, handleError, parseId } from "@/lib/guards";
import { deleteComment } from "@/services/comments";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const id = parseId((await params).id);
    await deleteComment(user, id);
    return Response.json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}
