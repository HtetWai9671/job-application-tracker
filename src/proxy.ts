import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIES = ["authjs.session-token", "__Secure-authjs.session-token"];

function hasSessionCookie(request: NextRequest) {
  return SESSION_COOKIES.some((name) => request.cookies.has(name));
}

/**
 * Optimistic gate only. A present cookie is not proof of identity —
 * every query still checks the signed session and the owner's user id.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const signedIn = hasSessionCookie(request);
  const isAuthPage = pathname === "/sign-in" || pathname === "/sign-up";
  const isProtected = pathname.startsWith("/dashboard") || pathname.startsWith("/applications");

  if (isProtected && !signedIn) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  if (isAuthPage && signedIn) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/applications/:path*", "/sign-in", "/sign-up"],
};
