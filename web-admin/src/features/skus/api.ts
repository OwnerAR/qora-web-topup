import { adminProxyGet, adminProxyMutate } from "@/lib/api/admin-client";

import type { SKU } from "./types";

export const skusKeys = {
  byGame: (gameId: string) => ["admin", "games", gameId, "skus"] as const,
};

export function fetchSkus(gameId: string) {
  return adminProxyGet<SKU[]>(`games/${gameId}/skus`);
}

export function createSku(
  gameId: string,
  payload: Omit<SKU, "id" | "game_id" | "created_at" | "updated_at">,
) {
  return adminProxyMutate<SKU>(`games/${gameId}/skus`, "POST", payload);
}

export function updateSku(
  gameId: string,
  skuId: string,
  payload: Omit<SKU, "id" | "game_id" | "created_at" | "updated_at">,
) {
  return adminProxyMutate<SKU>(`games/${gameId}/skus/${skuId}`, "PATCH", payload);
}