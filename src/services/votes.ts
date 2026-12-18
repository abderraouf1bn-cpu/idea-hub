import { query } from "@/lib/db";
import { HttpError } from "@/lib/guards";
import { getIdeaById } from "@/services/ideas";

export async function getVoteState(ideaId: number, userId: number | null) {
  const rows = await query<{ votes: number; voted: boolean }>(
    `SELECT (SELECT COUNT(*)::int FROM votes WHERE idea_id = $1) AS votes,
            ($2::int IS NOT NULL AND EXISTS (
               SELECT 1 FROM votes WHERE idea_id = $1 AND user_id = $2::int)) AS voted`,
    [ideaId, userId]
  );
  return rows[0];
}

export async function addVote(userId: number, ideaId: number) {
  const idea = await getIdeaById(ideaId);
  if (!idea || idea.status === "pending" || idea.status === "rejected") {
    throw new HttpError(404, "Idea not found");
  }
  if (idea.status === "archived") {
    throw new HttpError(400, "Archived ideas cannot receive votes");
  }
  await query(
    `INSERT INTO votes (user_id, idea_id) VALUES ($1, $2) ON CONFLICT (user_id, idea_id) DO NOTHING`,
    [userId, ideaId]
  );
  return getVoteState(ideaId, userId);
}

export async function removeVote(userId: number, ideaId: number) {
  await query(`DELETE FROM votes WHERE user_id = $1 AND idea_id = $2`, [userId, ideaId]);
  return getVoteState(ideaId, userId);
}
