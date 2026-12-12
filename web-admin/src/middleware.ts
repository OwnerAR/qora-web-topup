import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { ADMIN_TOKEN_COOKIE } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/login")) {
    if (request.cookies.get(ADMIN_TOKEN_COOKIE)?.value) {
      const meUrl = new URL("/api/auth/me", request.url);
      const res = await fetch(meUrl, {
        headers: { cookie: request.headers.get("cookie") ?? "" },
      });
      if (res.ok) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/dashboard")) {
    if (!request.cookies.get(ADMIN_TOKEN_COOKIE)?.value) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    const meUrl = new URL("/api/auth/me", request.url);
    const res = await fetch(meUrl, {
      headers: { cookie: request.headers.get("cookie") ?? "" },
    });
    if (!res.ok) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};