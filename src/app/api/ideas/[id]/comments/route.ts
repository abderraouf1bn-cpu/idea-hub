import { z } from "zod";
import { rateLimit } from "@/lib/rateLimit";
import { requireUser, handleError, parseId } from "@/lib/guards";
import { addComment, listComments } from "@/services/comments";

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({
  content: z.string().trim().min(1, "Write a comment first").max(1000, "Comment is too long"),
});

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const id = parseId((await params).id);
    return Response.json({ comments: await listComments(id) });
  } catch (e) {
    return handleError(e);
  }
}

export async function POST(req: Request, { params }: Ctx) {
  try {
    const user = await requireUser();
    rateLimit("comment:" + user.id, 20, 60 * 1000);
    const id = parseId((await params).id);
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const comment = await addComment(user.id, id, parsed.data.content);
    return Response.json({ comment }, { status: 201 });
  } catch (e) {
    return handleError(e);
  }
}
