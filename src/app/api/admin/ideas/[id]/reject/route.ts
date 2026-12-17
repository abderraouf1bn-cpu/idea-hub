import { z } from "zod";
import { requireAdmin, handleError, parseId } from "@/lib/guards";
import { moderate } from "@/services/ideas";

const schema = z.object({
  reason: z.string().trim().min(3, "Please write a rejection reason").max(500, "Reason is too long"),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const id = parseId((await params).id);
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const idea = await moderate(id, { action: "reject", reason: parsed.data.reason });
    return Response.json({ idea });
  } catch (e) {
    return handleError(e);
  }
}
