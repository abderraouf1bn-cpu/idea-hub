import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getUserById } from "@/services/users";
import Avatar from "@/components/Avatar";
import ProfileForm from "@/components/ProfileForm";

export default async function ProfilePage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/profile");
  const user = await getUserById(session.id);
  if (!user) redirect("/login");

  const displayName = user.full_name ?? user.username;

  return (
    <div className="mx-auto mt-10 max-w-2xl space-y-6">
      <section className="flex flex-col items-center gap-4 rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm sm:flex-row sm:text-start">
        <Avatar name={displayName} url={user.avatar_url} size={112} />
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold">{displayName}</h1>
          <p className="text-gray-500">@{user.username}</p>
          <p className="mt-1 text-sm text-gray-600">{user.email}</p>
          <p className="mt-1 text-xs text-gray-500">
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-semibold capitalize text-blue-700">{user.role}</span>
            <span className="ms-2">Member since {user.created_at.toLocaleDateString("en-GB")}</span>
          </p>
          {user.bio && <p className="mt-3 whitespace-pre-line text-gray-700">{user.bio}</p>}
        </div>
      </section>

      <ProfileForm
        user={{
          full_name: user.full_name,
          username: user.username,
          email: user.email,
          bio: user.bio,
          avatar_url: user.avatar_url,
        }}
      />
    </div>
  );
}
