import { requireAdmin, handleError, parseId } from "@/lib/guards";
import { moderate } from "@/services/ideas";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const id = parseId((await params).id);
    const idea = await moderate(id, { action: "archive" });
    return Response.json({ idea });
  } catch (e) {
    return handleError(e);
  }
}
