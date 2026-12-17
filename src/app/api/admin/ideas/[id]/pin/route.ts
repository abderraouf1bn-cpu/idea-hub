import { z } from "zod";
import { requireAdmin, handleError, parseId } from "@/lib/guards";
import { moderate } from "@/services/ideas";

const schema = z.object({ featured: z.boolean() });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const id = parseId((await params).id);
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return Response.json({ error: "Invalid request" }, { status: 400 });
    }
    const idea = await moderate(id, { action: "pin", featured: parsed.data.featured });
    return Response.json({ idea });
  } catch (e) {
    return handleError(e);
  }
}
