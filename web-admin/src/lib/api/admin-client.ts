import type { ApiEnvelope } from "@/lib/api/types";

export class ApiClientError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

async function parse<T>(res: Response): Promise<T> {
  const body = (await res.json()) as ApiEnvelope<T>;
  if (!res.ok || body.error) {
    throw new ApiClientError(body.error?.code ?? "REQUEST_FAILED", body.error?.message ?? res.statusText);
  }
  return body.data as T;
}

export function adminProxyGet<T>(path: string): Promise<T> {
  return fetch(`/api/admin-proxy/${path}`, { cache: "no-store" }).then((res) => parse<T>(res));
}

export function adminProxyMutate<T>(path: string, method: "POST" | "PATCH", payload: unknown): Promise<T> {
  return fetch(`/api/admin-proxy/${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).then((res) => parse<T>(res));
}