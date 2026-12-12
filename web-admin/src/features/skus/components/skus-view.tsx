"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeftIcon, PencilIcon, PlusIcon } from "lucide-react";

import { useAdminUser } from "@/components/layout/admin-user-context";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { fetchSkus, skusKeys } from "@/features/skus/api";
import { SKUFormDialog } from "@/features/skus/components/sku-form-dialog";
import type { SKU } from "@/features/skus/types";

type Props = {
  gameId: string;
  gameName: string;
  initialSkus: SKU[];
};

function formatMoney(minor: number, currency: string) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: currency || "IDR",
    minimumFractionDigits: 0,
  }).format(minor / 100);
}

export function SKUsView({ gameId, gameName, initialSkus }: Props) {
  const user = useAdminUser();
  const canMutate = user.role === "super_admin";
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SKU | null>(null);

  const { data: skus = initialSkus } = useQuery({
    queryKey: skusKeys.byGame(gameId),
    queryFn: () => fetchSkus(gameId),
    initialData: initialSkus,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/dashboard/games"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "mb-2 -ml-2")}
          >
            <ArrowLeftIcon className="size-4" />
            Kembali ke games
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">SKU — {gameName}</h1>
        </div>
        {canMutate ? (
          <Button
            type="button"
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            <PlusIcon className="size-4" />
            Tambah SKU
          </Button>
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Paket / denom</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kode</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead>Harga</TableHead>
                <TableHead>Status</TableHead>
                {canMutate ? <TableHead className="w-12" /> : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {skus.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={canMutate ? 5 : 4} className="text-muted-foreground h-24 text-center">
                    Belum ada SKU.
                  </TableCell>
                </TableRow>
              ) : (
                skus.map((sku) => (
                  <TableRow key={sku.id}>
                    <TableCell className="font-mono text-xs">{sku.code}</TableCell>
                    <TableCell>{sku.name}</TableCell>
                    <TableCell>{formatMoney(sku.price_minor, sku.currency)}</TableCell>
                    <TableCell>
                      <Badge variant={sku.is_active ? "default" : "secondary"}>
                        {sku.is_active ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </TableCell>
                    {canMutate ? (
                      <TableCell>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setEditing(sku);
                            setOpen(true);
                          }}
                        >
                          <PencilIcon className="size-4" />
                        </Button>
                      </TableCell>
                    ) : null}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {canMutate ? (
        <SKUFormDialog gameId={gameId} open={open} onOpenChange={setOpen} editing={editing} />
      ) : null}
    </div>
  );
}