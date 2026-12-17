import { profileSchema } from "@/lib/validators";
import { requireUser, handleError } from "@/lib/guards";
import { updateProfile } from "@/services/users";
import { getFile, saveAvatar, deleteAvatar } from "@/lib/avatars";

export async function GET() {
  try {
    const user = await requireUser();
    return Response.json({ user });
  } catch (e) {
    return handleError(e);
  }
}

export async function PATCH(req: Request) {
  let newUrl: string | null = null;
  try {
    const user = await requireUser();
    const form = await req.formData();
    const field = (k: string) => String(form.get(k) ?? "");

    const parsed = profileSchema.safeParse({
      full_name: field("full_name"),
      username: field("username"),
      bio: field("bio"),
    });
    if (!parsed.success) {
      return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const file = getFile(form, "avatar");
    const remove = field("remove_avatar") === "1";
    if (file) newUrl = await saveAvatar(file);

    const setAvatar = Boolean(file) || remove;
    const updated = await updateProfile(user.id, { ...parsed.data, setAvatar, avatar_url: newUrl });

    if (setAvatar) await deleteAvatar(user.avatar_url);
    return Response.json({ user: updated });
  } catch (e) {
    await deleteAvatar(newUrl);
    return handleError(e);
  }
}
