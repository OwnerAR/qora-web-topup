import { cookies } from "next/headers";

import { ADMIN_TOKEN_COOKIE } from "@/lib/auth";
import type { ApiEnvelope } from "@/lib/api/types";

function apiBase(): string {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
}

export async function adminApiGet<T>(path: string): Promise<T> {
  const jar = await cookies();
  const token = jar.get(ADMIN_TOKEN_COOKIE)?.value;
  if (!token) {
    throw new Error("Not authenticated");
  }

  const res = await fetch(`${apiBase()}${path}`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  const body = (await res.json()) as ApiEnvelope<T>;
  if (!res.ok || body.error) {
    const err = new Error(body.error?.message ?? res.statusText) as Error & { code?: string };
    err.code = body.error?.code;
    throw err;
  }
  return body.data as T;
}

export async function adminApiMutate<T>(
  path: string,
  method: "POST" | "PATCH" | "PUT" | "DELETE",
  payload?: unknown,
): Promise<T> {
  const jar = await cookies();
  const token = jar.get(ADMIN_TOKEN_COOKIE)?.value;
  if (!token) {
    throw new Error("Not authenticated");
  }

  const res = await fetch(`${apiBase()}${path}`, {
    method,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: payload !== undefined ? JSON.stringify(payload) : undefined,
    cache: "no-store",
  });

  const body = (await res.json()) as ApiEnvelope<T>;
  if (!res.ok || body.error) {
    const err = new Error(body.error?.message ?? res.statusText) as Error & { code?: string };
    err.code = body.error?.code;
    throw err;
  }
  return body.data as T;
}