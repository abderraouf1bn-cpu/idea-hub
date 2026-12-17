import { signupSchema } from "@/lib/validators";
import { createMember } from "@/services/users";
import { createSession } from "@/lib/auth";
import { handleError } from "@/lib/guards";
import { getFile, saveAvatar, deleteAvatar } from "@/lib/avatars";

export async function POST(req: Request) {
  let avatarUrl: string | null = null;
  try {
    const form = await req.formData();
    const field = (k: string) => String(form.get(k) ?? "");

    const parsed = signupSchema.safeParse({
      full_name: field("full_name"),
      username: field("username"),
      email: field("email"),
      password: field("password"),
      confirm_password: field("confirm_password"),
    });
    if (!parsed.success) {
      return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const file = getFile(form, "avatar");
    if (file) avatarUrl = await saveAvatar(file);

    const { full_name, username, email, password } = parsed.data;
    const result = await createMember({ full_name, username, email, password, avatar_url: avatarUrl });
    if ("error" in result) {
      await deleteAvatar(avatarUrl);
      return Response.json({ error: result.error }, { status: 409 });
    }

    await createSession({ id: result.user.id, role: result.user.role });
    return Response.json({ user: result.user }, { status: 201 });
  } catch (e) {
    await deleteAvatar(avatarUrl);
    return handleError(e);
  }
}
