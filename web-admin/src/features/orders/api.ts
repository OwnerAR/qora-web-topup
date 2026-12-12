import { adminProxyGet } from "@/lib/api/admin-client";

import type { OrderListItem } from "./types";

export const ordersKeys = {
  all: (status?: string) => ["admin", "orders", status ?? "all"] as const,
};

export function fetchOrders(status?: string) {
  const q = status ? `?status=${encodeURIComponent(status)}` : "";
  return adminProxyGet<OrderListItem[]>(`orders${q}`);
}