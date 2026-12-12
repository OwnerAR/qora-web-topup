import { adminProxyGet, adminProxyMutate } from "@/lib/api/admin-client";

import type { Game } from "./types";

export const gamesKeys = {
  all: ["admin", "games"] as const,
};

export function fetchGames() {
  return adminProxyGet<Game[]>("games");
}

export function createGame(payload: Pick<Game, "slug" | "name" | "is_active">) {
  return adminProxyMutate<Game>("games", "POST", payload);
}

export function updateGame(id: string, payload: Pick<Game, "slug" | "name" | "is_active">) {
  return adminProxyMutate<Game>(`games/${id}`, "PATCH", payload);
}