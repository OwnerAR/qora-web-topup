import { GamesView } from "@/features/games/components/games-view";
import type { Game } from "@/features/games/types";
import { adminApiGet } from "@/lib/api/server";

export default async function AdminGamesPage() {
  const games = await adminApiGet<Game[]>("/api/v1/admin/games");
  return <GamesView initialGames={games} />;
}