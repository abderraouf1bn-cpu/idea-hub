"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Avatar from "@/components/Avatar";

type Props = {
  user: {
    full_name: string | null;
    username: string;
    email: string;
    bio: string | null;
    avatar_url: string | null;
  };
};

export default function ProfileForm({ user }: Props) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [remove, setRemove] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const displayName = user.full_name ?? user.username;
  const shown = remove ? null : preview ?? user.avatar_url;

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    setRemove(false);
    setPreview(f ? URL.createObjectURL(f) : null);
  }

  function removePhoto() {
    if (fileRef.current) fileRef.current.value = "";
    setPreview(null);
    setRemove(true);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSaved(false);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    if (remove) form.set("remove_avatar", "1");
    const res = await fetch("/api/profile", { method: "PATCH", body: form });
    const json = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(json.error ?? "Something went wrong");
      return;
    }
    setSaved(true);
    setPreview(null);
    setRemove(false);
    router.refresh();
  }

  const input =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200";
  const label = "mb-1 block text-sm font-medium text-gray-700";

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold">Edit profile</h2>

      <div className="flex items-center gap-4">
        <Avatar name={displayName} url={shown} size={72} />
        <div className="space-y-1">
          <label htmlFor="avatar" className="cursor-pointer rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-800 hover:bg-gray-100">
            Change photo
          </label>
          <input
            ref={fileRef}
            id="avatar"
            name="avatar"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onPick}
            className="sr-only"
          />
          {(shown || user.avatar_url) && !remove && (
            <button type="button" onClick={removePhoto} className="block text-xs text-red-600 hover:underline">
              Remove photo
            </button>
          )}
          <p className="text-xs text-gray-500">JPG, PNG or WebP, up to 2 MB.</p>
        </div>
      </div>

      <div>
        <label htmlFor="full_name" className={label}>Full name</label>
        <input id="full_name" name="full_name" required minLength={2} maxLength={100} defaultValue={user.full_name ?? ""} className={input} />
      </div>

      <div>
        <label htmlFor="username" className={label}>Username</label>
        <input id="username" name="username" required minLength={3} maxLength={30} defaultValue={user.username} className={input} />
      </div>

      <div>
        <label htmlFor="email" className={label}>Email</label>
        <input id="email" value={user.email} readOnly disabled className={`${input} bg-gray-100 text-gray-500`} />
      </div>

      <div>
        <label htmlFor="bio" className={label}>Bio</label>
        <textarea id="bio" name="bio" rows={4} maxLength={500} defaultValue={user.bio ?? ""} className={input} />
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}
      {saved && (
        <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">Profile saved.</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
      >
        {loading ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}
