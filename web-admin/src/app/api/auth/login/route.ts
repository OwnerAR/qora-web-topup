import { NextResponse } from "next/server";

import { ADMIN_TOKEN_COOKIE } from "@/lib/auth";
import type { ApiEnvelope } from "@/lib/api/types";
import type { AdminUser } from "@/features/auth/types";

type LoginData = { user: AdminUser; token: string };

function apiBase(): string {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
}

export async function POST(request: Request) {
  const payload = await request.json();
  const res = await fetch(`${apiBase()}/api/v1/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });

  const body = (await res.json()) as ApiEnvelope<LoginData>;
  if (!res.ok || body.error || !body.data?.token) {
    return NextResponse.json(
      { error: body.error ?? { code: "LOGIN_FAILED", message: "Login failed" } },
      { status: res.status || 401 },
    );
  }

  const response = NextResponse.json({ data: { user: body.data.user } });
  response.cookies.set(ADMIN_TOKEN_COOKIE, body.data.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
  return response;
}