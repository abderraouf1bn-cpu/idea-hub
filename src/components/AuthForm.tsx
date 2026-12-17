"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Avatar from "@/components/Avatar";

type Props = { mode: "login" | "signup"; next?: string };

export default function AuthForm({ mode, next = "/" }: Props) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [name, setName] = useState("");
  const isSignup = mode === "signup";

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    setPreview(f ? URL.createObjectURL(f) : null);
  }

  function clearPhoto() {
    if (fileRef.current) fileRef.current.value = "";
    setPreview(null);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);

    if (isSignup && form.get("password") !== form.get("confirm_password")) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    const res = isSignup
      ? await fetch("/api/auth/signup", { method: "POST", body: form })
      : await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.fromEntries(form)),
        });
    const json = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      setError(json.error ?? "Something went wrong");
      return;
    }
    router.push(next);
    router.refresh();
  }

  const input =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200";
  const label = "mb-1 block text-sm font-medium text-gray-700";

  return (
    <div className="mx-auto mt-10 w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">
        {isSignup ? "Create your account" : "Welcome back"}
      </h1>

      <form onSubmit={onSubmit} className="space-y-4">
        {isSignup && (
          <>
            <div className="flex items-center gap-4">
              <Avatar name={name || "?"} url={preview} size={72} />
              <div className="space-y-1">
                <label htmlFor="avatar" className="cursor-pointer rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-800 hover:bg-gray-100">
                  Choose photo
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
                {preview && (
                  <button type="button" onClick={clearPhoto} className="block text-xs text-red-600 hover:underline">
                    Remove
                  </button>
                )}
                <p className="text-xs text-gray-500">JPG, PNG or WebP, up to 2 MB.</p>
              </div>
            </div>

            <div>
              <label htmlFor="full_name" className={label}>Full name</label>
              <input
                id="full_name"
                name="full_name"
                required
                minLength={2}
                maxLength={100}
                autoComplete="name"
                onChange={(e) => setName(e.target.value)}
                className={input}
              />
            </div>

            <div>
              <label htmlFor="username" className={label}>Username</label>
              <input id="username" name="username" required minLength={3} maxLength={30} autoComplete="username" className={input} />
            </div>
          </>
        )}

        <div>
          <label htmlFor="email" className={label}>Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" className={input} />
        </div>

        <div>
          <label htmlFor="password" className={label}>Password</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={isSignup ? 8 : 1}
            autoComplete={isSignup ? "new-password" : "current-password"}
            className={input}
          />
          {isSignup && <p className="mt-1 text-xs text-gray-500">At least 8 characters.</p>}
        </div>

        {isSignup && (
          <div>
            <label htmlFor="confirm_password" className={label}>Confirm password</label>
            <input id="confirm_password" name="confirm_password" type="password" required minLength={8} autoComplete="new-password" className={input} />
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Please wait..." : isSignup ? "Sign up" : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        {isSignup ? "Already have an account? " : "No account yet? "}
        <Link href={isSignup ? "/login" : "/signup"} className="font-semibold text-blue-600 hover:underline">
          {isSignup ? "Log in" : "Sign up"}
        </Link>
      </p>
    </div>
  );
}
