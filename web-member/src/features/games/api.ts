import { apiGet } from "@/lib/api/client";
import type { Game } from "@/lib/api/types";

export function listGames(): Promise<Game[]> {
  return apiGet<Game[]>("/api/v1/games");
}