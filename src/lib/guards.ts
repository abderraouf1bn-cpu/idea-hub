import { getSession } from "@/lib/auth";
import { getUserById } from "@/services/users";

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function requireUser() {
  const session = await getSession();
  if (!session) throw new HttpError(401, "Login required");
  const user = await getUserById(session.id);
  if (!user) throw new HttpError(401, "Login required");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") throw new HttpError(403, "Admin only");
  return user;
}

export function handleError(e: unknown) {
  if (e instanceof HttpError) {
    return Response.json({ error: e.message }, { status: e.status });
  }
  console.error(e);
  return Response.json({ error: "Server error" }, { status: 500 });
}
export function parseId(value: string) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) throw new HttpError(400, "Invalid id");
  return n;
}