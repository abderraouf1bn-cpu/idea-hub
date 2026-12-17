import { query } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { HttpError } from "@/lib/guards";
import type { User } from "@/types";

const PUBLIC_FIELDS =
  "id, username, email, full_name, bio, avatar_url, role, created_at";

type CreateResult = { user: User } | { error: string };

export async function getUserById(id: number): Promise<User | null> {
  const rows = await query<User>(
    `SELECT ${PUBLIC_FIELDS} FROM users WHERE id = $1`,
    [id]
  );
  return rows[0] ?? null;
}

export async function createMember(input: {
  full_name: string;
  username: string;
  email: string;
  password: string;
  avatar_url: string | null;
}): Promise<CreateResult> {
  const hash = await hashPassword(input.password);
  try {
    const rows = await query<User>(
      `INSERT INTO users (username, email, password_hash, full_name, avatar_url, role)
       VALUES ($1, $2, $3, $4, $5, 'member')
       RETURNING ${PUBLIC_FIELDS}`,
      [input.username, input.email, hash, input.full_name, input.avatar_url]
    );
    return { user: rows[0] };
  } catch (e: any) {
    if (e.code === "23505") {
      const field = String(e.constraint).includes("email") ? "Email" : "Username";
      return { error: `${field} is already used` };
    }
    throw e;
  }
}

export async function updateProfile(
  id: number,
  data: {
    full_name: string;
    username: string;
    bio: string;
    setAvatar: boolean;
    avatar_url: string | null;
  }
): Promise<User> {
  try {
    const rows = await query<User>(
      `UPDATE users
       SET full_name = $1, username = $2, bio = $3,
           avatar_url = CASE WHEN $4::boolean THEN $5::text ELSE avatar_url END
       WHERE id = $6
       RETURNING ${PUBLIC_FIELDS}`,
      [data.full_name, data.username, data.bio || null, data.setAvatar, data.avatar_url, id]
    );
    return rows[0];
  } catch (e: any) {
    if (e.code === "23505") throw new HttpError(409, "Username is already used");
    throw e;
  }
}

export async function authenticate(
  email: string,
  password: string
): Promise<User | null> {
  const rows = await query<User & { password_hash: string }>(
    `SELECT ${PUBLIC_FIELDS}, password_hash FROM users WHERE email = $1`,
    [email]
  );
  const row = rows[0];
  if (!row) return null;
  const ok = await verifyPassword(password, row.password_hash);
  if (!ok) return null;
  const { password_hash, ...user } = row;
  return user;
}
