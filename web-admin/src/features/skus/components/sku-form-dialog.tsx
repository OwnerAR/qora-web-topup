"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiClientError } from "@/lib/api/admin-client";
import { createSku, skusKeys, updateSku } from "@/features/skus/api";
import { skuFormSchema, type SKUFormValues } from "@/features/skus/schemas";
import type { SKU } from "@/features/skus/types";

type Props = {
  gameId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing?: SKU | null;
};

export function SKUFormDialog({ gameId, open, onOpenChange, editing }: Props) {
  const qc = useQueryClient();
  const form = useForm<SKUFormValues>({
    resolver: zodResolver(skuFormSchema),
    defaultValues: {
      code: "",
      name: "",
      price_minor: 0,
      currency: "IDR",
      supplier_product_id: "",
      is_active: true,
    },
  });

  useEffect(() => {
    if (open) {
      form.reset(
        editing
          ? {
              code: editing.code,
              name: editing.name,
              price_minor: editing.price_minor,
              currency: editing.currency,
              supplier_product_id: editing.supplier_product_id ?? "",
              is_active: editing.is_active,
            }
          : {
              code: "",
              name: "",
              price_minor: 0,
              currency: "IDR",
              supplier_product_id: "",
              is_active: true,
            },
      );
    }
  }, [open, editing, form]);

  const mutation = useMutation({
    mutationFn: (values: SKUFormValues) => {
      const payload = {
        ...values,
        supplier_product_id: values.supplier_product_id || "",
      };
      return editing
        ? updateSku(gameId, editing.id, payload)
        : createSku(gameId, payload);
    },
    onSuccess: () => {
      toast.success(editing ? "SKU diperbarui" : "SKU dibuat");
      qc.invalidateQueries({ queryKey: skusKeys.byGame(gameId) });
      onOpenChange(false);
    },
    onError: (err: unknown) => {
      const code = err instanceof ApiClientError ? err.code : "ERROR";
      toast.error(err instanceof Error ? err.message : "Gagal menyimpan", { description: code });
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit SKU" : "Tambah SKU"}</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="code">Kode</Label>
              <Input id="code" {...form.register("code")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Input id="currency" maxLength={3} {...form.register("currency")} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Nama</Label>
            <Input id="name" {...form.register("name")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="price_minor">Harga (minor units)</Label>
            <Input
              id="price_minor"
              type="number"
              {...form.register("price_minor", { valueAsNumber: true })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="supplier_product_id">Supplier product ID</Label>
            <Input id="supplier_product_id" {...form.register("supplier_product_id")} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...form.register("is_active")} />
            Aktif
          </label>
          <DialogFooter>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Menyimpan…" : "Simpan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}