import { loginSchema } from "@/lib/validators";
import { authenticate } from "@/services/users";
import { createSession } from "@/lib/auth";
import { handleError } from "@/lib/guards";
import { rateLimit, clientIp } from "@/lib/rateLimit";

const WINDOW = 15 * 60 * 1000;

export async function POST(req: Request) {
  try {
    rateLimit("login:ip:" + clientIp(req), 30, WINDOW);

    const body = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    rateLimit("login:email:" + parsed.data.email, 8, WINDOW);

    const user = await authenticate(parsed.data.email, parsed.data.password);
    if (!user) {
      return Response.json({ error: "Wrong email or password" }, { status: 401 });
    }
    await createSession({ id: user.id, role: user.role });
    return Response.json({ user });
  } catch (e) {
    return handleError(e);
  }
}
