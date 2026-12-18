import { query } from "@/lib/db";
import { HttpError } from "@/lib/guards";
import { getIdeaById } from "@/services/ideas";
import type { User } from "@/types";

export interface CommentRow {
  id: number;
  user_id: number;
  content: string;
  created_at: Date;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
}

const SELECT = `
  SELECT c.id, c.user_id, c.content, c.created_at,
         u.username, u.full_name, u.avatar_url
  FROM comments c JOIN users u ON u.id = c.user_id`;

export async function listComments(ideaId: number): Promise<CommentRow[]> {
  return query<CommentRow>(`${SELECT} WHERE c.idea_id = $1 ORDER BY c.created_at ASC`, [ideaId]);
}

export async function addComment(userId: number, ideaId: number, content: string) {
  const idea = await getIdeaById(ideaId);
  if (!idea || idea.status === "pending" || idea.status === "rejected") {
    throw new HttpError(404, "Idea not found");
  }
  if (idea.status === "archived") {
    throw new HttpError(400, "Archived ideas cannot receive comments");
  }
  const rows = await query<{ id: number }>(
    `INSERT INTO comments (user_id, idea_id, content) VALUES ($1, $2, $3) RETURNING id`,
    [userId, ideaId, content]
  );
  const out = await query<CommentRow>(`${SELECT} WHERE c.id = $1`, [rows[0].id]);
  return out[0];
}

export async function deleteComment(user: User, id: number) {
  const rows = await query<{ user_id: number }>(`SELECT user_id FROM comments WHERE id = $1`, [id]);
  if (!rows[0]) throw new HttpError(404, "Comment not found");
  if (rows[0].user_id !== user.id && user.role !== "admin") {
    throw new HttpError(403, "You can only delete your own comments");
  }
  await query(`DELETE FROM comments WHERE id = $1`, [id]);
}
