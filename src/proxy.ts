import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const PROTECTED = ["/profile", "/my-ideas", "/propose", "/admin"];
const GUEST_ONLY = ["/login", "/signup"];

async function isLoggedIn(req: NextRequest) {
  const token = req.cookies.get("session")?.value;
  const secret = process.env.SESSION_SECRET;
  if (!token || !secret) return false;
  try {
    await jwtVerify(token, new TextEncoder().encode(secret));
    return true;
  } catch {
    return false;
  }
}

function matches(path: string, bases: string[]) {
  return bases.some((b) => path === b || path.startsWith(b + "/"));
}

export async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const loggedIn = await isLoggedIn(req);

  if (matches(path, PROTECTED) && !loggedIn) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  if (matches(path, GUEST_ONLY) && loggedIn) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/profile/:path*", "/my-ideas/:path*", "/propose/:path*", "/admin/:path*", "/login", "/signup"],
};
