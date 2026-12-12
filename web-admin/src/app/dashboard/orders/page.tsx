import { OrdersView } from "@/features/orders/components/orders-view";
import type { OrderListItem } from "@/features/orders/types";
import { adminApiGet } from "@/lib/api/server";

export default async function AdminOrdersPage() {
  const orders = await adminApiGet<OrderListItem[]>("/api/v1/admin/orders");
  return <OrdersView initialOrders={orders} />;
}