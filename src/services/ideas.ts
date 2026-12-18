import { query } from "@/lib/db";
import { HttpError } from "@/lib/guards";
import type { Idea } from "@/types";

const BASE = `
  SELECT i.id, i.user_id, i.title, i.description, i.category, i.status,
         i.is_featured, i.rejection_reason, i.created_at, i.published_at,
         i.updated_at, u.username AS author, u.full_name AS author_name, u.avatar_url AS author_avatar,
         (SELECT COUNT(*)::int FROM votes v WHERE v.idea_id = i.id) AS votes,
         (SELECT COUNT(*)::int FROM comments c WHERE c.idea_id = i.id) AS comments
  FROM ideas i
  JOIN users u ON u.id = i.user_id`;

type IdeaInput = { title: string; description: string; category: string };

export async function getIdeaById(id: number): Promise<Idea | null> {
  const rows = await query<Idea>(`${BASE} WHERE i.id = $1`, [id]);
  return rows[0] ?? null;
}

export async function listPublic(opts: {
  q?: string;
  category?: string;
  sort: "popular" | "recent";
}): Promise<Idea[]> {
  const order =
    opts.sort === "popular"
      ? "votes DESC, i.published_at DESC"
      : "i.published_at DESC";
  return query<Idea>(
    `${BASE}
     WHERE i.status = 'approved'
       AND ($1::text IS NULL OR i.title ILIKE '%' || $1 || '%' OR i.description ILIKE '%' || $1 || '%')
       AND ($2::text IS NULL OR i.category = $2)
     ORDER BY i.is_featured DESC, ${order}, i.id DESC`,
    [opts.q ?? null, opts.category ?? null]
  );
}

export async function listByUser(userId: number): Promise<Idea[]> {
  return query<Idea>(
    `${BASE} WHERE i.user_id = $1 ORDER BY i.created_at DESC`,
    [userId]
  );
}

export async function createIdea(userId: number, data: IdeaInput): Promise<Idea> {
  const rows = await query<{ id: number }>(
    `INSERT INTO ideas (user_id, title, description, category)
     VALUES ($1, $2, $3, $4) RETURNING id`,
    [userId, data.title, data.description, data.category]
  );
  return (await getIdeaById(rows[0].id))!;
}

export async function updateOwnIdea(
  userId: number,
  id: number,
  data: IdeaInput
): Promise<Idea> {
  const idea = await getIdeaById(id);
  if (!idea) throw new HttpError(404, "Idea not found");
  if (idea.user_id !== userId) throw new HttpError(403, "You can only edit your own ideas");
  if (idea.status === "archived") throw new HttpError(400, "Archived ideas cannot be edited");

  await query(
    `UPDATE ideas
     SET title = $1, description = $2, category = $3,
         status = 'pending', is_featured = false,
         rejection_reason = NULL, published_at = NULL, updated_at = now()
     WHERE id = $4`,
    [data.title, data.description, data.category, id]
  );
  return (await getIdeaById(id))!;
}

export async function deleteOwnIdea(userId: number, id: number) {
  const idea = await getIdeaById(id);
  if (!idea) throw new HttpError(404, "Idea not found");
  if (idea.user_id !== userId) throw new HttpError(403, "You can only delete your own ideas");
  await query(`DELETE FROM ideas WHERE id = $1`, [id]);
}
export async function listForAdmin(status: string): Promise<Idea[]> {
  const allowed = ["pending", "approved", "rejected", "archived"];
  const s = allowed.includes(status) ? status : "pending";
  return query<Idea>(
    `${BASE} WHERE i.status = $1 ORDER BY i.is_featured DESC, i.created_at DESC`,
    [s]
  );
}

export async function countByStatus(): Promise<Record<string, number>> {
  const rows = await query<{ status: string; n: number }>(
    `SELECT status, COUNT(*)::int AS n FROM ideas GROUP BY status`
  );
  const out: Record<string, number> = { pending: 0, approved: 0, rejected: 0, archived: 0 };
  for (const r of rows) out[r.status] = r.n;
  return out;
}

export type ModerationAction =
  | { action: "approve" }
  | { action: "reject"; reason: string }
  | { action: "pin"; featured: boolean }
  | { action: "archive" };

export async function moderate(id: number, a: ModerationAction): Promise<Idea> {
  const idea = await getIdeaById(id);
  if (!idea) throw new HttpError(404, "Idea not found");

  if (a.action === "approve") {
    if (idea.status !== "pending") throw new HttpError(400, "Only pending ideas can be approved");
    await query(
      `UPDATE ideas SET status = 'approved', published_at = now(),
         rejection_reason = NULL, updated_at = now() WHERE id = $1`,
      [id]
    );
  } else if (a.action === "reject") {
    if (idea.status !== "pending") throw new HttpError(400, "Only pending ideas can be rejected");
    await query(
      `UPDATE ideas SET status = 'rejected', rejection_reason = $2,
         is_featured = false, updated_at = now() WHERE id = $1`,
      [id, a.reason]
    );
  } else if (a.action === "pin") {
    if (idea.status !== "approved") throw new HttpError(400, "Only approved ideas can be featured");
    await query(`UPDATE ideas SET is_featured = $2 WHERE id = $1`, [id, a.featured]);
  } else {
    if (idea.status === "archived") throw new HttpError(400, "Idea is already archived");
    await query(
      `UPDATE ideas SET status = 'archived', is_featured = false, updated_at = now() WHERE id = $1`,
      [id]
    );
  }
  return (await getIdeaById(id))!;
}
