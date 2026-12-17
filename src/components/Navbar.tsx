import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getUserById } from "@/services/users";
import LogoutButton from "@/components/LogoutButton";
import Logo from "@/components/Logo";
import Avatar from "@/components/Avatar";
import ThemeToggle from "@/components/ThemeToggle";

const link = "rounded-lg px-3 py-1.5 font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900";

export default async function Navbar() {
  const session = await getSession();
  const user = session ? await getUserById(session.id) : null;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <Logo />

        <div className="flex items-center gap-1 text-sm sm:gap-2">
          {user ? (
            <>
              <Link href="/propose" className={link}>Propose</Link>
              <Link href="/my-ideas" className={link}>My ideas</Link>
              <ThemeToggle />
              <Link href="/profile" className="ms-1 flex items-center gap-2 rounded-full p-0.5 pe-3 transition hover:bg-slate-100">
                <Avatar name={user.full_name ?? user.username} url={user.avatar_url} size={34} />
                <span className="hidden font-medium text-slate-700 sm:inline">@{user.username}</span>
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <ThemeToggle />
              <Link href="/login" className={link}>Log in</Link>
              <Link href="/signup" className="rounded-lg bg-[#4a96d2] px-4 py-2 font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#3b84bd]">
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
