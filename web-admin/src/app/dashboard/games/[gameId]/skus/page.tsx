import { notFound } from "next/navigation";

import { SKUsView } from "@/features/skus/components/skus-view";
import type { SKU } from "@/features/skus/types";
import type { Game } from "@/features/games/types";
import { adminApiGet } from "@/lib/api/server";

type Props = { params: Promise<{ gameId: string }> };

export default async function GameSkusPage({ params }: Props) {
  const { gameId } = await params;
  const games = await adminApiGet<Game[]>("/api/v1/admin/games");
  const game = games.find((g) => g.id === gameId);
  if (!game) {
    notFound();
  }
  const skus = await adminApiGet<SKU[]>(`/api/v1/admin/games/${gameId}/skus`);
  return <SKUsView gameId={gameId} gameName={game.name} initialSkus={skus} />;
}