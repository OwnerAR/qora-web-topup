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
import { createGame, gamesKeys, updateGame } from "@/features/games/api";
import { gameFormSchema, type GameFormValues } from "@/features/games/schemas";
import type { Game } from "@/features/games/types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing?: Game | null;
};

export function GameFormDialog({ open, onOpenChange, editing }: Props) {
  const qc = useQueryClient();
  const form = useForm<GameFormValues>({
    resolver: zodResolver(gameFormSchema),
    defaultValues: { slug: "", name: "", is_active: true },
  });

  useEffect(() => {
    if (open) {
      form.reset(
        editing
          ? { slug: editing.slug, name: editing.name, is_active: editing.is_active }
          : { slug: "", name: "", is_active: true },
      );
    }
  }, [open, editing, form]);

  const mutation = useMutation({
    mutationFn: (values: GameFormValues) =>
      editing ? updateGame(editing.id, values) : createGame(values),
    onSuccess: () => {
      toast.success(editing ? "Game diperbarui" : "Game dibuat");
      qc.invalidateQueries({ queryKey: gamesKeys.all });
      onOpenChange(false);
    },
    onError: (err: unknown) => {
      const code = err instanceof ApiClientError ? err.code : "ERROR";
      toast.error(err instanceof Error ? err.message : "Gagal menyimpan", {
        description: code,
      });
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editing ? "Edit game" : "Tambah game"}</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
        >
          <div className="space-y-2">
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" {...form.register("slug")} />
            {form.formState.errors.slug ? (
              <p className="text-destructive text-xs">{form.formState.errors.slug.message}</p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Nama</Label>
            <Input id="name" {...form.register("name")} />
            {form.formState.errors.name ? (
              <p className="text-destructive text-xs">{form.formState.errors.name.message}</p>
            ) : null}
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