"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fetchOrders, ordersKeys } from "@/features/orders/api";
import type { OrderListItem } from "@/features/orders/types";

const STATUSES = [
  "all",
  "draft",
  "pending_payment",
  "paid",
  "processing",
  "completed",
  "failed",
  "expired",
  "refunded",
] as const;

type Props = {
  initialOrders: OrderListItem[];
};

function formatMoney(minor: number, currency: string) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: currency || "IDR",
    minimumFractionDigits: 0,
  }).format(minor / 100);
}

function statusVariant(status: string) {
  if (status === "completed" || status === "paid") return "default" as const;
  if (status === "failed" || status === "expired") return "destructive" as const;
  return "secondary" as const;
}

export function OrdersView({ initialOrders }: Props) {
  const [status, setStatus] = useState<string>("all");
  const filter = status === "all" ? undefined : status;

  const { data: orders = initialOrders, isFetching } = useQuery({
    queryKey: ordersKeys.all(filter),
    queryFn: () => fetchOrders(filter),
    initialData: status === "all" ? initialOrders : undefined,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {isFetching ? "Memuat…" : `${orders.length} order`}
          </p>
        </div>
        <div className="w-48">
          <Select value={status} onValueChange={(v) => v && setStatus(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s === "all" ? "Semua status" : s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Daftar order</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Public ID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Dibuat</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-muted-foreground h-24 text-center">
                    Belum ada order.
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-xs">{order.public_id}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(order.status)}>{order.status}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {order.member_email ?? "—"}
                    </TableCell>
                    <TableCell>{formatMoney(order.total_minor, order.currency)}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {new Date(order.created_at).toLocaleString("id-ID")}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}