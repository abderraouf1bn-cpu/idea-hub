import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { query } from "@/lib/db";
import type { Role, SessionUser } from "@/types";

const COOKIE_NAME = "session";
const MAX_AGE = 60 * 60 * 24 * 7;

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is missing");
  return new TextEncoder().encode(secret);
}

export function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(user: SessionUser) {
  const rows = await query<{ session_version: number }>(
    "SELECT session_version FROM users WHERE id = $1",
    [user.id]
  );
  const v = rows[0]?.session_version ?? 0;

  const token = await new SignJWT({ id: user.id, role: user.role, v })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret());
    const id = payload.id;
    const v = payload.v;
    if (typeof id !== "number" || typeof v !== "number") return null;

    const rows = await query<{ role: Role; session_version: number }>(
      "SELECT role, session_version FROM users WHERE id = $1",
      [id]
    );
    const row = rows[0];
    if (!row || row.session_version !== v) return null;
    return { id, role: row.role };
  } catch {
    return null;
  }
}

export async function destroySession() {
  const session = await getSession();
  if (session) {
    await query(
      "UPDATE users SET session_version = session_version + 1 WHERE id = $1",
      [session.id]
    );
  }
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
