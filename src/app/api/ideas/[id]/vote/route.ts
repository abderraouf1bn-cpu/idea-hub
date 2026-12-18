import { rateLimit } from "@/lib/rateLimit";
import { requireUser, handleError, parseId } from "@/lib/guards";
import { addVote, removeVote } from "@/services/votes";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_req: Request, { params }: Ctx) {
  try {
    const user = await requireUser();
    rateLimit("vote:" + user.id, 60, 60 * 1000);
    const id = parseId((await params).id);
    return Response.json(await addVote(user.id, id));
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const user = await requireUser();
    rateLimit("vote:" + user.id, 60, 60 * 1000);
    const id = parseId((await params).id);
    return Response.json(await removeVote(user.id, id));
  } catch (e) {
    return handleError(e);
  }
}
