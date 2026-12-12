import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { ADMIN_TOKEN_COOKIE } from "@/lib/auth";
import type { ApiEnvelope } from "@/lib/api/types";
import type { AdminUser } from "@/features/auth/types";

function apiBase(): string {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
}

export async function GET() {
  const jar = await cookies();
  const token = jar.get(ADMIN_TOKEN_COOKIE)?.value;
  if (!token) {
    return NextResponse.json(
      { data: null, error: { code: "UNAUTHORIZED", message: "Not signed in" } },
      { status: 401 },
    );
  }

  const res = await fetch(`${apiBase()}/api/v1/admin/auth/me`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const body = (await res.json()) as ApiEnvelope<AdminUser>;
  return NextResponse.json(body, { status: res.status });
}