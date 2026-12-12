"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { PencilIcon, PlusIcon } from "lucide-react";

import { useAdminUser } from "@/components/layout/admin-user-context";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fetchGames, gamesKeys } from "@/features/games/api";
import { GameFormDialog } from "@/features/games/components/game-form-dialog";
import type { Game } from "@/features/games/types";

type Props = {
  initialGames: Game[];
};

export function GamesView({ initialGames }: Props) {
  const user = useAdminUser();
  const canMutate = user.role === "super_admin";
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Game | null>(null);

  const { data: games = initialGames, isFetching } = useQuery({
    queryKey: gamesKeys.all,
    queryFn: fetchGames,
    initialData: initialGames,
  });

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(game: Game) {
    setEditing(game);
    setDialogOpen(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Games</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {isFetching ? "Memuat…" : `${games.length} game`}
          </p>
        </div>
        {canMutate ? (
          <Button type="button" onClick={openCreate}>
            <PlusIcon className="size-4" />
            Tambah game
          </Button>
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Katalog game</CardTitle>
          <CardDescription>Kelola game dan SKU per baris</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {games.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-muted-foreground h-24 text-center">
                    Belum ada game.
                  </TableCell>
                </TableRow>
              ) : (
                games.map((game) => (
                  <TableRow key={game.id}>
                    <TableCell className="font-medium">{game.name}</TableCell>
                    <TableCell className="text-muted-foreground">{game.slug}</TableCell>
                    <TableCell>
                      <Badge variant={game.is_active ? "default" : "secondary"}>
                        {game.is_active ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/dashboard/games/${game.id}/skus`}
                          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                        >
                          SKU
                        </Link>
                        {canMutate ? (
                          <Button type="button" variant="ghost" size="icon" onClick={() => openEdit(game)}>
                            <PencilIcon className="size-4" />
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {canMutate ? (
        <GameFormDialog open={dialogOpen} onOpenChange={setDialogOpen} editing={editing} />
      ) : null}
    </div>
  );
}